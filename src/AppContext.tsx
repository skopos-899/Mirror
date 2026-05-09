import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { fetchCircleData, syncDailyUsage, updateUserNameInSheet } from './lib/api';

interface User {
  id: string;
  name: string;
  email: string;
}

interface UsageRecord {
  userId: string;
  date: string;
  totalMinutes: number;
  syncTimestamp: string;
}

interface AppUsageRecord {
  userId: string;
  date: string;
  name: string;
  category: string;
  durationMinutes: number;
}

export type SyncStatus = 'idle' | 'syncing' | 'success' | 'failed';

interface AppContextType {
  circleId: string;
  currentUser: User | null;
  users: User[];
  usage: UsageRecord[];
  appUsage: AppUsageRecord[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  syncData: () => Promise<void>;
  updateUserName: (newName: string) => void;
  isSyncing: boolean;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  nextSyncAt: string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const PENDING_SYNC_KEY = 'pendingSync';
const LAST_SYNCED_KEY = 'lastSyncedAt';

function getTodayStr() {
  const now = new Date();
  const offset = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return offset.toISOString().split('T')[0];
}

function getMsUntil1155PM() {
  const now = new Date();
  const target = new Date();
  target.setHours(23, 55, 0, 0);
  let diff = target.getTime() - now.getTime();
  if (diff <= 0) {
    // Already past 11:55 PM today — schedule for tomorrow
    target.setDate(target.getDate() + 1);
    diff = target.getTime() - now.getTime();
  }
  return diff;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [circleId] = useState("circle_1");
  const [users, setUsers] = useState<User[]>([]);
  const [usage, setUsage] = useState<UsageRecord[]>([]);
  const [appUsage, setAppUsage] = useState<AppUsageRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(
    localStorage.getItem(LAST_SYNCED_KEY)
  );

  const nightlySyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Derive current user (by email)
  const currentUser = users.find(u => u.email === 'rohitsky129@gmail.com') || null;

  // ─── Build sync payload from current context data ─────────────────────────
  const buildSyncPayload = useCallback((userId: string) => {
    const today = getTodayStr();

    // Find today's total minutes from usage records
    const todayUsage = usage.find(u => u.userId === userId && u.date === today);
    const totalMinutes = todayUsage?.totalMinutes ?? 0;

    // Top 5 apps for today
    const todayApps = appUsage
      .filter(a => a.userId === userId && a.date === today)
      .sort((a, b) => b.durationMinutes - a.durationMinutes)
      .slice(0, 5)
      .map(a => ({
        name: a.name,
        category: a.category,
        durationMinutes: a.durationMinutes,
      }));

    return {
      userId,
      date: today,
      totalMinutes,
      apps: todayApps,
    };
  }, [usage, appUsage]);

  // ─── Core sync function ───────────────────────────────────────────────────
  const performSync = useCallback(async (userId: string) => {
    setIsSyncing(true);
    setSyncStatus('syncing');
    setError(null);

    const payload = buildSyncPayload(userId);

    // If offline — cache payload and bail
    if (!navigator.onLine) {
      localStorage.setItem(PENDING_SYNC_KEY, JSON.stringify(payload));
      setError("You're offline. Sync will retry when connection is restored.");
      setSyncStatus('failed');
      setIsSyncing(false);
      return;
    }

    const result = await syncDailyUsage(payload);

    if (result && result.success) {
      const now = new Date().toISOString();
      localStorage.setItem(LAST_SYNCED_KEY, now);
      setLastSyncedAt(now);
      setSyncStatus('success');
      // Refresh data from sheet after successful sync
      await fetchData();
    } else {
      setError("Sync failed. Check your connection and try again.");
      setSyncStatus('failed');
    }

    setIsSyncing(false);
  }, [buildSyncPayload]);

  // ─── Public syncData (manual trigger from Settings) ───────────────────────
  const syncData = useCallback(async () => {
    if (!currentUser) {
      setError("No user found. Please check your circle configuration.");
      return;
    }
    await performSync(currentUser.id);
  }, [currentUser, performSync]);

  // ─── Schedule nightly 11:55 PM sync ──────────────────────────────────────
  const scheduleNightlySync = useCallback(() => {
    if (nightlySyncTimerRef.current) {
      clearTimeout(nightlySyncTimerRef.current);
    }
    const msUntil = getMsUntil1155PM();
    nightlySyncTimerRef.current = setTimeout(async () => {
      if (currentUser) {
        await performSync(currentUser.id);
      }
      // Reschedule for the next day
      scheduleNightlySync();
    }, msUntil);
  }, [currentUser, performSync]);

  // ─── Retry pending sync when coming back online ───────────────────────────
  useEffect(() => {
    const handleOnline = async () => {
      const pending = localStorage.getItem(PENDING_SYNC_KEY);
      if (pending && currentUser) {
        localStorage.removeItem(PENDING_SYNC_KEY);
        await performSync(currentUser.id);
      }
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [currentUser, performSync]);

  // ─── Schedule nightly sync on mount and when currentUser resolves ─────────
  useEffect(() => {
    scheduleNightlySync();
    return () => {
      if (nightlySyncTimerRef.current) {
        clearTimeout(nightlySyncTimerRef.current);
      }
    };
  }, [scheduleNightlySync]);

  // ─── Flush any pending cached sync on mount if online ────────────────────
  useEffect(() => {
    const pending = localStorage.getItem(PENDING_SYNC_KEY);
    if (pending && currentUser && navigator.onLine) {
      localStorage.removeItem(PENDING_SYNC_KEY);
      performSync(currentUser.id);
    }
  }, [currentUser]);

  const updateUserName = async (newName: string) => {
    if (!currentUser) return;
    setUsers(prevUsers =>
      prevUsers.map(u =>
        u.id === currentUser.id ? { ...u, name: newName } : u
      )
    );
    await updateUserNameInSheet(currentUser.id, newName);
  };

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    const data = await fetchCircleData(circleId);
    if (data && data.success) {
      setUsers(data.users || []);
      setUsage(data.usage || []);
      setAppUsage(data.appUsage || []);
    } else {
      setError("Failed to fetch data.");
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [circleId]);

  // Compute next sync time label
  const nextSyncAt = "11:55 PM";

  return (
    <AppContext.Provider value={{
      circleId,
      currentUser,
      users,
      usage,
      appUsage,
      isLoading,
      error,
      refetch: fetchData,
      syncData,
      updateUserName,
      isSyncing,
      syncStatus,
      lastSyncedAt,
      nextSyncAt,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
