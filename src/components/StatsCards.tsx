import { Calendar, Clock, TrendingUp, Award } from 'lucide-react';
import type { TrainingPlan } from '../types';

interface StatsCardsProps {
  plan: TrainingPlan;
}

function eur(n: number): string {
  return `€ ${Math.round(n).toLocaleString('de-DE')}`;
}

function fmtDate(d: Date): string {
  return d.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
}

export function StatsCards({ plan }: StatsCardsProps) {
  const { stats, monthlyEntries } = plan;
  const paEntry = monthlyEntries.find(e => e.isPA);
  const paMonthlyGross = paEntry?.paIncome ?? 0;
  const paMonthlySupervision = paEntry?.supervisionCost ?? 0;
  const paMonthlyNet = paMonthlyGross - paMonthlySupervision;
  const sessionCount = Math.round(paMonthlyGross / 70);

  const cards = [
    {
      icon: Award,
      label: 'Voraussichtliche Approbation',
      value: fmtDate(stats.overallEndDate),
      sub: `${stats.durationMonths} Monate Ausbildung gesamt`,
    },
    {
      icon: Calendar,
      label: 'PA-Start (nach PT1-Abschluss)',
      value: fmtDate(stats.paStartDate),
      sub: `PT1 endet: ${fmtDate(stats.pt1EndDate)}`,
    },
    {
      icon: TrendingUp,
      label: 'PA-Netto (nach Supervision)',
      value: `${eur(paMonthlyNet)}/Monat`,
      sub: `${eur(paMonthlyGross)} Honorar − ${eur(paMonthlySupervision)} Supervision`,
    },
    {
      icon: Clock,
      label: 'PT-Einkommen (Netto)',
      value: `€ 850 / Monat`,
      sub: `${sessionCount > 0 ? sessionCount + ' Sitzungen × €70' : 'Während PT2 + PT1 Klinikphasen'}`,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card, i) => {
        const Icon = card.icon;
        return (
          <div
            key={i}
            className="bg-white border border-forest-200 rounded px-4 py-3.5 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-forest-100 border border-forest-200 rounded flex items-center justify-center shrink-0">
                <Icon size={15} className="text-forest-700" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] text-forest-500 uppercase tracking-widest font-bold mb-1 leading-none">
                  {card.label}
                </div>
                <div className="text-sm font-bold font-serif text-forest-900 leading-snug">
                  {card.value}
                </div>
                <div className="text-[10px] text-forest-400 mt-0.5 leading-snug">{card.sub}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
