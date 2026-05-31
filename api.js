const API_BASE = window.location.origin + '/api';

const API = {
    getFunds: async () => {
        const response = await fetch(`${API_BASE}/funds`);
        if (!response.ok) throw new Error('获取基金列表失败');
        return response.json();
    },
    
    getFund: async (id) => {
        const response = await fetch(`${API_BASE}/funds/${id}`);
        if (!response.ok) throw new Error('获取基金详情失败');
        return response.json();
    },
    
    addFund: async (fund) => {
        const response = await fetch(`${API_BASE}/funds`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(fund)
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || '添加基金失败');
        }
        return response.json();
    },
    
    updateFund: async (id, fund) => {
        const response = await fetch(`${API_BASE}/funds/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(fund)
        });
        if (!response.ok) throw new Error('更新基金失败');
        return response.json();
    },
    
    deleteFund: async (id) => {
        const response = await fetch(`${API_BASE}/funds/${id}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error('删除基金失败');
        return response.json();
    },
    
    updateFundValue: async (code, currentValue, changePercent) => {
        const response = await fetch(`${API_BASE}/funds/update-values`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code, currentValue, changePercent })
        });
        if (!response.ok) throw new Error('更新基金数据失败');
        return response.json();
    }
};
