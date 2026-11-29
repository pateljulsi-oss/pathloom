import { ArrowLeft, ChevronRight, Home } from 'lucide-react';

export default function PageNavigationStrip({
  breadcrumbs,
  onBack,
  onNavigate,
  backLabel = 'Back',
}) {
  return (
    <div className="border-b border-slate-200/80 bg-white/70">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-dark hover:bg-slate-50 transition cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{backLabel}</span>
          </button>

          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs">
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <div key={crumb.label} className="flex items-center gap-1.5">
                  {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
                  {isLast || !crumb.view ? (
                    <span className="font-bold text-brand-dark">{crumb.label}</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigate(crumb.view)}
                      className="inline-flex items-center gap-1 font-medium text-slate-500 hover:text-brand-accent transition cursor-pointer"
                    >
                      {idx === 0 && <Home className="h-3 w-3" />}
                      <span>{crumb.label}</span>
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