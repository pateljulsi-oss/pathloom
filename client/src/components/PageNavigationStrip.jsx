import { ArrowLeft, ChevronRight, Home } from 'lucide-react';

export default function PageNavigationStrip({
  breadcrumbs,
  onBack,
  onNavigate,
  backLabel = 'Back',
}) {
  return (
    <div className="border-b border-slate-200/80 bg-white/80">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-dark hover:bg-slate-50 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{backLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('landing')}
            title="Go to Home"
            aria-label="Go to Home"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-brand-dark transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent"
          >
            <Home className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Home</span>
          </button>

          <span className="hidden sm:inline-block h-4 w-px bg-slate-200 mx-0.5" />

          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs">
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <div key={`${crumb.label}-${idx}`} className="flex items-center gap-1">
                  {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />}
                  {isLast || !crumb.target ? (
                    <span className="rounded-md px-1.5 py-0.5 font-bold text-brand-dark">
                      {crumb.label}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigate(crumb.target)}
                      className="rounded-md px-1.5 py-0.5 font-medium text-slate-500 hover:bg-slate-100 hover:text-brand-accent transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent"
                    >
                      {crumb.label}
                    </button>
                  )}
                </div>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}