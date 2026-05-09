import React from 'react';

interface PermissionRecoveryProps {
  onRetry: () => void;
}

export default function PermissionRecovery({ onRetry }: PermissionRecoveryProps) {
  return (
    <div className="w-full h-full bg-base flex flex-col justify-between p-6">
      {/* Top spacer */}
      <div className="pt-4" />

      {/* Content */}
      <div className="flex flex-col flex-1 mt-12 animate-in fade-in duration-500">
        <div className="font-mono text-[clamp(1.75rem,5vw,2.5rem)] text-ghost mb-8">
          !
        </div>

        <h2 className="font-heading text-[1.25rem] leading-[1.2] text-primary mb-6">
          Usage access needed.
        </h2>

        <div className="font-body text-[15px] leading-[1.55] text-secondary flex flex-col gap-4 mb-8">
          <p>
            Mirror reads screentime statistics from your device to show your usage data.
          </p>
          <p>
            Without this access, the app cannot display usage, sync data, or compare with your circle.
          </p>
          <p>
            No content, messages, or personal files are ever accessed.
          </p>
        </div>

        {/* Status indicator */}
        <div className="border border-border-subtle rounded-card p-4 flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-[#FF9500] shrink-0 animate-pulse" />
          <div>
            <div className="font-mono text-[11px] text-ghost tracking-[0.08em] uppercase">Permission Status</div>
            <div className="font-body text-[14px] text-primary mt-0.5">Access not granted</div>
          </div>
        </div>

        {/* What happens without it */}
        <div className="mt-6 flex flex-col gap-3">
          <div className="font-mono text-[11px] text-ghost tracking-[0.08em] uppercase">Without this permission</div>
          {[
            "Dashboard will show no data",
            "Nightly sync cannot run",
            "Circle comparison is unavailable",
          ].map((item) => (
            <div key={item} className="flex items-center gap-3">
              <div className="w-1 h-1 rounded-full bg-ghost shrink-0" />
              <span className="font-body text-[14px] leading-[1.4] text-secondary">{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="w-full pb-6 pt-4 flex flex-col gap-3">
        <button
          onClick={onRetry}
          className="w-full bg-primary text-inverse font-heading rounded-md py-4 text-center transition-opacity hover:opacity-90 active:scale-[0.98]"
        >
          Grant Access →
        </button>
        <p className="font-mono text-[11px] text-ghost text-center tracking-[0.08em]">
          You can also grant this from Settings → Device usage permission
        </p>
      </div>
    </div>
  );
}
