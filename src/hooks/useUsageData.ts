import { useMemo } from 'react';
import { useAppContext } from '../AppContext';

export interface CustomRange {
  start: Date;
  end: Date;
}

export function useUsageData(filter: string, customRange: CustomRange | null) {
  const { usage, appUsage, currentUser, isLoading } = useAppContext();

  const filteredUsage = useMemo(() => {
    if (isLoading || !currentUser) return [];

    const userUsage = usage
      .filter(u => u.userId === currentUser.id)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    let recentList = userUsage;
    if (filter === 'Custom' && customRange) {
      const getStartStr = (d: Date) => {
        const offsetDate = new Date(d.getTime() - (d.getTimezoneOffset() * 60000));
        return offsetDate.toISOString().split('T')[0];
      };
      const startStr = getStartStr(customRange.start);
      const endStr = getStartStr(customRange.end);
      
      recentList = userUsage.filter(r => {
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
      recentList = userUsage.slice(-limit);
    }

    return recentList;
  }, [usage, currentUser, isLoading, filter, customRange]);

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

    const totalMins = filteredUsage.reduce((acc, curr) => acc + curr.totalMinutes, 0);
    const avgMins = Math.floor(totalMins / filteredUsage.length);
    const maxMins = Math.max(...filteredUsage.map(r => r.totalMinutes));
    const minMins = Math.min(...filteredUsage.map(r => r.totalMinutes));

    const toTime = (m: number) => m ? `${Math.floor(m / 60)}h ${m % 60}m` : '0h 0m';

    return {
      avgStr: toTime(avgMins),
      maxStr: toTime(maxMins),
      minStr: toTime(minMins),
      totalMins,
      hasData: true
    };
  }, [filteredUsage]);

  const graphData = useMemo(() => {
    // Date Strings - Calculate these first so they are always available
    const end = new Date();
    const endStr = end.toLocaleDateString('en-US', { month: 'short', day: '2-digit' }).toUpperCase();
    
    let startDateStr = "";
    let endDateStr = endStr;

    if (filter === 'Today') {
      startDateStr = "12 AM";
      endDateStr = "11 PM";
    } else if (filter === 'Custom' && customRange) {
      startDateStr = customRange.start.toLocaleDateString('en-US', { month: 'short', day: '2-digit' }).toUpperCase();
      endDateStr = customRange.end.toLocaleDateString('en-US', { month: 'short', day: '2-digit' }).toUpperCase();
    } else {
      let days = 6;
      if (filter === '3D') days = 2;
      if (filter === '14D') days = 13;
      if (filter === '30D') days = 29;
      
      const start = new Date();
      start.setDate(end.getDate() - days);
      startDateStr = start.toLocaleDateString('en-US', { month: 'short', day: '2-digit' }).toUpperCase();

      if (filter === 'All time') {
        const userUsage = usage
          .filter(u => u.userId === currentUser?.id)
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
        if (userUsage.length > 0) {
          const firstDate = new Date(userUsage[0].date);
          startDateStr = firstDate.toLocaleDateString('en-US', { month: 'short', day: '2-digit' }).toUpperCase();
        } else {
          startDateStr = "START";
        }
      }
    }

    if (!stats.hasData || filteredUsage.length === 0) {
       return { linePath: "", fillPath: "", startDateStr, endDateStr };
    }
    
    const maxVal = 480; // 8 hours in minutes for graph scaling
    const recent = filteredUsage;

    // Path Calculations
    let linePath = "";
    let fillPath = "";

    if (filter === 'Today' && recent.length === 1) {
       const todayTotal = recent[0].totalMinutes;
       const currentHour = new Date().getHours();
       
       if (currentHour === 0) {
         linePath = `M 0,100 L 100,100`;
         fillPath = `M 0,100 L 100,100 Z`;
       } else {
         const points = [];
         for (let i = 0; i <= currentHour; i++) {
           const x = (i / 23) * 100;
           const progress = i / currentHour;
           const easeInOut = (1 - Math.cos(Math.PI * progress)) / 2;
           const valAtHour = todayTotal * easeInOut;
           const y = 100 - Math.min((valAtHour / maxVal) * 100, 100);
           points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
         }
         linePath = `M ${points.join(' L ')}`;
         const lastX = (currentHour / 23) * 100;
         fillPath = `${linePath} L ${lastX.toFixed(1)},100 L 0,100 Z`;
       }
    } else if (recent.length === 1) {
       const val = recent[0].totalMinutes;
       const y = 100 - Math.min((val / maxVal) * 100, 100);
       linePath = `M 0,${y} L 100,${y}`;
       fillPath = `M 0,${y} L 100,${y} L 100,100 L 0,100 Z`;
    } else {
       const points = recent.map((r, i) => {
          const x = (i / (recent.length - 1)) * 100;
          const y = 100 - Math.min((r.totalMinutes / maxVal) * 100, 100);
          return `${x.toFixed(1)},${y.toFixed(1)}`;
       });
       linePath = `M ${points.join(' L ')}`;
       fillPath = `${linePath} L 100,100 L 0,100 Z`;
    }

    return { linePath, fillPath, startDateStr, endDateStr };
  }, [filteredUsage, stats.hasData, filter, customRange]);

  return {
    filteredUsage,
    sortedApps,
    stats,
    graphData,
    isLoading
  };
}
