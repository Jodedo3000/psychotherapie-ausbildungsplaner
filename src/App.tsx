import { useState } from 'react';
import { GraduationCap, BookOpen } from 'lucide-react';
import type { TrainingConfig } from './types';
import { useTrainingPlan } from './hooks/useTrainingPlan';
import { InputPanel } from './components/InputPanel';
import { GanttChart } from './components/GanttChart';
import { CashflowTable } from './components/CashflowTable';
import { StatsCards } from './components/StatsCards';

const DEFAULT_CONFIG: TrainingConfig = {
  theoryStartDate: new Date(Date.UTC(2026, 9, 1)),
  pt2StartDate: new Date(Date.UTC(2027, 3, 1)),
  weeklyWorkHours: 26,
  paSessionsPerMonth: 20,
  paStartDate: null,
  supervisionStartDate: null,
};

export default function App() {
  const [config, setConfig] = useState<TrainingConfig>(DEFAULT_CONFIG);
  const plan = useTrainingPlan(config);

  return (
    <div className="min-h-screen bg-[#f5f8f5]">
      <header className="bg-forest-900 border-b border-forest-800">
        <div className="max-w-screen-xl mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <GraduationCap size={18} className="text-forest-300" />
                <span className="font-serif font-bold text-white text-sm tracking-wide">
                  IVS Ausbildungsplaner
                </span>
              </div>
              <span className="hidden md:block text-forest-600 text-xs">|</span>
              <span className="hidden md:block text-forest-400 text-xs">
                Psychologischer Psychotherapeut · Verhaltenstherapie
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="border border-forest-700 rounded px-3 py-1 text-[11px] text-forest-300 font-medium">
                3,5 Jahre · 42 Monate
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="bg-forest-800 border-b border-forest-700">
        <div className="max-w-screen-xl mx-auto px-4 md:px-8 py-6 md:py-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <BookOpen size={13} className="text-forest-400" />
                <span className="text-[10px] text-forest-400 uppercase tracking-widest font-bold">
                  Dynamischer Simulator
                </span>
              </div>
              <h1 className="font-serif font-bold text-white text-2xl md:text-3xl leading-tight mb-2">
                Ausbildungs- &amp; Finanzplanung
              </h1>
              <p className="text-forest-300 text-sm leading-relaxed max-w-lg">
                Simulieren Sie Ihren individuellen 3,5-Jahres-Plan als PiA (Psychotherapeut in Ausbildung) an der IVS.
                Alle Parameter sind interaktiv – Änderungen aktualisieren Zeitplan und Cashflow sofort.
              </p>
            </div>
            <div className="hidden lg:flex flex-col gap-2 text-right">
              <div className="border border-forest-600 rounded px-4 py-2.5">
                <div className="text-[10px] text-forest-400 uppercase tracking-widest font-bold">Approbation</div>
                <div className="font-serif font-bold text-white text-base mt-0.5">
                  {plan.stats.overallEndDate.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}
                </div>
              </div>
              <div className="border border-forest-600 rounded px-4 py-2 text-center">
                <div className="text-[10px] text-forest-400">Netto-Ergebnis</div>
                <div className={`font-serif font-bold text-sm ${plan.stats.netTotal >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {plan.stats.netTotal >= 0 ? '+' : '−'} €{Math.abs(Math.round(plan.stats.netTotal)).toLocaleString('de-DE')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-4 md:px-8 py-6">
        <StatsCards plan={plan} />

        <div className="mt-5 flex flex-col xl:flex-row gap-5">
          <div className="xl:w-68 shrink-0" style={{ width: '272px' }}>
            <div className="xl:sticky xl:top-4">
              <InputPanel
                config={config}
                onChange={setConfig}
                pt1EndDate={plan.stats.pt1EndDate}
                paStartDate={plan.stats.paStartDate}
              />
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-5">
            <GanttChart plan={plan} />
            <CashflowTable plan={plan} />
          </div>
        </div>

        <footer className="mt-8 pb-6 border-t border-forest-100 pt-4">
          <p className="text-[10px] text-forest-400 text-center leading-relaxed">
            Inoffizieller Simulator · Angaben ohne Gewähr · Basierend auf PsychThG &amp; IVS-Ausbildungsordnung ·
            Individuelle Kosten für Selbsterfahrung und Supervision variieren
          </p>
        </footer>
      </div>
    </div>
  );
}
