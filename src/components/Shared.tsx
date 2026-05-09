import React, { useState } from 'react';
import { cn } from '../lib/utils';
import { CustomDatePicker } from './CustomDatePicker';

export function FilterChips({ active, setActive, onCustomRangeSelect }: { active: string, setActive: (f: string) => void, onCustomRangeSelect?: (start: Date, end: Date) => void }) {
  const chips = ["Today", "3D", "7D", "14D", "30D", "Custom"];
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleChipClick = (chip: string) => {
    setActive(chip);
    if (chip === "Custom") {
      setShowDatePicker(true);
    }
  };
  
  return (
    <>
      <div className="flex py-2 gap-3 overflow-x-auto no-scrollbar pointer-events-auto">
        {chips.map((chip, index) => (
          <button
            key={chip}
            onClick={() => handleChipClick(chip)}
            className={cn(
              "shrink-0 px-[14px] py-[6px] rounded-pill font-mono text-[11px] whitespace-nowrap transition-colors duration-140",
              active === chip 
                ? "bg-white-full text-inverse" 
                : "bg-surface-2 text-secondary",
              index === 0 && "ml-4",
              index === chips.length - 1 && "mr-4"
            )}
          >
            {chip}
          </button>
        ))}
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

export function MiniGraph({ filter = '7D', customRange = null }: { filter?: string, customRange?: CustomRange | null }) {
  const { isLoading, stats, graphData } = useUsageData(filter, customRange);
  const { linePath, fillPath, startDateStr, endDateStr } = graphData;
  const { hasData } = stats;

  return (
    <div className="w-full h-[120px] relative mt-4">
      <div className="absolute inset-0 flex flex-col justify-between pt-2 pb-6 px-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="w-full h-px border-t border-dashed border-graph-grid" />
        ))}
      </div>
      <div className="absolute inset-0 px-4">
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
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
