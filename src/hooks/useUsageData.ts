import { useMemo } from 'react';
import { useAppContext } from '../AppContext';

export interface CustomRange {
  start: Date;
  end: Date;
}

export interface DataPoint {
  date: string;
  value: number;
  label: string;
  delta?: number;
  streak?: number;
  streakStatus?: string;
}

export interface UserGraphData {
  userId: string;
  userName: string;
  points: DataPoint[];
  isCurrentUser: boolean;
}

export function useUsageData(filter: string, customRange: CustomRange | null) {
  const { usage, appUsage, currentUser, users, isLoading } = useAppContext();

  const getPointsForUser = (userId: string, userName: string) => {
    const userUsage = usage
      .filter(u => u.userId === userId)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    let filtered = userUsage;
    if (filter === 'Custom' && customRange) {
      const getStartStr = (d: Date) => {
        const offsetDate = new Date(d.getTime() - (d.getTimezoneOffset() * 60000));
        return offsetDate.toISOString().split('T')[0];
      };
      const startStr = getStartStr(customRange.start);
      const endStr = getStartStr(customRange.end);
      
      filtered = userUsage.filter(r => {
        const rDate = new Date(r.date);
        const offsetDate = new Date(rDate.getTime() - (rDate.getTimezoneOffset() * 60000));
        const dStr = offsetDate.toISOString().split('T')[0];
        return dStr >= startStr && dStr <= endStr;
      });
    } else if (filter !== 'All time') {
      let limit = 7;
      if (filter === 'Today') limit = 1;
      if (filter === '3D') limit = 3;
      if (filter === '14D') limit = 14;
      if (filter === '30D') limit = 30;
      filtered = userUsage.slice(-limit);
    }

    // Map to DataPoints with deltas and streaks
    return filtered.map((record, idx) => {
      const prevRecord = filtered[idx - 1];
      const delta = prevRecord ? record.totalMinutes - prevRecord.totalMinutes : 0;
      
      // Basic streak calculation: consecutive days with < 4h (240 mins) usage
      let streak = 0;
      let streakStatus = "Stable";
      if (record.totalMinutes < 240) {
        streak = 1;
        let j = idx - 1;
        while (j >= 0 && filtered[j].totalMinutes < 240) {
          streak++;
          j--;
        }
        if (streak >= 3) streakStatus = "On Fire";
        else if (streak >= 1) streakStatus = "Consistent";
      } else {
        streakStatus = "Regression";
      }

      return {
        date: record.date,
        value: record.totalMinutes,
        label: new Date(record.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        delta,
        streak,
        streakStatus
      };
    });
  };

  const allUsersData = useMemo(() => {
    if (isLoading || !currentUser) return [];
    
    return users.map(user => ({
      userId: user.id,
      userName: user.id === currentUser.id ? "You" : user.name,
      isCurrentUser: user.id === currentUser.id,
      points: getPointsForUser(user.id, user.name)
    })).filter(u => u.points.length > 0);
  }, [usage, users, currentUser, isLoading, filter, customRange]);

  const currentUserData = useMemo(() => {
    return allUsersData.find(u => u.isCurrentUser) || null;
  }, [allUsersData]);

  const filteredUsage = useMemo(() => currentUserData?.points || [], [currentUserData]);

  const sortedApps = useMemo(() => {
    if (isLoading || !currentUser || appUsage.length === 0) return [];
    
    const validDates = new Set(filteredUsage.map(r => r.date));
    const filteredAppUsage = appUsage.filter(a => a.userId === currentUser.id && validDates.has(a.date));
    
    const appTotals = filteredAppUsage.reduce((acc, curr) => {
      acc[curr.name] = (acc[curr.name] || 0) + curr.durationMinutes;
      return acc;
    }, {} as Record<string, number>);

    const totalAppMinutes = (Object.values(appTotals) as number[]).reduce((sum: number, val: number) => sum + val, 0);

    return Object.entries(appTotals)
      .sort(([, a]: [string, number], [, b]: [string, number]) => b - a)
      .map(([name, durationMinutes]: [string, number]) => {
        const record = appUsage.find(u => u.name === name);
        return {
          name,
          category: record?.category || 'Utility',
          time: `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m`,
          durationMinutes,
          percent: (totalAppMinutes as number) > 0 ? (durationMinutes as number) / (totalAppMinutes as number) : 0
        };
      });
  }, [appUsage, filteredUsage, currentUser, isLoading]);

  const stats = useMemo(() => {
    if (filteredUsage.length === 0) return { avgStr: '0h 0m', maxStr: '--h --m', minStr: '--h --m', totalMins: 0, hasData: false };

    const totalMins = filteredUsage.reduce((acc, curr) => acc + curr.value, 0);
    const avgMins = Math.floor(totalMins / filteredUsage.length);
    const maxMins = Math.max(...filteredUsage.map(r => r.value));
    const minMins = Math.min(...filteredUsage.map(r => r.value));

    const toTime = (m: number) => m ? `${Math.floor(m / 60)}h ${m % 60}m` : '0h 0m';

    return {
      avgStr: toTime(avgMins),
      maxStr: toTime(maxMins),
      minStr: toTime(minMins),
      totalMins,
      hasData: true
    };
  }, [filteredUsage]);

  const graphLabels = useMemo(() => {
    if (filteredUsage.length === 0) return { startDateStr: "", endDateStr: "" };
    
    const start = filteredUsage[0].label.toUpperCase();
    const end = filteredUsage[filteredUsage.length - 1].label.toUpperCase();
    
    return { startDateStr: start, endDateStr: end };
  }, [filteredUsage]);

  return {
    allUsersData,
    currentUserData,
    filteredUsage,
    sortedApps,
    stats,
    graphLabels,
    isLoading
  };
}
