import React, { useMemo } from 'react';
import { FilterChips } from '../components/Shared';
import { cn } from '../lib/utils';
import { useAppContext } from '../AppContext';

export default function Leaderboard() {
  const [filter, setFilter] = React.useState('7D');
  const [customRange, setCustomRange] = React.useState<{start: Date, end: Date} | null>(null);
  const { users, usage, currentUser, isLoading } = useAppContext();

  const userCircle = useMemo(() => {
    if (isLoading || users.length === 0) return [];
    
    // Group usage by user
    const usersWithStats = users.map(user => {
      const userUsage = usage.filter(u => u.userId === user.id).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      
      // Calculate avg based on filter
      let recentUsage = [];
      if (filter === 'Today') {
        recentUsage = userUsage.slice(-1);
      } else if (filter === '3D') {
        recentUsage = userUsage.slice(-3);
      } else if (filter === 'Custom' && customRange) {
        const startStr = customRange.start.toISOString().split('T')[0];
        const endStr = customRange.end.toISOString().split('T')[0];
        recentUsage = userUsage.filter(r => r.date >= startStr && r.date <= endStr);
      } else {
        recentUsage = userUsage.slice(-7);
      }

      const totalMins = recentUsage.reduce((sum, record) => sum + record.totalMinutes, 0);
      const avgMins = recentUsage.length > 0 ? Math.floor(totalMins / recentUsage.length) : 0;
      
      const avgStr = `${Math.floor(avgMins / 60)}h ${avgMins % 60}m`;
      const shape = recentUsage.map(r => r.totalMinutes);

      return {
        id: user.id,
        name: user.id === currentUser?.id ? "You" : user.name,
        avgValue: avgMins, // for sorting
        avg: avgStr,
        you: user.id === currentUser?.id,
        shape: shape.length > 0 ? shape : [0] // fallback if no data
      };
    });

    // Sort by avgValue (asc - lower is better)
    return usersWithStats.sort((a, b) => a.avgValue - b.avgValue).map((u, i) => ({ ...u, rank: i + 1 }));

  }, [users, usage, filter, customRange, currentUser, isLoading]);

  return (
    <div className="flex flex-col w-full min-h-full pb-8">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-base/90 backdrop-blur-md px-4 pt-6 pb-4 border-b border-border-subtle/50">
        <h1 className="font-heading text-[1.25rem] text-primary">Leaderboard</h1>
      </div>
      
      <div className="mt-2">
        <FilterChips 
          active={filter} 
          setActive={setFilter} 
          customRange={customRange}
          onCustomRangeSelect={(start, end) => {
            setCustomRange({ start, end });
            setFilter('Custom');
          }}
        />
      </div>

      <div className="px-4 mt-6 flex flex-col gap-3">
        <div className="flex justify-between items-center mb-1">
          <div className="font-mono text-[11px] text-ghost tracking-[0.08em] uppercase">
            LEADERBOARD · {filter}
          </div>
          <div className="font-mono text-[11px] text-ghost tracking-[0.08em]">
            LOWER IS BETTER
          </div>
        </div>

        {isLoading ? (
          <div className="w-full bg-surface border border-border-subtle rounded-card p-4 animate-pulse">
            <div className="h-10 bg-surface-2 rounded mb-2"></div>
            <div className="h-10 bg-surface-2 rounded"></div>
          </div>
        ) : users.length === 0 ? (
          <div className="bg-surface border border-border-subtle rounded-card p-8 flex flex-col items-center justify-center text-center">
            <div className="font-heading text-ghost text-lg mb-2">NO MEMBERS FOUND</div>
            <p className="font-body text-ghost text-sm max-w-[200px]">
              You are the only one here. Data will appear once more people join your circle.
            </p>
          </div>
        ) : userCircle.every(u => u.avgValue === 0) ? (
          <div className="bg-surface border border-border-subtle rounded-card p-8 flex flex-col items-center justify-center text-center">
            <div className="font-heading text-ghost text-lg mb-2">NO DATA FOR {filter}</div>
            <p className="font-body text-ghost text-sm max-w-[200px]">
              No activity recorded for this period. Try switching filters or logging usage.
            </p>
          </div>
        ) : (
          userCircle.map(user => {
            const isFirst = user.rank === 1;
            const maxVal = Math.max(...user.shape, 240); // Baseline to 4 hours if all low
            
            return (
              <div key={user.id} className={cn(
                "w-full bg-surface border border-border-subtle rounded-card p-4 relative overflow-hidden",
                user.you && "border-l-2 border-l-white-full"
              )}>
                <div className="flex justify-between items-start">
                  <div className="flex gap-4">
                    <div className="font-mono text-[11px] text-ghost pt-1">
                      0{user.rank}
                    </div>
                    <div>
                      <div className="font-heading text-[15px] text-primary">{user.name}</div>
                      
                      {/* Tiny inline 7-day bar graph */}
                      <div className="flex items-end gap-[4px] mt-2 h-4">
                        {user.shape.map((val, i) => (
                          <div 
                            key={i} 
                            className="w-1 bg-white-full rounded-sm" 
                            style={{ height: `${(val / maxVal) * 100}%`, opacity: isFirst ? 1 : 0.4 }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className={cn(
                      "font-mono text-[1.25rem] leading-tight",
                      isFirst ? "text-primary" : "text-secondary"
                    )}>
                      {user.avg}
                      <span className="text-[15px]"> / day</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Delta Changes */}
      {!isLoading && users.length > 0 && (
        <div className="px-4 mt-8">
          <div className="font-mono text-[11px] text-ghost tracking-[0.08em] uppercase mb-3">
            CHANGES THIS PERIOD
          </div>
          <div className="font-body text-[15px] text-secondary leading-[1.55] flex flex-col gap-2">
            {userCircle.every(u => u.avgValue === 0) ? (
              <p>No app tracking data available for {filter}.</p>
            ) : (
              <>
                <p>Leaderboard now reflects real data from Google Sheets.</p>
                {userCircle.length > 1 && userCircle[0].avgValue !== userCircle[1].avgValue && (
                  <p>Top spot is {Math.abs(userCircle[1].avgValue - userCircle[0].avgValue)} mins ahead of #2.</p>
                )}
                {userCircle.length > 1 && userCircle[0].avgValue === userCircle[1].avgValue && userCircle[0].avgValue > 0 && (
                  <p>It's currently a tie for the top spot!</p>
                )}
              </>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
