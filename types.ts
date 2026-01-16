export interface CptCodeDefinition {
  code: string;
  description: string;
  rvu: number;
  category: string;
}

export interface DailyCounts {
  [code: string]: number;
}

export interface DayRecord {
  totalRvu: number;
  counts: DailyCounts;
}

export interface RvuHistory {
  [date: string]: DayRecord;
}

export interface StatsSummary {
  avg30: number;
  monthSum: number;
}

export interface ChartDataPoint {
  date: string;
  total: number;
}
