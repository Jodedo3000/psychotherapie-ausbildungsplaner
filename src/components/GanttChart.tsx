import { useState } from 'react';
import type { TrainingPlan, PhaseInfo } from '../types';
import { Tooltip } from './Tooltip';

const ROW_H = 34;
const GAP = 5;

interface GanttChartProps {
  plan: TrainingPlan;
}

function pct(date: Date, start: Date, end: Date): number {
  const total = end.getTime() - start.getTime();
  const offset = date.getTime() - start.getTime();
  return Math.max(0, Math.min(100, (offset / total) * 100));
}

function monthsBetween(a: Date, b: Date): number {
  return (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
}

function fmt(date: Date): string {
  return date.toLocaleDateString('de-DE', { month: 'short', year: '2-digit' });
}

const ROW_META: Record<string, { label: string; tooltip: string }> = {
  theory: {
    label: 'Theoretische Ausbildung',
    tooltip: '600 Einheiten in 6 Semestern über 36 Monate. Vermittelt wissenschaftliche und praktische Grundlagen der Verhaltenstherapie an der IVS.',
  },
  se: {
    label: 'Selbsterfahrung',
    tooltip: '120 Einheiten Lehrtherapie über 24–30 Monate. Dient der eigenen persönlichen Entwicklung und Reflexion als zukünftiger Therapeut.',
  },
  pt2: {
    label: 'PT2 – Psychosomatik',
    tooltip: 'Praktische Tätigkeit: 600 Stunden in einer psychosomatischen Einrichtung. Kein eigenständiges Therapieren – Kennenlernen des klinischen Alltags.',
  },
  pt1: {
    label: 'PT1 – Psychiatrie',
    tooltip: 'Praktische Tätigkeit: 1.200 Stunden in der Psychiatrie. Sequenziell nach PT2. PT1 muss vollständig abgeschlossen sein, bevor die PA beginnen kann.',
  },
  pa: {
    label: 'Praktische Ausbildung (PA)',
    tooltip: 'Selbständige Behandlung von 600 Patienten unter Supervision. Beginnt erst nach vollständigem Abschluss von PT1.',
  },
  supervision: {
    label: 'Supervision',
    tooltip: '150 Einheiten (50 Einzel, 100 Gruppe). Läuft parallel zur PA und begleitet jeden Therapiefall fachlich.',
  },
};

interface BarProps {
  phase: PhaseInfo;
  rowIndex: number;
  chartStart: Date;
  chartEnd: Date;
}

function Bar({ phase, rowIndex, chartStart, chartEnd }: BarProps) {
  const [hovered, setHovered] = useState(false);
  const left = pct(phase.startDate, chartStart, chartEnd);
  const right = pct(phase.endDate, chartStart, chartEnd);
  const width = right - left;
  const top = rowIndex * (ROW_H + GAP) + GAP / 2;

  return (
    <div
      className="absolute flex items-center overflow-visible cursor-pointer"
      style={{
        top,
        height: ROW_H - GAP,
        left: `${left}%`,
        width: `${width}%`,
        backgroundColor: phase.hexColor,
        zIndex: hovered ? 40 : 1,
        transition: 'box-shadow 0.1s',
        boxShadow: hovered ? `0 2px 8px ${phase.hexColor}55` : undefined,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {width > 5 && (
        <span className="px-2 text-white/90 text-[10px] font-semibold whitespace-nowrap truncate select-none">
          {fmt(phase.startDate)} – {fmt(phase.endDate)}
        </span>
      )}

      {hovered && (
        <div
          className="absolute z-50 bottom-full mb-2 bg-forest-900 text-white text-xs rounded p-3.5 shadow-2xl pointer-events-none border border-forest-700"
          style={{ left: '50%', transform: 'translateX(-50%)', width: 260, minWidth: 260 }}
        >
          <div className="font-serif font-bold text-forest-100 mb-1.5 text-sm">{phase.name}</div>
          <div className="text-forest-200 leading-relaxed mb-2">{phase.description}</div>
          <div className="pt-2 border-t border-forest-700 text-forest-300 text-[10px] leading-relaxed">
            {phase.details}
          </div>
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-forest-900" />
        </div>
      )}
    </div>
  );
}

export function GanttChart({ plan }: GanttChartProps) {
  const { phases, milestones, chartStart, chartEnd } = plan;

  const today = new Date();
  const todayP = pct(today, chartStart, chartEnd);
  const totalMonths = monthsBetween(chartStart, chartEnd);

  const ticks: { p: number; isYear: boolean; label: string }[] = [];
  for (let i = 0; i <= totalMonths; i++) {
    const d = new Date(Date.UTC(chartStart.getFullYear(), chartStart.getMonth() + i, 1));
    const isYear = d.getMonth() === 0;
    const isQuarter = d.getMonth() % 3 === 0;
    if (isYear || isQuarter) {
      ticks.push({
        p: pct(d, chartStart, chartEnd),
        isYear,
        label: isYear ? String(d.getFullYear()) : d.toLocaleDateString('de-DE', { month: 'short' }),
      });
    }
  }

  const ORDERED_KEYS = ['theory', 'se', 'pt2', 'pt1', 'pa', 'supervision'];
  const rows = ORDERED_KEYS.map(k => phases.find(p => p.key === k)).filter(Boolean) as PhaseInfo[];
  const totalChartH = rows.length * (ROW_H + GAP);
  const LABEL_W = 192;

  return (
    <div className="bg-white border border-forest-200 rounded shadow-sm overflow-hidden">
      <div className="bg-forest-800 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-white font-bold text-sm">Ausbildungs-Gantt</h2>
          <p className="text-forest-300 text-xs mt-0.5">Zeitlicher Verlauf – hover für Details</p>
        </div>
        <div className="flex items-center gap-4 text-[10px] text-forest-300">
          <span className="flex items-center gap-1.5">
            <span className="w-4 h-px bg-amber-400 inline-block" />
            Heute
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-forest-400 inline-block" />
            Meilensteine
          </span>
        </div>
      </div>

      <div className="p-5 overflow-x-auto">
        <div style={{ minWidth: 620 }}>
          <div className="flex" style={{ marginLeft: LABEL_W }}>
            <div className="flex-1 relative" style={{ height: 22 }}>
              {ticks.map((tick, i) => (
                <div
                  key={i}
                  className="absolute bottom-0 flex flex-col items-center"
                  style={{ left: `${tick.p}%`, transform: 'translateX(-50%)' }}
                >
                  <span
                    className={`text-[10px] whitespace-nowrap ${
                      tick.isYear ? 'font-bold text-forest-700' : 'text-forest-400'
                    }`}
                  >
                    {tick.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex mt-1">
            <div style={{ width: LABEL_W, minWidth: LABEL_W }}>
              {rows.map(phase => {
                const meta = ROW_META[phase.key];
                return (
                  <div
                    key={phase.key}
                    className="flex items-center gap-1.5 pr-3"
                    style={{ height: ROW_H + GAP }}
                  >
                    <div
                      className="w-2 h-5 shrink-0"
                      style={{ backgroundColor: phase.hexColor }}
                    />
                    <span className="text-xs text-forest-800 font-medium leading-tight truncate">
                      {meta.label}
                    </span>
                    <Tooltip content={meta.tooltip} />
                  </div>
                );
              })}
            </div>

            <div className="flex-1 relative" style={{ height: totalChartH }}>
              {ticks.map((tick, i) => (
                <div
                  key={i}
                  className={`absolute top-0 bottom-0 w-px ${
                    tick.isYear ? 'bg-forest-100' : 'bg-forest-50'
                  }`}
                  style={{ left: `${tick.p}%` }}
                />
              ))}

              {rows.map((_, idx) => (
                <div
                  key={idx}
                  className="absolute left-0 right-0 bg-forest-50/40"
                  style={{
                    top: idx * (ROW_H + GAP) + GAP / 2,
                    height: ROW_H - GAP,
                  }}
                />
              ))}

              {todayP >= 0 && todayP <= 100 && (
                <div
                  className="absolute top-0 bottom-0 w-px bg-amber-400 z-20"
                  style={{ left: `${todayP}%` }}
                >
                  <div className="absolute -top-5 -translate-x-1/2 bg-amber-500 text-white text-[9px] font-bold px-1.5 py-0.5 whitespace-nowrap rounded-sm">
                    Heute
                  </div>
                </div>
              )}

              {milestones.map((m, i) => {
                const p = pct(m.date, chartStart, chartEnd);
                if (p <= 0 || p >= 100) return null;
                return (
                  <div
                    key={i}
                    className="absolute top-0 bottom-0 w-px opacity-60 z-10"
                    style={{ left: `${p}%`, backgroundColor: m.hexColor }}
                  />
                );
              })}

              {rows.map((phase, rowIndex) => (
                <Bar
                  key={phase.key}
                  phase={phase}
                  rowIndex={rowIndex}
                  chartStart={chartStart}
                  chartEnd={chartEnd}
                />
              ))}
            </div>
          </div>

          <div className="flex mt-1" style={{ marginLeft: LABEL_W }}>
            <div className="flex-1 relative" style={{ height: 30 }}>
              {milestones.map((m, i) => {
                const p = pct(m.date, chartStart, chartEnd);
                if (p <= 0 || p >= 100) return null;
                return (
                  <div
                    key={i}
                    className="absolute top-0 flex flex-col items-center"
                    style={{ left: `${p}%`, transform: 'translateX(-50%)' }}
                  >
                    <div
                      className="w-1.5 h-1.5 rounded-full border border-white shadow"
                      style={{ backgroundColor: m.hexColor }}
                    />
                    <span
                      className="text-[9px] font-bold whitespace-nowrap mt-0.5 leading-none"
                      style={{ color: m.hexColor }}
                    >
                      {m.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 pb-4 border-t border-forest-100">
        <p className="text-[10px] text-forest-500 font-bold uppercase tracking-widest mt-4 mb-2">
          Meilensteine
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {milestones.map((m, i) => (
            <div key={i} className="border border-forest-100 rounded px-3 py-2.5 bg-forest-50/40">
              <div
                className="text-[10px] font-bold leading-tight uppercase tracking-wide"
                style={{ color: m.hexColor }}
              >
                {m.date.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}
              </div>
              <div className="text-[11px] text-forest-700 leading-tight mt-0.5 font-medium">
                {m.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
