import { useAppStore } from '../store';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const FundAnalysis = () => {
  const { funds, selectedFundId, selectFund } = useAppStore();
  const selectedFund = funds.find(f => f.id === selectedFundId);

  if (!selectedFund) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">走势分析</h2>
        <p className="text-gray-500">请先在基金管理页面添加基金</p>
      </div>
    );
  }

  // 计算收益
  const firstValue = selectedFund.historyData[0]?.value || selectedFund.currentValue;
  const lastValue = selectedFund.currentValue;
  const totalReturn = ((lastValue - firstValue) / firstValue) * 100;

  const lineChartData = {
    labels: selectedFund.historyData.map(d => d.date),
    datasets: [
      {
        label: '净值',
        data: selectedFund.historyData.map(d => d.value),
        borderColor: '#1e3a8a',
        backgroundColor: 'rgba(30, 58, 138, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const lineChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: `${selectedFund.name} - 净值走势`,
      },
    },
    scales: {
      y: {
        beginAtZero: false,
      },
    },
  };

  const doughnutChartData = {
    labels: selectedFund.allocation.map(a => a.name),
    datasets: [
      {
        data: selectedFund.allocation.map(a => a.value),
        backgroundColor: [
          '#1e3a8a',
          '#06b6d4',
          '#94a3b8',
          '#f59e0b',
          '#ef4444',
        ],
        borderColor: '#ffffff',
        borderWidth: 2,
      },
    ],
  };

  const doughnutChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
      title: {
        display: true,
        text: '资产配置',
      },
    },
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">走势分析</h2>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">选择基金</label>
        <select
          value={selectedFundId || ''}
          onChange={(e) => selectFund(e.target.value)}
          className="w-full md:w-64 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
        >
          {funds.map((fund) => (
            <option key={fund.id} value={fund.id}>
              {fund.name}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4">{selectedFund.name}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-md">
            <p className="text-sm text-gray-500">当前净值</p>
            <p className="text-2xl font-bold text-gray-900">{selectedFund.currentValue.toFixed(4)}</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-md">
            <p className="text-sm text-gray-500">涨跌幅</p>
            <p className={`text-2xl font-bold ${selectedFund.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {selectedFund.changePercent >= 0 ? '+' : ''}{selectedFund.changePercent.toFixed(2)}%
            </p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-md">
            <p className="text-sm text-gray-500">累计收益</p>
            <p className={`text-2xl font-bold ${totalReturn >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {totalReturn >= 0 ? '+' : ''}{totalReturn.toFixed(2)}%
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="h-80">
            <Line data={lineChartData} options={lineChartOptions} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="h-80">
            <Doughnut data={doughnutChartData} options={doughnutChartOptions} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FundAnalysis;
