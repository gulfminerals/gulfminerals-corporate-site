import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { howWeWorkSteps } from '../../data/siteContent';

export function HowWeWorkTimeline() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <section className="px-3 sm:px-6 py-10 lg:py-14">
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 px-1">
          <div className="max-w-2xl space-y-2.5">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#8A5F0E]">
              Execution Workflow
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1220] tracking-[-0.03em]">
              How We Work
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-md">
            Six structured stages connecting your specification brief to commercial confirmation and coordinated supply execution.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {howWeWorkSteps.map((item, idx) => {
            const isActive = idx === activeStep;
            return (
              <button
                key={item.step}
                type="button"
                aria-pressed={isActive}
                onMouseEnter={() => setActiveStep(idx)}
                onClick={() => setActiveStep(idx)}
                className={`relative rounded-3xl p-7 text-left border flex flex-col justify-between gap-6 transition-all duration-250 cursor-pointer overflow-hidden ${
                  isActive
                    ? 'bg-[#0B1220] text-white border-[#0B1220] shadow-[0_16px_38px_rgba(11,18,32,0.16)] obsidian-mesh -translate-y-0.5'
                    : 'bg-white text-[#0B1220] border-[#E2E6EC] hover:border-[#8A5F0E]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute -top-4 right-5 font-display text-7xl font-extrabold tracking-tighter select-none pointer-events-none leading-none ${
                    isActive ? 'text-white/[0.06]' : 'text-[#0B1220]/[0.045]'
                  }`}
                >
                  {item.step}
                </span>

                <div className="relative z-10 flex items-center justify-between">
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums ${
                      isActive ? 'text-[#E0AE48]' : 'text-[#8A5F0E]'
                    }`}
                  >
                    STEP {item.step}
                  </span>
                  <ArrowUpRight
                    className={`w-4 h-4 transition-colors ${
                      isActive ? 'text-[#E0AE48]' : 'text-[#94A3B8]'
                    }`}
                    aria-hidden="true"
                  />
                </div>

                <div className="relative z-10 space-y-2">
                  <h3
                    className={`font-display text-xl font-bold tracking-tight ${
                      isActive ? 'text-white' : 'text-[#0B1220]'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={`text-sm leading-relaxed ${
                      isActive ? 'text-slate-300' : 'text-[#475569]'
                    }`}
                  >
                    {item.summary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
