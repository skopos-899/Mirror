import React, { useState } from 'react';
import { cn } from '../lib/utils';
import { CustomDatePicker } from './CustomDatePicker';

export function FilterChips({ active, setActive, onCustomRangeSelect, customRange }: { 
  active: string, 
  setActive: (f: string) => void, 
  onCustomRangeSelect?: (start: Date, end: Date) => void,
  customRange?: { start: Date, end: Date } | null
}) {
  const chips = ["Today", "3D", "7D", "14D", "30D", "Custom"];
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleChipClick = (chip: string) => {
    setActive(chip);
    if (chip === "Custom") {
      setShowDatePicker(true);
    }
  };
  
  const formatRange = (range: { start: Date, end: Date }) => {
    const s = range.start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const e = range.end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${s} - ${e}`;
  };

  return (
    <>
      <div className="relative w-full overflow-hidden">
        <div className="flex py-2 gap-3 overflow-x-auto no-scrollbar px-4 touch-pan-x">
          {chips.map((chip, index) => (
            <button
              key={chip}
              onClick={() => handleChipClick(chip)}
              className={cn(
                "shrink-0 px-[14px] py-[6px] rounded-pill font-mono text-[11px] whitespace-nowrap transition-colors duration-140 select-none",
                active === chip 
                  ? "bg-white-full text-inverse" 
                  : "bg-surface-2 text-secondary"
              )}
            >
              {chip === "Custom" && customRange ? formatRange(customRange) : chip}
            </button>
          ))}
        </div>
        {/* Edge Fade Masks */}
        <div className="absolute top-0 left-0 bottom-0 w-8 bg-gradient-to-r from-base to-transparent pointer-events-none" />
        <div className="absolute top-0 right-0 bottom-0 w-8 bg-gradient-to-l from-base to-transparent pointer-events-none" />
      </div>
      {showDatePicker && (
        <CustomDatePicker 
          onClose={() => setShowDatePicker(false)}
          onApply={(start, end) => {
            if (onCustomRangeSelect) onCustomRangeSelect(start, end);
            setShowDatePicker(false);
          }}
        />
      )}
    </>
  );
}

export function InsightCard({ text, timestamp, label = "INSIGHT" }: { text: string, timestamp: string, label?: string }) {
  return (
    <div className="w-full bg-surface border border-border-subtle rounded-card p-4">
      <div className="font-mono text-[11px] text-ghost tracking-[0.08em] uppercase mb-2">
        {label}
      </div>
      <div className="font-body text-[15px] text-primary leading-[1.55] mb-4">
        {text}
      </div>
      <div className="flex justify-between items-center">
        <div className="font-mono text-[11px] text-ghost">
          {timestamp}
        </div>
        <div className="text-ghost text-xs">→</div>
      </div>
    </div>
  );
}

import { useAppContext } from '../AppContext';

import { useUsageData, CustomRange } from '../hooks/useUsageData';

import { GraphSystem } from './GraphSystem';

export function MiniGraph({ filter = '7D', customRange = null }: { filter?: string, customRange?: CustomRange | null }) {
  const { isLoading, stats, allUsersData, graphLabels } = useUsageData(filter, customRange);
  const { hasData } = stats;

  return (
    <div className="w-full h-[240px] relative mt-4 bg-surface-2/30 rounded-card overflow-hidden pt-6">
      {isLoading ? (
        <div className="w-full h-full bg-surface-2 animate-pulse" />
      ) : hasData ? (
        <GraphSystem 
          data={allUsersData} 
          height={200} 
          showComparison={false} 
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center border border-dashed border-border-subtle">
           <span className="font-mono text-[10px] text-ghost">NO DATA FOR {filter.toUpperCase()}</span>
        </div>
      )}
      <div className="absolute bottom-1 left-4 font-mono text-[10px] text-ghost/50">{graphLabels.startDateStr}</div>
      <div className="absolute bottom-1 right-4 font-mono text-[10px] text-ghost/50">{graphLabels.endDateStr}</div>
    </div>
  );
}

export function AppRow({ app }: { app: any, key?: React.Key }) {
  return (
    <div className="w-full py-3 border-b border-border-subtle flex items-center">
      <div className="w-8 h-8 rounded-sm bg-surface-2 shrink-0 flex items-center justify-center overflow-hidden">
         <span className="font-heading text-xs text-secondary">{app.name[0]}</span>
      </div>
      <div className="ml-3 flex-1">
        <div className="font-body text-[15px] leading-[1.55] text-primary">{app.name}</div>
        <div className="font-mono text-[11px] tracking-[0.08em] text-ghost uppercase mt-0.5">{app.category}</div>
      </div>
      <div className="text-right">
        <div className="font-mono text-[15px] leading-[1.55] text-primary">{app.duration}</div>
        <div className={cn(
          "font-mono text-[11px] mt-0.5",
          app.deltaType === 'up' ? "text-delta-up" : "text-delta-down"
        )}>
          {app.delta}
        </div>
      </div>
    </div>
  );
}
