import React, { useState } from 'react';
import { cn } from '../lib/utils';

interface OnboardingProps {
  onComplete: () => void;
  onPermissionGranted: () => void;
  onPermissionDenied: () => void;
  onPermissionSkipped: () => void;
}

export default function Onboarding({ onComplete, onPermissionGranted, onPermissionDenied, onPermissionSkipped }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [showBatteryTip, setShowBatteryTip] = useState(false);
  const [isGranting, setIsGranting] = useState(false);

  const TOTAL_STEPS = 4;

  const handleGrant = () => {
    setIsGranting(true);
    // Simulate a brief confirmation delay (on real Android this opens system settings)
    setTimeout(() => {
      setIsGranting(false);
      onPermissionGranted();
    }, 900);
  };

  return (
    <div className="w-full h-full bg-base flex flex-col justify-between p-6 relative">
      {/* Top Indicators & Skip */}
      <div className="flex justify-between items-center w-full z-10 pt-4">
        {step < TOTAL_STEPS ? (
          <button
            onClick={onComplete}
            className="font-body text-[13px] text-ghost"
          >
            Skip
          </button>
        ) : <div />}

        <div className="flex gap-2">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={cn(
                "rounded-full transition-all duration-300",
                step === s ? "w-[6px] h-[6px] bg-white-full" : "w-[4px] h-[4px] bg-[#333333]"
              )}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 mt-12 animate-in fade-in duration-500" key={step}>
        <div className="font-mono text-[clamp(1.75rem,5vw,2.5rem)] text-ghost mb-8">
          0{step}
        </div>

        {step === 1 && (
          <div className="flex flex-col gap-6">
            <h2 className="font-heading text-[1.25rem] leading-[1.2] text-primary">
              Your screen usage. Reflected back.
            </h2>
            <div className="font-body text-[15px] leading-[1.55] text-primary flex flex-col gap-4">
              <p>The app tracks daily screentime locally on your device.</p>
              <p>It syncs once at night. Factual. No promises.</p>
            </div>
            {/* Minimal Line Graph */}
            <div className="w-full h-[100px] mt-8 relative">
              <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path
                  d="M 10,70 L 30,50 L 50,80 L 70,30 L 90,60"
                  fill="none"
                  stroke="var(--color-white-full)"
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-6">
            <h2 className="font-heading text-[1.25rem] leading-[1.2] text-primary">
              Local tracking. Nightly sync.
            </h2>

            {/* 3 Step diagram */}
            <div className="flex items-center gap-2 w-full mt-4 justify-between -mx-2">
              <div className="flex-1 border border-border-strong rounded-sm py-4 flex items-center justify-center">
                <span className="font-mono text-[11px] text-primary tracking-[0.08em] text-center px-1 leading-tight">Your Phone</span>
              </div>
              <div className="text-ghost text-xs">→</div>
              <div className="flex-[1.2] border border-border-strong rounded-sm py-4 flex items-center justify-center">
                <span className="font-mono text-[11px] text-primary tracking-[0.08em] text-center px-1 leading-tight">Google Sheets</span>
              </div>
              <div className="text-ghost text-xs">→</div>
              <div className="flex-1 border border-border-strong rounded-sm py-4 flex items-center justify-center">
                <span className="font-mono text-[11px] text-primary tracking-[0.08em] text-center px-1 leading-tight">This App</span>
              </div>
            </div>

            <div className="font-body text-[15px] leading-[1.55] text-primary flex flex-col gap-4 mt-4">
              <p>Usage is read from your device.</p>
              <p>Data uploads at 11:55 PM.</p>
              <p>Dashboard refreshes each morning.</p>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-6">
            <h2 className="font-heading text-[1.25rem] leading-[1.2] text-primary">
              Three people. One mirror.
            </h2>

            <div className="flex justify-center items-center gap-3 mt-4 py-8">
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-surface-2 rounded-sm" />
                <span className="font-mono text-[11px] text-ghost">You</span>
              </div>
              <div className="w-4 flex justify-center text-ghost text-xs">+</div>
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-surface-2 rounded-sm" />
                <span className="font-mono text-[11px] text-ghost">—</span>
              </div>
              <div className="w-4 flex justify-center text-ghost text-xs">+</div>
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-surface-2 rounded-sm" />
                <span className="font-mono text-[11px] text-ghost">—</span>
              </div>
            </div>

            <div className="font-body text-[15px] leading-[1.55] text-primary flex flex-col gap-4 mt-4">
              <p>The app is private. Only your circle sees your data.</p>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col gap-5">
            <h2 className="font-heading text-[1.25rem] leading-[1.2] text-primary">
              One permission needed.
            </h2>

            {/* Trust statement */}
            <div className="border border-border-subtle rounded-card p-4 flex flex-col gap-3">
              <div className="font-mono text-[11px] text-ghost tracking-[0.08em] uppercase">What we access</div>
              <div className="flex flex-col gap-2.5">
                {[
                  "Daily total screen time",
                  "Top 5 apps by usage",
                  "Category per app",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <div className="w-1 h-1 rounded-full bg-ghost shrink-0" />
                    <span className="font-body text-[14px] leading-[1.4] text-secondary">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Privacy note */}
            <div className="border border-border-subtle rounded-card p-4 flex flex-col gap-3">
              <div className="font-mono text-[11px] text-ghost tracking-[0.08em] uppercase">What we don't do</div>
              <div className="flex flex-col gap-2.5">
                {[
                  "No content or messages read",
                  "No location or contacts",
                  "Data stays in your circle only",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <div className="w-1 h-1 rounded-full bg-ghost shrink-0" />
                    <span className="font-body text-[14px] leading-[1.4] text-secondary">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Battery tip (collapsible) */}
            <button
              onClick={() => setShowBatteryTip(!showBatteryTip)}
              className="text-left flex items-center gap-2 text-ghost"
            >
              <span className="font-mono text-[11px] tracking-[0.08em] uppercase">Battery optimization tip</span>
              <span className="text-[10px] transition-transform duration-200" style={{ transform: showBatteryTip ? 'rotate(180deg)' : 'none' }}>▾</span>
            </button>
            {showBatteryTip && (
              <div className="bg-surface-2 rounded-sm p-3 animate-in fade-in duration-200">
                <p className="font-body text-[13px] leading-[1.55] text-secondary">
                  For reliable nightly syncs, disable battery optimization for this app in Android Settings → Battery → Unrestricted.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="w-full pb-6 pt-4 flex flex-col gap-3">
        {step < 4 ? (
          <button
            onClick={() => setStep(step + 1)}
            className="w-full bg-primary text-inverse font-heading rounded-md py-4 text-center transition-opacity hover:opacity-90 active:scale-[0.98]"
          >
            Continue →
          </button>
        ) : (
          <>
            <button
              onClick={handleGrant}
              disabled={isGranting}
              className="w-full bg-primary text-inverse font-heading rounded-md py-4 text-center transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60"
            >
              {isGranting ? "Verifying..." : "Grant Usage Access →"}
            </button>
            <button
              onClick={onPermissionSkipped}
              className="w-full bg-surface-2 text-primary font-body text-[13px] py-3 text-center rounded-md hover:bg-surface-3 transition-colors"
            >
              Skip for now →
            </button>
            <button
              onClick={onPermissionDenied}
              className="w-full font-body text-[13px] text-ghost py-2 text-center hover:text-secondary transition-colors"
            >
              Not now
            </button>
          </>
        )}
      </div>
    </div>
  );
}
