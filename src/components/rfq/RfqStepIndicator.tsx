import { Check } from 'lucide-react';

interface RfqStepIndicatorProps {
  steps: Array<{ id: number; label: string }>;
  currentStep: number;
  onJumpTo?: (stepId: number) => void;
}

export function RfqStepIndicator({ steps, currentStep, onJumpTo }: RfqStepIndicatorProps) {
  return (
    <nav aria-label="Quotation wizard progress" className="mb-8">
      <ol className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        {steps.map((step) => {
          const isCompleted = step.id < currentStep;
          const isActive = step.id === currentStep;
          const clickable = Boolean(onJumpTo && isCompleted);

          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onJumpTo?.(step.id)}
                aria-current={isActive ? 'step' : undefined}
                className={`w-full text-left px-3.5 py-3 rounded border transition-colors flex items-center gap-2.5 ${
                  isActive
                    ? 'bg-[#0B1220] border-[#0B1220] text-white'
                    : isCompleted
                      ? 'bg-white border-[#8A5F0E]/45 text-[#0B1220] hover:border-[#0B1220] cursor-pointer'
                      : 'bg-[#F5F6F8] border-[#E2E6EC] text-[#5A6578]'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-xs font-mono font-medium flex items-center justify-center shrink-0 tabular-nums ${
                    isActive
                      ? 'bg-[#E0AE48] text-[#162238]'
                      : isCompleted
                        ? 'bg-[#EEF1F5] text-[#8A5F0E] border border-[#E0AE48]/60'
                        : 'bg-white border border-[#E2E6EC] text-[#5A6578]'
                  }`}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : step.id}
                </span>
                <span className="text-xs sm:text-sm font-medium truncate">
                  {step.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
