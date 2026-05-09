import React from 'react';
import { FilterChips, AppRow } from '../components/Shared';
import { useAppContext } from '../AppContext';
import { useUsageData, CustomRange } from '../hooks/useUsageData';

export default function Trends() {
  const [filter, setFilter] = React.useState('7D');
  const [customRange, setCustomRange] = React.useState<CustomRange | null>(null);
  const [compare, setCompare] = React.useState(false);
  const { isLoading } = useAppContext();

  const { sortedApps, stats, graphData } = useUsageData(filter, customRange);
  const { avgStr, maxStr, minStr, hasData } = stats;
  const { linePath, fillPath, startDateStr, endDateStr } = graphData;

  return (
    <div className="flex flex-col w-full min-h-full pb-8">
      <div className="px-4 pt-6 pb-2">
        <h1 className="font-heading text-[1.25rem] text-primary">Trends</h1>
      </div>
      
      <div className="mt-2">
        <FilterChips 
          active={filter} 
          setActive={setFilter} 
          onCustomRangeSelect={(start, end) => {
            setCustomRange({ start, end });
            setFilter('Custom');
          }}
        />
      </div>

      {/* Large Graph */}
      <div className="w-full h-[200px] relative mt-6">
        <div className="absolute top-0 right-4 z-10 flex gap-2">
          <button 
             onClick={() => setCompare(false)}
             className={`font-mono text-[11px] transition-colors ${!compare ? 'text-primary' : 'text-ghost'}`}
          >
            Solo
          </button>
          <span className="text-ghost text-[11px]">·</span>
          <button 
             onClick={() => setCompare(true)}
             className={`font-mono text-[11px] transition-colors ${compare ? 'text-primary' : 'text-ghost'}`}
          >
            Compare
          </button>
        </div>

        <div className="absolute inset-0 flex flex-col justify-between pt-4 pb-6 px-4">
          <div className="w-full h-px border-t border-dashed border-graph-grid flex items-center">
            <span className="font-mono text-[11px] text-ghost -mt-5">8h</span>
          </div>
          <div className="w-full h-px border-t border-dashed border-graph-grid flex items-center">
            <span className="font-mono text-[11px] text-ghost -mt-5">4h</span>
          </div>
          <div className="w-full h-px border-t border-dashed border-graph-grid flex items-center">
            <span className="font-mono text-[11px] text-ghost -mt-5">0h</span>
          </div>
        </div>

        <div className="absolute inset-0 px-10">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            {compare && (
              <>
                <path d="M 0,90 L 20,70 L 40,85 L 60,60 L 80,80 L 100,50" fill="none" stroke="var(--color-graph-compare)" strokeWidth="1" />
                <path d="M 0,60 L 20,80 L 40,65 L 60,90 L 80,70 L 100,40" fill="none" stroke="var(--color-graph-compare)" strokeWidth="1" strokeDasharray="2,2" />
              </>
            )}
            {hasData && (
              <>
                <path 
                  d={fillPath}
                  fill="var(--color-graph-fill)" 
                />
                <path 
                  d={linePath}
                  fill="none" 
                  stroke="var(--color-graph-line)" 
                  strokeWidth="1.5" 
                  vectorEffect="non-scaling-stroke"
                />
              </>
            )}
          </svg>
        </div>
        <div className="absolute bottom-0 left-4 font-mono text-[11px] text-ghost">{startDateStr}</div>
        <div className="absolute bottom-0 right-4 font-mono text-[11px] text-ghost">{endDateStr}</div>
      </div>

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
