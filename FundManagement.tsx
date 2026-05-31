import { useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { useAppStore } from '../store';
import { Fund } from '../types';

const FundManagement = () => {
  const { funds, addFund, updateFund, deleteFund } = useAppStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFund, setEditingFund] = useState<Fund | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    currentValue: '',
    changePercent: ''
  });

  const handleOpenModal = (fund?: Fund) => {
    if (fund) {
      setEditingFund(fund);
      setFormData({
        name: fund.name,
        code: fund.code,
        currentValue: fund.currentValue.toString(),
        changePercent: fund.changePercent.toString()
      });
    } else {
      setEditingFund(null);
      setFormData({
        name: '',
        code: '',
        currentValue: '',
        changePercent: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const generateHistoryData = (baseValue: number, days: number = 30) => {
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

    if (editingFund) {
      updateFund(editingFund.id, {
        name: formData.name,
        code: formData.code,
        currentValue: parseFloat(formData.currentValue),
        changePercent: parseFloat(formData.changePercent)
      });
    } else {
      addFund({
        name: formData.name,
        code: formData.code,
        currentValue: parseFloat(formData.currentValue),
        changePercent: parseFloat(formData.changePercent),
        historyData: generateHistoryData(parseFloat(formData.currentValue)),
        allocation: [
          { name: '股票', value: 70 },
          { name: '债券', value: 20 },
          { name: '现金', value: 10 }
        ]
      });
    }
    setIsModalOpen(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">基金管理</h2>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center px-4 py-2 bg-primary text-white rounded-md hover:bg-blue-900 transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          添加基金
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {funds.map((fund) => (
          <div key={fund.id} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{fund.name}</h3>
                <p className="text-sm text-gray-500">代码: {fund.code}</p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleOpenModal(fund)}
                  className="p-2 text-gray-400 hover:text-primary transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteFund(fund.id)}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">当前净值</span>
                <span className="font-semibold">{fund.currentValue.toFixed(4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">涨跌幅</span>
                <span className={`font-semibold ${fund.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {fund.changePercent >= 0 ? '+' : ''}{fund.changePercent.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">
              {editingFund ? '编辑基金' : '添加基金'}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    基金名称
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    基金代码
                  </label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    当前净值
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={formData.currentValue}
                    onChange={(e) => setFormData({ ...formData, currentValue: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    涨跌幅 (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.changePercent}
                    onChange={(e) => setFormData({ ...formData, changePercent: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-white rounded-md hover:bg-blue-900"
                >
                  {editingFund ? '保存' : '添加'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FundManagement;
