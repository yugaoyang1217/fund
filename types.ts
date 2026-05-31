export interface Fund {
  id: string;
  name: string;
  code: string;
  currentValue: number;
  changePercent: number;
  historyData: { date: string; value: number }[];
  allocation: { name: string; value: number }[];
}

export interface NasdaqData {
  peHistory: { date: string; pe: number }[];
  peDistribution: { range: string; count: number }[];
}
