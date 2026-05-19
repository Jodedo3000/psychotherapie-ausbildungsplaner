import { BookOpen, Clock, Activity, AlertCircle } from 'lucide-react';
import type { TrainingConfig } from '../types';
import { Tooltip } from './Tooltip';

interface InputPanelProps {
  config: TrainingConfig;
  onChange: (config: TrainingConfig) => void;
  pt1EndDate: Date;
  paStartDate: Date;
}

function formatDateInput(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function parseDateInput(value: string): Date {
  const [y, m] = value.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1));
}

function SectionHeader({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-forest-100">
      <Icon size={14} className="text-forest-600" />
      <span className="font-serif text-xs font-bold text-forest-800 uppercase tracking-widest">
        {label}
      </span>
    </div>
  );
}

function FieldLabel({
  label,
  tooltip,
  value,
}: {
  label: string;
  tooltip?: string;
  value?: string;
}) {
  return (
    <div className="flex items-center justify-between mb-1.5">
      <label className="flex items-center text-xs font-semibold text-forest-700">
        {label}
        {tooltip && <Tooltip content={tooltip} />}
      </label>
      {value && (
        <span className="text-xs font-bold text-forest-600 bg-forest-50 border border-forest-200 px-2 py-0.5 rounded">
          {value}
        </span>
      )}
    </div>
  );
}

const inputClass =
  'w-full border border-forest-200 rounded px-2.5 py-1.5 text-sm text-forest-900 bg-white focus:outline-none focus:ring-1 focus:ring-forest-500 focus:border-forest-500 transition';

export function InputPanel({ config, onChange, pt1EndDate, paStartDate }: InputPanelProps) {
  const update = (partial: Partial<TrainingConfig>) => onChange({ ...config, ...partial });

  const pt1EndStr = formatDateInput(pt1EndDate);
  const paStartStr = formatDateInput(paStartDate);

  return (
    <div className="bg-white border border-forest-200 rounded shadow-sm overflow-hidden">
      <div className="bg-forest-800 px-4 py-3.5">
        <h2 className="font-serif text-white font-bold text-sm tracking-wide">
          Planungsparameter
        </h2>
        <p className="text-forest-300 text-xs mt-0.5 leading-snug">
          Alle Werte werden sofort neu berechnet
        </p>
      </div>

      <div className="p-4 space-y-5">
        <div>
          <SectionHeader icon={BookOpen} label="Ausbildungsbeginn" />
          <div className="space-y-3">
            <div>
              <FieldLabel
                label="Theorieausbildung"
                tooltip="Start des theoretischen Unterrichts an der IVS. Legt den Beginn der 36-monatigen Theoriephase fest."
              />
              <input
                type="month"
                value={formatDateInput(config.theoryStartDate)}
                onChange={e => update({ theoryStartDate: parseDateInput(e.target.value) })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel
                label="PT2 Beginn (Psychosomatik)"
                tooltip="Start des Klinikpraktikums in einer psychosomatischen Einrichtung. Praktische Tätigkeit = kein eigenständiges Therapieren."
              />
              <input
                type="month"
                value={formatDateInput(config.pt2StartDate)}
                onChange={e => update({ pt2StartDate: parseDateInput(e.target.value) })}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <div>
          <SectionHeader icon={Clock} label="Arbeitsintensität" />
          <div>
            <FieldLabel
              label="Wochenstunden (PT)"
              tooltip="Arbeitsstunden pro Woche in der Klinik. Ab 26h gilt die Stelle als Vollzeit (Mindestlohnbasis). Beeinflusst die Dauer von PT2 und PT1."
              value={`${config.weeklyWorkHours} h/Woche`}
            />
            <input
              type="range"
              min={10}
              max={40}
              step={1}
              value={config.weeklyWorkHours}
              onChange={e => update({ weeklyWorkHours: Number(e.target.value) })}
              className="w-full accent-forest-700 cursor-pointer mt-1"
            />
            <div className="flex justify-between text-[10px] text-forest-400 mt-1">
              <span>10h</span>
              <span className="font-semibold text-forest-600">26h (Standard)</span>
              <span>40h</span>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-1">
              {[10, 20, 26, 40].map(h => (
                <button
                  key={h}
                  onClick={() => update({ weeklyWorkHours: h })}
                  className={`text-[10px] py-1 rounded border font-semibold transition ${
                    config.weeklyWorkHours === h
                      ? 'bg-forest-700 border-forest-700 text-white'
                      : 'border-forest-200 text-forest-600 hover:bg-forest-50'
                  }`}
                >
                  {h}h
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <SectionHeader icon={Activity} label="Praktische Ausbildung" />
          <div className="space-y-3">
            <div>
              <FieldLabel
                label="PA-Start (frühestens nach PT1)"
                tooltip="Frühestes mögliches Datum ist das PT1-Enddatum. Die PA kann nicht parallel zu PT1 stattfinden. Leer lassen = direkt nach PT1-Ende."
              />
              <input
                type="month"
                value={config.paStartDate ? formatDateInput(config.paStartDate) : pt1EndStr}
                min={pt1EndStr}
                onChange={e => update({ paStartDate: parseDateInput(e.target.value) })}
                className={inputClass}
              />
              <p className="text-[10px] text-forest-500 mt-1">
                Frühestens: {pt1EndDate.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}
              </p>
            </div>

            <div>
              <FieldLabel
                label="Supervision-Start"
                tooltip="Muss mit oder nach dem PA-Start beginnen. Standard ist der gleiche Monat wie der PA-Start."
              />
              <input
                type="month"
                value={config.supervisionStartDate ? formatDateInput(config.supervisionStartDate) : paStartStr}
                min={paStartStr}
                onChange={e => update({ supervisionStartDate: parseDateInput(e.target.value) })}
                className={inputClass}
              />
              <p className="text-[10px] text-forest-500 mt-1">
                Frühestens: {paStartDate.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}
              </p>
            </div>

            <div>
              <FieldLabel
                label="Sitzungen/Monat (PA)"
                tooltip="Anzahl der Therapiesitzungen pro Monat. Pro Sitzung ~€58,31 Honorar. Mehr Sitzungen = kürzere PA-Phase."
                value={`${config.paSessionsPerMonth}/Monat`}
              />
              <input
                type="range"
                min={5}
                max={40}
                step={1}
                value={config.paSessionsPerMonth}
                onChange={e => update({ paSessionsPerMonth: Number(e.target.value) })}
                className="w-full accent-forest-700 cursor-pointer mt-1"
              />
              <div className="flex justify-between text-[10px] text-forest-400 mt-1">
                <span>5</span>
                <span className="font-semibold text-forest-600">20 (Standard)</span>
                <span>40</span>
              </div>
              <div className="mt-2 bg-forest-50 border border-forest-100 rounded px-3 py-2 text-xs text-forest-800">
                Monatl. Honorar:{' '}
                <span className="font-bold text-forest-700">
                  ~€{Math.round(config.paSessionsPerMonth * 58.31)}/Monat
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded p-3">
          <AlertCircle size={13} className="text-amber-600 mt-0.5 shrink-0" />
          <p className="text-[10px] text-amber-800 leading-relaxed">
            <strong>Regelung:</strong> PT1 und PA dürfen nicht parallel stattfinden. Die PA beginnt frühestens mit Abschluss von PT1.
          </p>
        </div>
      </div>
    </div>
  );
}
