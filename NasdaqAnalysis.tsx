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

const NasdaqAnalysis = () => {
  const { nasdaqData } = useAppStore();

  const currentPE = nasdaqData.peHistory[nasdaqData.peHistory.length - 1]?.pe || 0;
  const avgPE = nasdaqData.peHistory.reduce((sum, d) => sum + d.pe, 0) / nasdaqData.peHistory.length;

  const lineChartData = {
    labels: nasdaqData.peHistory.map(d => d.date),
    datasets: [
      {
        label: 'PE值',
        data: nasdaqData.peHistory.map(d => d.pe),
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.1)',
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
        text: '纳斯达克100 PE值走势',
      },
    },
    scales: {
      y: {
        beginAtZero: false,
      },
    },
  };

  const doughnutChartData = {
    labels: nasdaqData.peDistribution.map(d => d.range),
    datasets: [
      {
        data: nasdaqData.peDistribution.map(d => d.count),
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
        text: 'PE值分布',
      },
    },
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">纳斯达克100分析</h2>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4">PE值概览</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-md">
            <p className="text-sm text-gray-500">当前PE</p>
            <p className="text-2xl font-bold text-primary">{currentPE.toFixed(2)}</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-md">
            <p className="text-sm text-gray-500">历史平均PE</p>
            <p className="text-2xl font-bold text-secondary">{avgPE.toFixed(2)}</p>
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

      <div className="mt-6 bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold mb-4">PE值说明</h3>
        <div className="space-y-2 text-gray-600">
          <p>• PE值（市盈率）是衡量股票估值的重要指标，计算公式为：股价 / 每股收益</p>
          <p>• 一般来说，PE值越低表示股票估值越便宜，越高表示估值越昂贵</p>
          <p>• 纳斯达克100指数的历史PE值通常在15-30之间波动</p>
          <p>• 当前PE值与历史平均PE的比较可以帮助判断市场估值水平</p>
        </div>
      </div>
    </div>
  );
};

export default NasdaqAnalysis;
