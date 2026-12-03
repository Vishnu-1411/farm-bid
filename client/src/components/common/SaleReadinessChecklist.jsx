import React from 'react';
import { CheckCircle2, Circle, ClipboardCheck } from 'lucide-react';
import { getSaleReadiness } from '../../utils/saleReadiness';

export default function SaleReadinessChecklist({ listing, compact = false }) {
  const { items, completed, total } = getSaleReadiness(listing);
  const ready = completed === total;
  return (
    <section className={`rounded-2xl border ${ready ? 'border-fresh/30 bg-fresh-muted/40' : 'border-forest-900/10 bg-forest-50/50'} ${compact ? 'p-4 space-y-3' : 'p-5 sm:p-6 space-y-4'}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <ClipboardCheck className="w-5 h-5 text-fresh shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display font-bold text-forest-900">Sale Readiness</h2>
            <p className="text-xs text-slate-600 mt-0.5">Listing details provided by the seller. Completeness does not mean independently verified.</p>
          </div>
        </div>
        <span className={`text-xs font-bold rounded-full px-2.5 py-1 whitespace-nowrap ${ready ? 'bg-fresh/10 text-fresh-dark' : 'bg-white text-forest-800'}`}>
          {completed}/{total} details
        </span>
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
        {items.map((item) => (
          <li key={item.label} className={`flex items-center gap-2 text-xs ${item.complete ? 'text-forest-900' : 'text-slate-500'}`}>
            {item.complete ? <CheckCircle2 className="w-4 h-4 text-fresh shrink-0" /> : <Circle className="w-4 h-4 text-slate-300 shrink-0" />}
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
