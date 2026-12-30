import Link from 'next/link';
import { CheckCircle2, Circle, ChevronRight } from 'lucide-react';

type Step = {
  label: string;
  done: boolean;
  href: string;
  hint: string;
};

export default function OnboardingChecklist({ steps }: { steps: Step[] }) {
  const doneCount = steps.filter(s => s.done).length;
  if (doneCount === steps.length) return null;

  const pct = Math.round((doneCount / steps.length) * 100);

  return (
    <div className="card p-5 border-l-4 border-l-primary-500">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-bold text-slate-900 text-base">Complete your setup</h2>
          <p className="text-slate-500 text-xs mt-0.5">{doneCount} of {steps.length} steps done</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black text-primary-600 font-display">{pct}%</div>
          <div className="text-xs text-slate-400">complete</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-slate-100 rounded-full h-2 mb-5">
        <div
          className="bg-primary-500 h-2 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Steps */}
      <div className="space-y-2">
        {steps.map((step, i) => (
          <Link
            key={i}
            href={step.done ? '#' : step.href}
            className={`flex items-center gap-3 p-3 rounded-xl transition-colors group
              ${step.done
                ? 'opacity-50 cursor-default pointer-events-none'
                : 'hover:bg-primary-50 hover:border-primary-200 border border-transparent cursor-pointer'
              }`}
          >
            {step.done
              ? <CheckCircle2 size={20} className="text-green-500 flex-shrink-0" />
              : <Circle size={20} className="text-slate-300 flex-shrink-0 group-hover:text-primary-400" />
            }
            <div className="flex-1 min-w-0">
              <div className={`text-sm font-semibold ${step.done ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                {step.label}
              </div>
              {!step.done && (
                <div className="text-xs text-slate-400 mt-0.5">{step.hint}</div>
              )}
            </div>
            {!step.done && (
              <ChevronRight size={15} className="text-slate-300 group-hover:text-primary-500 flex-shrink-0 transition-colors" />
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
