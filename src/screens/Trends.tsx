import React, { useState } from 'react';
import { cn } from '../lib/utils';
import { FilterChips, AppRow } from '../components/Shared';
import { useAppContext } from '../AppContext';
import { useUsageData, CustomRange } from '../hooks/useUsageData';

import { GraphSystem } from '../components/GraphSystem';

export default function Trends() {
  const [filter, setFilter] = useState('7D');
  const [customRange, setCustomRange] = useState<CustomRange | null>(null);
  const [compare, setCompare] = useState(false);
  const [focusUserId, setFocusUserId] = useState<string | null>(null);
  const { isLoading, currentUser } = useAppContext();

  const { sortedApps, stats, allUsersData, graphLabels } = useUsageData(filter, customRange);
  const { avgStr, maxStr, minStr, hasData } = stats;

  return (
    <div className="flex flex-col w-full min-h-full pb-8">
      <div className="sticky top-0 z-50 bg-base/90 backdrop-blur-md px-4 pt-6 pb-4 border-b border-border-subtle/50">
        <h1 className="font-heading text-[1.25rem] text-primary">Trends</h1>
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

      {/* Large Advanced Graph */}
      <div className="w-full h-[240px] relative mt-6 bg-surface-2/30">
        <div className="absolute top-0 right-4 z-10 flex gap-4">
          <button 
             onClick={() => { setCompare(false); setFocusUserId(null); }}
             className={`font-mono text-[11px] transition-colors ${!compare ? 'text-primary' : 'text-ghost'}`}
          >
            SOLO
          </button>
          <button 
             onClick={() => setCompare(true)}
             className={`font-mono text-[11px] transition-colors ${compare ? 'text-primary' : 'text-ghost'}`}
          >
            COMPARE
          </button>
        </div>

        <div className="w-full h-full pt-8">
           {hasData ? (
             <GraphSystem 
                data={allUsersData} 
                height={200} 
                showComparison={compare}
                activeUserId={focusUserId}
             />
           ) : (
             <div className="w-full h-full flex items-center justify-center">
               <span className="font-mono text-xs text-ghost">NO BEHAVIORAL DATA</span>
             </div>
           )}
        </div>

        <div className="absolute bottom-1 left-4 font-mono text-[10px] text-ghost/50">{graphLabels.startDateStr}</div>
        <div className="absolute bottom-1 right-4 font-mono text-[10px] text-ghost/50">{graphLabels.endDateStr}</div>
      </div>

      {/* Comparison Legend */}
      {compare && (
        <div className="px-4 mt-4 flex gap-2 overflow-x-auto no-scrollbar py-2">
          {allUsersData.map(user => (
            <button 
              key={user.userId}
              onClick={() => setFocusUserId(focusUserId === user.userId ? null : user.userId)}
              className={cn(
                "shrink-0 px-3 py-1.5 rounded-sm border font-mono text-[10px] transition-all",
                focusUserId === user.userId 
                  ? "bg-primary text-inverse border-primary shadow-lg scale-105" 
                  : "bg-surface border-border-subtle text-secondary"
              )}
            >
              {user.userName.toUpperCase()}
            </button>
          ))}
        </div>
      )}

      {/* Weekly Summary Row */}
      <div className="grid grid-cols-3 gap-3 px-4 mt-8">
        <div className="bg-surface border border-border-subtle rounded-card p-3 flex flex-col justify-between">
           <div className={`font-mono text-xl ${isLoading ? 'text-ghost animate-pulse' : 'text-primary'}`}>
             {isLoading ? '--h --m' : avgStr}
           </div>
           <div className="font-mono text-[11px] text-ghost mt-2">Avg / day</div>
        </div>
        <div className="bg-surface border border-border-subtle rounded-card p-3 flex flex-col justify-between">
           <div className={`font-mono text-xl ${isLoading ? 'text-ghost animate-pulse' : 'text-primary'}`}>
             {isLoading ? '--h --m' : maxStr}
           </div>
           <div className="font-mono text-[11px] text-ghost mt-2">Longest day</div>
        </div>
        <div className="bg-surface border border-border-subtle rounded-card p-3 flex flex-col justify-between">
           <div className={`font-mono text-xl ${isLoading ? 'text-ghost animate-pulse' : 'text-primary'}`}>
             {isLoading ? '--h --m' : minStr}
           </div>
           <div className="font-mono text-[11px] text-ghost mt-2">Best day</div>
        </div>
      </div>

      {/* Top Apps Table */}
      <div className="px-4 mt-8">
        <div className="font-mono text-[11px] text-ghost tracking-[0.08em] uppercase mb-2">TOP APPS · {filter}</div>
        <div className="flex flex-col gap-1">
          {isLoading ? (
            <div className="w-full bg-surface-2 rounded h-24 animate-pulse mt-2" />
          ) : sortedApps.length === 0 ? (
            <div className="font-body text-ghost text-[13px] py-4">No app tracking data available for {filter}.</div>
          ) : (
            sortedApps.map(app => (
              <div key={app.name} className="flex flex-col py-2 border-b border-border-subtle">
                <AppRow app={{...app, duration: app.time}} />
                <div className="w-full h-[2px] bg-surface-3 rounded-full mt-2 overflow-hidden">
                  <div 
                    className="h-full bg-graph-line rounded-full" 
                    style={{ width: `${app.percent * 100}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
