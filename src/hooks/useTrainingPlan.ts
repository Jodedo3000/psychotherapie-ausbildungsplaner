import { useMemo } from 'react';
import type { TrainingConfig, TrainingPlan, PhaseInfo, Milestone, MonthlyEntry } from '../types';

function addMonths(date: Date, months: number): Date {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), 1));
  d.setUTCMonth(d.getUTCMonth() + Math.ceil(months));
  return d;
}

function monthDiff(a: Date, b: Date): number {
  return (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
}

function sameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function isInRange(month: Date, start: Date, end: Date): boolean {
  const m = month.getFullYear() * 12 + month.getMonth();
  const s = start.getFullYear() * 12 + start.getMonth();
  const e = end.getFullYear() * 12 + end.getMonth();
  return m >= s && m < e;
}

function laterDate(a: Date, b: Date): Date {
  return a.getTime() >= b.getTime() ? a : b;
}

function normalizeDate(d: Date): Date {
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), 1));
}

function formatMonthLabel(date: Date): string {
  return date.toLocaleDateString('de-DE', { month: 'short', year: 'numeric' });
}

export function useTrainingPlan(config: TrainingConfig): TrainingPlan {
  return useMemo(() => {
    const {
      theoryStartDate,
      pt2StartDate,
      weeklyWorkHours,
      paSessionsPerMonth,
      paStartDate: paStartOverride,
      supervisionStartDate: supervisionStartOverride,
    } = config;

    const hoursPerMonth = weeklyWorkHours * 4.33;

    const theoryStart = normalizeDate(theoryStartDate);
    const theoryEnd = addMonths(theoryStart, 36);

    const seStart = theoryStart;
    const seEnd = addMonths(seStart, 28);

    const pt2Start = normalizeDate(pt2StartDate);
    const pt2DurationMonths = 600 / hoursPerMonth;
    const pt2End = addMonths(pt2Start, pt2DurationMonths);

    const pt1Start = pt2End;
    const pt1DurationMonths = 1200 / hoursPerMonth;
    const pt1End = addMonths(pt1Start, pt1DurationMonths);

    const paStart = paStartOverride
      ? laterDate(normalizeDate(paStartOverride), pt1End)
      : pt1End;

    const totalSessions = 600;
    const paDurationMonths = Math.ceil(totalSessions / paSessionsPerMonth);
    const paEnd = addMonths(paStart, paDurationMonths);

    const supervisionStart = supervisionStartOverride
      ? laterDate(normalizeDate(supervisionStartOverride), paStart)
      : paStart;
    const supervisionEnd = paEnd;

    const overallEnd = new Date(Math.max(theoryEnd.getTime(), paEnd.getTime()));
    const examStart = addMonths(overallEnd, -1);

    const chartStart = new Date(Math.min(theoryStart.getTime(), pt2Start.getTime()));
    const chartEnd = addMonths(overallEnd, 2);

    const phases: PhaseInfo[] = [
      {
        key: 'theory',
        name: 'Theoretische Ausbildung',
        nameShort: 'Theorie',
        startDate: theoryStart,
        endDate: theoryEnd,
        colorClass: '',
        hexColor: '#2a623a',
        description: '600 Einheiten über 6 Semester (36 Monate)',
        details: 'Theoretischer Unterricht an der IVS, umfasst Grundlagen der Verhaltenstherapie, Diagnostik und spezifische Störungsbilder.',
        row: 0,
      },
      {
        key: 'se',
        name: 'Selbsterfahrung',
        nameShort: 'SE',
        startDate: seStart,
        endDate: seEnd,
        colorClass: '',
        hexColor: '#5e9a6c',
        description: '120 Einheiten über 24–30 Monate',
        details: 'Persönliche Lehrtherapie als Teil der Ausbildung. Dient der eigenen Reflexion und Kompetenzentwicklung.',
        row: 1,
      },
      {
        key: 'pt2',
        name: 'PT2 – Psychosomatische Klinik',
        nameShort: 'PT2',
        startDate: pt2Start,
        endDate: pt2End,
        colorClass: '',
        hexColor: '#1d4d2c',
        description: `600 Std. Praktische Tätigkeit (${Math.ceil(pt2DurationMonths)} Monate bei ${weeklyWorkHours}h/Woche)`,
        details: 'Praktische Tätigkeit in einer psychosomatischen Klinik. Entspricht dem „Klinik-Praktikum“ – kein direkter Patientenkontakt als Therapeut.',
        row: 2,
      },
      {
        key: 'pt1',
        name: 'PT1 – Psychiatrie',
        nameShort: 'PT1',
        startDate: pt1Start,
        endDate: pt1End,
        colorClass: '',
        hexColor: '#133720',
        description: `1.200 Std. Praktische Tätigkeit (${Math.ceil(pt1DurationMonths)} Monate bei ${weeklyWorkHours}h/Woche)`,
        details: 'Praktische Tätigkeit in einer psychiatrischen Einrichtung. Sequenziell nach PT2. PT1 muss vollständig abgeschlossen sein, bevor die PA beginnen kann.',
        row: 3,
      },
      {
        key: 'pa',
        name: 'Praktische Ausbildung (PA)',
        nameShort: 'PA',
        startDate: paStart,
        endDate: paEnd,
        colorClass: '',
        hexColor: '#3d7d4e',
        description: '600 Therapiestunden mit eigenen Patienten',
        details: 'Selbständige Behandlung von Patienten unter Supervision. Beginnt erst nach vollständigem Abschluss von PT1. Hier beginnt das Honorar-Einkommen.',
        row: 4,
      },
      {
        key: 'supervision',
        name: 'Supervision',
        nameShort: 'Supervision',
        startDate: supervisionStart,
        endDate: supervisionEnd,
        colorClass: '',
        hexColor: '#8cb897',
        description: '150 Einheiten (50 Einzel, 100 Gruppe)',
        details: 'Fachliche Begleitung der eigenen Therapietätigkeit. Läuft gleichzeitig mit der PA und begleitet jeden Therapiefall.',
        row: 5,
      },
    ];

    const milestones: Milestone[] = [
      {
        date: pt1End,
        label: 'PT1 abgeschlossen',
        hexColor: '#133720',
      },
      {
        date: paStart,
        label: 'PA startet',
        hexColor: '#3d7d4e',
      },
      {
        date: theoryEnd,
        label: 'Theorie abgeschlossen',
        hexColor: '#2a623a',
      },
      {
        date: overallEnd,
        label: 'Approbation',
        hexColor: '#b45309',
      },
    ];

    const totalMonths = monthDiff(chartStart, chartEnd) + 2;
    const monthlyEntries: MonthlyEntry[] = [];
    let cumulativeBalance = 0;

    for (let i = 0; i < totalMonths; i++) {
      const actualMonth = new Date(Date.UTC(chartStart.getFullYear(), chartStart.getMonth() + i, 1));

      const isPT2 = isInRange(actualMonth, pt2Start, pt2End);
      const isPT1 = isInRange(actualMonth, pt1Start, pt1End);
      const isPA = isInRange(actualMonth, paStart, paEnd);
      const isTheory = isInRange(actualMonth, theoryStart, theoryEnd);
      const isSE = isInRange(actualMonth, seStart, seEnd);
      const isSupervision = isInRange(actualMonth, supervisionStart, supervisionEnd);
      const isExam = sameMonth(actualMonth, examStart);

      // Einzelsupervision: 50h × €115 = €5,750 spread over PA months
      // Gruppensupervision: 100h × €34 = €3,400 spread over PA months
      const paDurationMonthsActual = monthDiff(paStart, paEnd) || 1;
      const supervisionCostPerMonth = isSupervision
        ? (5750 + 3400) / paDurationMonthsActual
        : 0;

      // Selbsterfahrung (Gruppenselbsterfahrung): 120h → €3,600 total over SE phase
      const seDurationMonths = monthDiff(seStart, seEnd) || 1;
      const seCostPerMonth = isSE ? 3600 / seDurationMonths : 0;

      const ptIncome = (isPT2 || isPT1) ? 850 : 0;
      const paIncome = isPA ? paSessionsPerMonth * 70 : 0;
      const theoryCost = isTheory ? 240 : 0;
      const examCost = isExam ? 680 : 0;
      const supervisionCost = supervisionCostPerMonth;
      const seCost = seCostPerMonth;

      const totalIncome = ptIncome + paIncome;
      const totalCost = theoryCost + examCost + supervisionCost + seCost;
      const netBalance = totalIncome - totalCost;
      cumulativeBalance += netBalance;

      monthlyEntries.push({
        date: actualMonth,
        label: formatMonthLabel(actualMonth),
        isPT2,
        isPT1,
        isPA,
        isTheory,
        isExam,
        isSE,
        isSupervision,
        ptIncome,
        paIncome,
        theoryCost,
        examCost,
        supervisionCost,
        seCost,
        totalIncome,
        totalCost,
        netBalance,
        cumulativeBalance,
      });
    }

    const relevantEntries = monthlyEntries.filter(
      e => e.isPT2 || e.isPT1 || e.isPA || e.isTheory || e.isExam || e.isSupervision
    );

    const totalIncome = relevantEntries.reduce((s, e) => s + e.totalIncome, 0);
    const totalCosts = relevantEntries.reduce((s, e) => s + e.totalCost, 0);
    const totalSupervisionCosts = relevantEntries.reduce((s, e) => s + e.supervisionCost, 0);
    const totalSeCosts = relevantEntries.reduce((s, e) => s + e.seCost, 0);

    return {
      phases,
      milestones,
      monthlyEntries: relevantEntries,
      stats: {
        totalIncome,
        totalCosts,
        totalSupervisionCosts,
        totalSeCosts,
        netTotal: totalIncome - totalCosts,
        pt2EndDate: pt2End,
        pt1EndDate: pt1End,
        paStartDate: paStart,
        paEndDate: paEnd,
        theoryEndDate: theoryEnd,
        overallEndDate: overallEnd,
        durationMonths: monthDiff(theoryStart, overallEnd),
      },
      chartStart,
      chartEnd,
    };
  }, [config]);
}

export { monthDiff, formatMonthLabel };
