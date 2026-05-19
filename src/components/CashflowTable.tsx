import { useState } from 'react';
import { TrendingUp, TrendingDown, ChevronDown, ChevronUp } from 'lucide-react';
import type { TrainingPlan } from '../types';

interface CashflowTableProps {
  plan: TrainingPlan;
}

function eur(n: number, sign = false): string {
  const abs = Math.abs(n).toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  if (sign) return (n >= 0 ? '+' : '−') + ` € ${abs}`;
  return `€ ${abs}`;
}

const PHASE_COLORS: Record<string, string> = {
  PT2: '#1d4d2c',
  PT1: '#133720',
  PA:  '#3d7d4e',
  SE:  '#5e9a6c',
  Exam: '#b45309',
};

function Tag({ label }: { label: string }) {
  return (
    <span
      className="inline-flex items-center px-1.5 py-0.5 text-[9px] font-bold text-white uppercase tracking-wide"
      style={{ backgroundColor: PHASE_COLORS[label] ?? '#555' }}
    >
      {label}
    </span>
  );
}

export function CashflowTable({ plan }: CashflowTableProps) {
  const { monthlyEntries, stats } = plan;
  const [showAll, setShowAll] = useState(false);

  const displayed = showAll ? monthlyEntries : monthlyEntries.slice(0, 24);

  return (
    <div className="bg-white border border-forest-200 rounded shadow-sm overflow-hidden">
      <div className="bg-forest-800 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-white font-bold text-sm">Monatlicher Cashflow</h2>
          <p className="text-forest-300 text-xs mt-0.5">Einnahmen und Ausgaben über die gesamte Ausbildung</p>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-forest-400 uppercase tracking-wide">Gesamtergebnis</div>
          <div className={`text-base font-bold font-serif ${stats.netTotal >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {eur(stats.netTotal, true)}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[680px]">
          <thead>
            <tr className="border-b border-forest-200 bg-forest-50">
              <th className="text-left text-[10px] font-bold text-forest-600 uppercase tracking-widest px-4 py-2.5 w-24">
                Monat
              </th>
              <th className="text-left text-[10px] font-bold text-forest-600 uppercase tracking-widest px-3 py-2.5">
                Phase
              </th>
              <th className="text-right text-[10px] font-bold text-forest-600 uppercase tracking-widest px-3 py-2.5">
                PT-Gehalt
              </th>
              <th className="text-right text-[10px] font-bold text-forest-600 uppercase tracking-widest px-3 py-2.5">
                PA-Honorar
              </th>
              <th className="text-right text-[10px] font-bold text-forest-500 uppercase tracking-widest px-3 py-2.5">
                Theorie
              </th>
              <th className="text-right text-[10px] font-bold text-forest-500 uppercase tracking-widest px-3 py-2.5">
                SE
              </th>
              <th className="text-right text-[10px] font-bold text-forest-500 uppercase tracking-widest px-3 py-2.5">
                Supervision
              </th>
              <th className="text-right text-[10px] font-bold text-forest-500 uppercase tracking-widest px-3 py-2.5">
                Prüfung
              </th>
              <th className="text-right text-[10px] font-bold text-forest-700 uppercase tracking-widest px-3 py-2.5 w-24">
                Netto
              </th>
              <th className="text-right text-[10px] font-bold text-forest-500 uppercase tracking-widest px-4 py-2.5 w-28">
                Kumuliert
              </th>
            </tr>
          </thead>
          <tbody>
            {displayed.map((entry, i) => {
              const tags: string[] = [];
              if (entry.isPT2) tags.push('PT2');
              if (entry.isPT1) tags.push('PT1');
              if (entry.isPA) tags.push('PA');
              if (entry.isSE) tags.push('SE');
              if (entry.isExam) tags.push('Exam');

              const pos = entry.netBalance > 0;
              const neg = entry.netBalance < 0;

              return (
                <tr
                  key={i}
                  className={`border-b border-forest-50 hover:bg-forest-50/50 transition-colors ${
                    entry.isExam ? 'bg-amber-50/30' : ''
                  } ${i % 2 === 0 ? '' : 'bg-forest-50/20'}`}
                >
                  <td className="px-4 py-2 text-xs font-semibold text-forest-800 whitespace-nowrap">
                    {entry.label}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-0.5">
                      {tags.map(t => <Tag key={t} label={t} />)}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right text-xs">
                    {entry.ptIncome > 0 ? (
                      <span className="text-forest-700 font-semibold">{eur(entry.ptIncome)}</span>
                    ) : <span className="text-forest-200">–</span>}
                  </td>
                  <td className="px-3 py-2 text-right text-xs">
                    {entry.paIncome > 0 ? (
                      <span className="text-forest-600 font-semibold">{eur(entry.paIncome)}</span>
                    ) : <span className="text-forest-200">–</span>}
                  </td>
                  <td className="px-3 py-2 text-right text-xs">
                    {entry.theoryCost > 0 ? (
                      <span className="text-red-500 font-medium">−{eur(entry.theoryCost)}</span>
                    ) : <span className="text-forest-200">–</span>}
                  </td>
                  <td className="px-3 py-2 text-right text-xs">
                    {entry.seCost > 0 ? (
                      <span className="text-red-400 font-medium">−{eur(entry.seCost)}</span>
                    ) : <span className="text-forest-200">–</span>}
                  </td>
                  <td className="px-3 py-2 text-right text-xs">
                    {entry.supervisionCost > 0 ? (
                      <span className="text-red-600 font-medium">−{eur(entry.supervisionCost)}</span>
                    ) : <span className="text-forest-200">–</span>}
                  </td>
                  <td className="px-3 py-2 text-right text-xs">
                    {entry.examCost > 0 ? (
                      <span className="text-amber-600 font-semibold">−{eur(entry.examCost)}</span>
                    ) : <span className="text-forest-200">–</span>}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {pos && <TrendingUp size={10} className="text-forest-500" />}
                      {neg && <TrendingDown size={10} className="text-red-400" />}
                      <span className={`text-xs font-bold ${pos ? 'text-forest-700' : neg ? 'text-red-500' : 'text-forest-400'}`}>
                        {eur(entry.netBalance, true)}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-2 text-right">
                    <span className={`text-xs font-semibold ${entry.cumulativeBalance >= 0 ? 'text-forest-600' : 'text-red-500'}`}>
                      {eur(entry.cumulativeBalance, true)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {monthlyEntries.length > 24 && (
        <div className="border-t border-forest-100 px-5 py-2.5 flex items-center justify-between">
          <span className="text-xs text-forest-500">
            {showAll ? monthlyEntries.length : 24} von {monthlyEntries.length} Monaten
          </span>
          <button
            onClick={() => setShowAll(v => !v)}
            className="flex items-center gap-1 text-xs font-semibold text-forest-700 hover:text-forest-900 transition-colors border border-forest-200 rounded px-3 py-1"
          >
            {showAll ? <><ChevronUp size={12} /> Weniger anzeigen</> : <><ChevronDown size={12} /> Alle {monthlyEntries.length} Monate</>}
          </button>
        </div>
      )}

      <div className="border-t border-forest-100 bg-forest-50/40 px-5 py-4">
        <p className="text-[10px] text-forest-500 font-bold uppercase tracking-widest mb-3">Zusammenfassung</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
          {[
            { label: 'Gesamt-Einnahmen', value: eur(stats.totalIncome), sub: 'PT-Gehalt + PA-Honorar', color: 'text-forest-700' },
            { label: 'Theorieseminare', value: eur(stats.totalCosts - stats.totalSupervisionCosts - stats.totalSeCosts), sub: '36 × €240 + Prüfung €680', color: 'text-red-600' },
            { label: 'Selbsterfahrung', value: eur(stats.totalSeCosts), sub: '120 Std. gesamt €3.600', color: 'text-red-600' },
            { label: 'Supervision gesamt', value: eur(stats.totalSupervisionCosts), sub: '50h Einzel + 100h Gruppe', color: 'text-red-600' },
            { label: 'Netto-Ergebnis', value: eur(stats.netTotal, true), sub: 'Gesamte Ausbildung', color: stats.netTotal >= 0 ? 'text-forest-700' : 'text-red-600' },
            { label: 'Gesamtdauer', value: `${stats.durationMonths} Monate`, sub: `${Math.floor(stats.durationMonths / 12)}J ${stats.durationMonths % 12}M`, color: 'text-forest-700' },
          ].map((item, i) => (
            <div key={i} className="bg-white border border-forest-100 rounded px-3 py-2.5">
              <div className="text-[10px] text-forest-500 uppercase tracking-wide font-bold mb-1">{item.label}</div>
              <div className={`text-sm font-bold font-serif ${item.color}`}>{item.value}</div>
              <div className="text-[10px] text-forest-400 mt-0.5">{item.sub}</div>
            </div>
          ))}
        </div>
        <p className="text-[10px] text-forest-400 mt-3 leading-relaxed">
          Kosten: Theorieseminare 36 × €240 = €8.640 | Gruppenselbsterfahrung 120 Std. = €3.600 | Einzelsupervision 50 Std. × €115 = €5.750 | Gruppensupervision 100 × €34 = €3.400 | Prüfung €680 | Gesamt €22.070.
          PA-Honorar: 600 Std. × €70 = €42.000 gesamt. PT-Gehalt: Netto ~€850/Monat. Supervisionskosten werden gleichmäßig auf die PA-Phase verteilt.
        </p>
      </div>
    </div>
  );
}
