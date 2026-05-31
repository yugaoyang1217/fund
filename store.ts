import { create } from 'zustand';
import { Fund, NasdaqData } from './types';

interface AppState {
  funds: Fund[];
  selectedFundId: string | null;
  nasdaqData: NasdaqData;
  addFund: (fund: Omit<Fund, 'id'>) => void;
  updateFund: (id: string, fund: Partial<Fund>) => void;
  deleteFund: (id: string) => void;
  selectFund: (id: string | null) => void;
  loadFromStorage: () => void;
}

// 初始示例数据
const generateHistoryData = (baseValue: number, days: number = 30): { date: string; value: number }[] => {
  const data: { date: string; value: number }[] = [];
  let currentValue = baseValue;
  const today = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const change = (Math.random() - 0.5) * 0.04;
    currentValue = currentValue * (1 + change);
    data.push({
      date: date.toLocaleDateString('zh-CN'),
      value: parseFloat(currentValue.toFixed(4))
    });
  }
  return data;
};

const initialFunds: Fund[] = [
  {
    id: '1',
    name: '易方达蓝筹精选混合',
    code: '005827',
    currentValue: 2.3456,
    changePercent: 2.34,
    historyData: generateHistoryData(2.1, 30),
    allocation: [
      { name: '股票', value: 75 },
      { name: '债券', value: 15 },
      { name: '现金', value: 10 }
    ]
  },
  {
    id: '2',
    name: '华夏成长混合',
    code: '000001',
    currentValue: 1.8765,
    changePercent: -1.23,
    historyData: generateHistoryData(1.95, 30),
    allocation: [
      { name: '股票', value: 65 },
      { name: '债券', value: 25 },
      { name: '现金', value: 10 }
    ]
  }
];

const initialNasdaqData: NasdaqData = {
  peHistory: Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));
    return {
      date: date.toLocaleDateString('zh-CN'),
      pe: 25 + Math.sin(i / 5) * 5 + (Math.random() - 0.5) * 2
    };
  }),
  peDistribution: [
    { range: '15-20', count: 5 },
    { range: '20-25', count: 12 },
    { range: '25-30', count: 8 },
    { range: '30-35', count: 4 },
    { range: '35+', count: 1 }
  ]
};

export const useAppStore = create<AppState>((set, get) => ({
  funds: initialFunds,
  selectedFundId: initialFunds[0]?.id || null,
  nasdaqData: initialNasdaqData,
  
  addFund: (fund) => {
    const newFund: Fund = {
      ...fund,
      id: Date.now().toString()
    };
    set((state) => {
      const updatedFunds = [...state.funds, newFund];
      localStorage.setItem('funds', JSON.stringify(updatedFunds));
      return { funds: updatedFunds };
    });
  },
  
  updateFund: (id, fund) => {
    set((state) => {
      const updatedFunds = state.funds.map(f => f.id === id ? { ...f, ...fund } : f);
      localStorage.setItem('funds', JSON.stringify(updatedFunds));
      return { funds: updatedFunds };
    });
  },
  
  deleteFund: (id) => {
    set((state) => {
      const updatedFunds = state.funds.filter(f => f.id !== id);
      localStorage.setItem('funds', JSON.stringify(updatedFunds));
      return { 
        funds: updatedFunds,
        selectedFundId: state.selectedFundId === id ? (updatedFunds[0]?.id || null) : state.selectedFundId
      };
    });
  },
  
  selectFund: (id) => set({ selectedFundId: id }),
  
  loadFromStorage: () => {
    const savedFunds = localStorage.getItem('funds');
    if (savedFunds) {
      try {
        const funds = JSON.parse(savedFunds);
        set({ 
          funds,
          selectedFundId: funds[0]?.id || null
        });
      } catch (e) {
        console.error('Failed to load funds from storage', e);
      }
    }
  }
}));
