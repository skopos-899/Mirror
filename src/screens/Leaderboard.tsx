import React, { useMemo } from 'react';
import { FilterChips } from '../components/Shared';
import { cn } from '../lib/utils';
import { useAppContext } from '../AppContext';

export default function Leaderboard() {
  const [filter, setFilter] = React.useState('7D');
  const { users, usage, currentUser, isLoading } = useAppContext();

  const userCircle = useMemo(() => {
    if (isLoading || users.length === 0) return [];
    
    // Group usage by user
    const usersWithStats = users.map(user => {
      const userUsage = usage.filter(u => u.userId === user.id).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      
      // Calculate avg (last 7 days if possible)
      const recentUsage = filter === 'Today' ? userUsage.slice(-1) : filter === '3D' ? userUsage.slice(-3) : userUsage.slice(-7);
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

  }, [users, usage, filter, currentUser, isLoading]);

  return (
    <div className="flex flex-col w-full min-h-full pb-8">
      {/* Header */}
      <div className="px-4 pt-6 pb-2">
        <h1 className="font-heading text-[1.25rem] text-primary">Leaderboard</h1>
      </div>
      
      <div className="mt-2">
        <FilterChips active={filter} setActive={setFilter} />
      </div>

      <div className="px-4 mt-6 flex flex-col gap-3">
        <div className="font-mono text-[11px] text-ghost tracking-[0.08em] text-right mb-1">
          Lower is better.
        </div>

        {isLoading ? (
          <div className="w-full bg-surface border border-border-subtle rounded-card p-4 animate-pulse">
            <div className="h-10 bg-surface-2 rounded mb-2"></div>
            <div className="h-10 bg-surface-2 rounded"></div>
          </div>
        ) : userCircle.length === 0 ? (
          <div className="font-body text-ghost text-sm text-center mt-4">
            No active circle members. Invite friends to see leaderboard.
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
      {!isLoading && userCircle.length > 0 && (
        <div className="px-4 mt-8">
          <div className="font-mono text-[11px] text-ghost tracking-[0.08em] uppercase mb-3">
            CHANGES THIS PERIOD
          </div>
          <div className="font-body text-[15px] text-secondary leading-[1.55] flex flex-col gap-2">
            <p>Leaderboard now reflects real data from Google Sheets.</p>
            {userCircle.length > 1 && (
              <p>Top spot is {Math.abs(userCircle[1].avgValue - userCircle[0].avgValue)} mins ahead of #2.</p>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
