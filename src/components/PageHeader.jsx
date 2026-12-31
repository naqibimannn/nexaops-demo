import React from 'react';
import { ChevronRight } from 'lucide-react';

export default function PageHeader({ title, breadcrumbs = [], actions }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-[#111827] dark:text-white leading-tight">
          {title}
        </h1>
        {breadcrumbs.length > 0 && (
          <nav className="mt-1 flex items-center gap-1.5 text-[12px] text-[#64748B] dark:text-slate-400">
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <React.Fragment key={`${crumb.label}-${idx}`}>
                  {idx > 0 && <ChevronRight className="h-3 w-3 text-[#94A3B8]" />}
                  {crumb.onClick && !isLast ? (
                    <button
                      onClick={crumb.onClick}
                      className="transition hover:text-[#1A66FF]"
                    >
                      {crumb.label}
                    </button>
                  ) : (
                    <span className={isLast ? 'font-medium text-[#1A66FF]' : ''}>
                      {crumb.label}
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        )}
      </div>

      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
