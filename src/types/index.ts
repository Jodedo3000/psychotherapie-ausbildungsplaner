export interface TrainingConfig {
  theoryStartDate: Date;
  pt2StartDate: Date;
  weeklyWorkHours: number;
  paSessionsPerMonth: number;
  paStartDate: Date | null;
  supervisionStartDate: Date | null;
}

export interface PhaseInfo {
  key: string;
  name: string;
  nameShort: string;
  startDate: Date;
  endDate: Date;
  colorClass: string;
  hexColor: string;
  description: string;
  details: string;
  row: number;
  locked?: boolean;
}

export interface Milestone {
  date: Date;
  label: string;
  hexColor: string;
}

export interface MonthlyEntry {
  date: Date;
  label: string;
  isPT2: boolean;
  isPT1: boolean;
  isPA: boolean;
  isTheory: boolean;
  isExam: boolean;
  isSE: boolean;
  isSupervision: boolean;
  ptIncome: number;
  paIncome: number;
  theoryCost: number;
  examCost: number;
  supervisionCost: number;
  seCost: number;
  totalIncome: number;
  totalCost: number;
  netBalance: number;
  cumulativeBalance: number;
}

export interface TrainingStats {
  totalIncome: number;
  totalCosts: number;
  totalSupervisionCosts: number;
  totalSeCosts: number;
  netTotal: number;
  pt2EndDate: Date;
  pt1EndDate: Date;
  paStartDate: Date;
  paEndDate: Date;
  theoryEndDate: Date;
  overallEndDate: Date;
  durationMonths: number;
}

export interface TrainingPlan {
  phases: PhaseInfo[];
  milestones: Milestone[];
  monthlyEntries: MonthlyEntry[];
  stats: TrainingStats;
  chartStart: Date;
  chartEnd: Date;
}
