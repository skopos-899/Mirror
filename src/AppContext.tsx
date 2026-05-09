import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { fetchCircleData, syncDailyUsage, syncLoginInfo, updateUserNameInSheet } from './lib/api';
import { supabase } from './lib/supabase';

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthUser {
  id: string;
  email: string;
  name: string;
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
  authUser: AuthUser | null;
  users: User[];
  usage: UsageRecord[];
  appUsage: AppUsageRecord[];
  isLoading: boolean;
  error: string | null;
  loginError: string | null;
  refetch: () => Promise<void>;
  syncData: () => Promise<void>;
  syncLoginData: () => Promise<void>;
  updateUserName: (newName: string) => void;
  isSyncing: boolean;
  isLoginSyncing: boolean;
  syncStatus: SyncStatus;
  loginSyncStatus: SyncStatus;
  lastSyncedAt: string | null;
  nextSyncAt: string;
  isLoggedIn: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const PENDING_SYNC_KEY = 'pendingSync';
const LAST_SYNCED_KEY = 'lastSyncedAt';
const LOGIN_SYNCED_KEY_PREFIX = 'loginSyncedAt_';
const AUTH_USER_KEY = 'authUser';

function getStoredAuthUser(): AuthUser | null {
  const stored = localStorage.getItem(AUTH_USER_KEY);
  if (!stored) return null;
  try {
    const parsed = JSON.parse(stored);
    if (parsed?.id && parsed?.email && parsed?.name) {
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
}

function getDefaultAuthUser(): AuthUser {
  const email = 'rohitsky129@gmail.com';
  return {
    id: `auth_${email}`,
    email,
    name: email.slice(0, 10),
  };
}

function saveAuthUser(authUser: AuthUser) {
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(authUser));
}

function getLoginSyncedKey(email: string) {
  return `${LOGIN_SYNCED_KEY_PREFIX}${email}`;
}

function getLoginSyncedAt(email: string) {
  return localStorage.getItem(getLoginSyncedKey(email));
}

function setLoginSyncedAt(email: string, value: string) {
  localStorage.setItem(getLoginSyncedKey(email), value);
}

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
  const [isLoginSyncing, setIsLoginSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [loginSyncStatus, setLoginSyncStatus] = useState<SyncStatus>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(
    localStorage.getItem(LAST_SYNCED_KEY)
  );
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const nightlySyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Initialize Supabase auth state
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const user = session.user;
        const authUserData: AuthUser = {
          id: user.id,
          email: user.email || '',
          name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.slice(0, 10) || 'User',
        };
        setAuthUser(authUserData);
        setIsLoggedIn(true);
      } else {
        setAuthUser(null);
        setIsLoggedIn(false);
      }
      setIsLoading(false);
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          const user = session.user;
          const authUserData: AuthUser = {
            id: user.id,
            email: user.email || '',
            name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.slice(0, 10) || 'User',
          };
          setAuthUser(authUserData);
          setIsLoggedIn(true);
        } else {
          setAuthUser(null);
          setIsLoggedIn(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const currentUser = React.useMemo(() => {
    if (!authUser) return null;
    const sheetUser = users.find((u: User) => u.email === authUser.email);
    if (sheetUser) {
      return {
        ...sheetUser,
        name: sheetUser.name || authUser.name,
      };
    }
    return authUser;
  }, [authUser, users]);

  // ─── Build sync payload from current context data ─────────────────────────
  const buildSyncPayload = useCallback((userId: string) => {
    const today = getTodayStr();

    // Find today's total minutes from usage records
    const todayUsage = usage.find((u: UsageRecord) => u.userId === userId && u.date === today);
    const totalMinutes = todayUsage?.totalMinutes ?? 0;

    // Top 5 apps for today
    const todayApps = appUsage
      .filter((a: AppUsageRecord) => a.userId === userId && a.date === today)
      .sort((a: AppUsageRecord, b: AppUsageRecord) => b.durationMinutes - a.durationMinutes)
      .slice(0, 5)
      .map((a: AppUsageRecord) => ({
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

  const syncLoginData = useCallback(async () => {
    if (!authUser) {
      setLoginError('No authenticated user found. Please sign in through Supabase first.');
      setLoginSyncStatus('failed');
      return;
    }
    setLoginError(null);
    setLoginSyncStatus('syncing');
    setIsLoginSyncing(true);

    if (!navigator.onLine) {
      setLoginError('Offline. Login info cannot be synced until you are back online.');
      setLoginSyncStatus('failed');
      setIsLoginSyncing(false);
      return;
    }

    const result = await syncLoginInfo({
      ...authUser,
      circleId: circleId
    });
    if (result && result.success) {
      const now = new Date().toISOString();
      localStorage.setItem(LAST_SYNCED_KEY, now);
      setLastSyncedAt(now);
      setLoginSyncedAt(authUser.email, now);
      setLoginSyncStatus('success');
      await fetchData();
    } else {
      setLoginError(result?.message || 'Login data sync failed. Check the app script and network connection.');
      setLoginSyncStatus('failed');
    }

    setIsLoginSyncing(false);
  }, [authUser]);

  useEffect(() => {
    if (!authUser || isLoading) return;
    
    const isUserInSheet = users.some(u => u.email === authUser.email);
    const existingSync = getLoginSyncedAt(authUser.email);
    
    // If user is not in sheet OR hasn't synced on this device, trigger sync
    if (!isUserInSheet || !existingSync) {
      // Don't re-trigger if already syncing or if it just failed (to avoid loops)
      if (loginSyncStatus !== 'syncing' && loginSyncStatus !== 'failed') {
        syncLoginData().catch(() => {
          // Errors handled in state
        });
      }
    }
  }, [authUser, users, isLoading, syncLoginData, loginSyncStatus]);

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

  const login = async (email: string, password: string) => {
    setLoginError(null);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setLoginError(error.message);
        return false;
      }
      return true;
    } catch (err) {
      setLoginError('Login failed');
      return false;
    }
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error('Logout error:', err);
    }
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

  const updateUserName = async (newName: string) => {
    if (!currentUser) return;
    const trimmedName = newName.trim();
    setUsers((prevUsers: User[]) =>
      prevUsers.map((u: User) =>
        u.id === currentUser.id ? { ...u, name: trimmedName } : u
      )
    );
    if (authUser && (authUser.email === currentUser.email || authUser.id === currentUser.id)) {
      const updatedAuthUser = { ...authUser, name: trimmedName };
      setAuthUser(updatedAuthUser);
    }
    await updateUserNameInSheet(currentUser.id, trimmedName, currentUser.email);
  };

  // Compute next sync time label
  const nextSyncAt = "11:55 PM";

  return (
    <AppContext.Provider value={{
      circleId,
      currentUser,
      authUser,
      users,
      usage,
      appUsage,
      isLoading,
      error,
      loginError,
      refetch: fetchData,
      syncData,
      syncLoginData,
      updateUserName,
      isSyncing,
      isLoginSyncing,
      syncStatus,
      loginSyncStatus,
      lastSyncedAt,
      nextSyncAt,
      isLoggedIn,
      login,
      logout,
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
