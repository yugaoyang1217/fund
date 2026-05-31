const fs = require('fs');
const path = require('path');
const FundSource = require('./fundSource');

const dbPath = path.join(__dirname, 'funds.json');
const fundSource = new FundSource();

let funds = [];

const loadData = () => {
    try {
        if (fs.existsSync(dbPath)) {
            const data = fs.readFileSync(dbPath, 'utf8');
            funds = JSON.parse(data);
        }
    } catch (error) {
        console.error('加载数据失败:', error);
        funds = [];
    }
};

const saveData = () => {
    try {
        fs.writeFileSync(dbPath, JSON.stringify(funds, null, 2), 'utf8');
    } catch (error) {
        console.error('保存数据失败:', error);
    }
};

loadData();

const getAllFunds = () => {
    return funds;
};

const getFundById = (id) => {
    return funds.find(f => f.id === parseInt(id));
};

const getFundByCode = (code) => {
    return funds.find(f => f.code === code);
};

const addFund = (fund) => {
    const newFund = {
        id: Date.now(),
        name: fund.name,
        code: fund.code,
        currentValue: fund.currentValue || 0,
        changePercent: fund.changePercent || 0,
        holdAmount: fund.holdAmount || 0,
        buyValue: fund.buyValue || 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    funds.push(newFund);
    saveData();
    return newFund;
};

const updateFund = (id, fund) => {
    const index = funds.findIndex(f => f.id === parseInt(id));
    if (index === -1) return null;
    
    funds[index] = {
        ...funds[index],
        name: fund.name,
        code: fund.code,
        currentValue: fund.currentValue,
        changePercent: fund.changePercent,
        holdAmount: fund.holdAmount,
        buyValue: fund.buyValue,
        updatedAt: new Date().toISOString()
    };
    saveData();
    return funds[index];
};

const deleteFund = (id) => {
    const index = funds.findIndex(f => f.id === parseInt(id));
    if (index === -1) return false;
    
    funds.splice(index, 1);
    saveData();
    return true;
};

const updateFundValue = (code, currentValue, changePercent) => {
    const fund = funds.find(f => f.code === code);
    if (!fund) return false;
    
    fund.currentValue = currentValue;
    fund.changePercent = changePercent;
    fund.updatedAt = new Date().toISOString();
    saveData();
    return true;
};

// 使用真实数据源获取基金实时数据
const getFundRealTimeData = async (code) => {
    console.log(`[${new Date().toISOString()}] 正在获取基金 ${code} 的实时数据...`);
    
    try {
        // 首先从真实数据源获取
        const realTimeData = await fundSource.getFundRealTime(code);
        
        if (realTimeData) {
            // 获取历史数据用于图表展示
            const history = await fundSource.getHistoryData(code, 30);
            
            const result = {
                code: code,
                name: realTimeData.name || `基金${code}`,
                currentValue: realTimeData.currentValue,
                changePercent: realTimeData.changePercent,
                history: history,
                dataSource: realTimeData.isSimulated ? '模拟数据' : '同花顺数据源'
            };
            
            console.log(`✅ 获取基金 ${code} 数据成功: ${result.name}, 净值 ${result.currentValue}, 涨跌 ${result.changePercent}% [${result.dataSource}]`);
            
            return result;
        }
        
    } catch (error) {
        console.error(`获取基金 ${code} 数据失败:`, error);
    }
    
    // 失败时返回模拟数据
    console.log(`⚠️  基金 ${code} 使用备用数据`);
    const fallbackData = fundSource.getSimulatedData(code);
    const history = fundSource.getSimulatedHistory(code, 30);
    
    return {
        code: code,
        name: fallbackData.name,
        currentValue: fallbackData.currentValue,
        changePercent: fallbackData.changePercent,
        history: history,
        dataSource: '备用数据'
    };
};

// 使用真实数据源搜索基金
const searchFund = async (code) => {
    console.log(`正在搜索基金: ${code}`);
    
    try {
        const result = await fundSource.searchFund(code);
        
        if (result) {
            console.log(`搜索成功: ${result.name}`);
            return result;
        }
        
    } catch (error) {
        console.error('搜索基金失败:', error);
    }
    
    return fundSource.searchFromLocalDB(code);
};

// 刷新所有基金数据
const refreshAllFunds = async () => {
    console.log('开始刷新所有基金数据...');
    const updated = [];
    
    for (const fund of funds) {
        try {
            const realTimeData = await getFundRealTimeData(fund.code);
            
            if (realTimeData) {
                // 更新基金数据
                updateFundValue(fund.code, realTimeData.currentValue, realTimeData.changePercent);
                
                updated.push({
                    ...fund,
                    currentValue: realTimeData.currentValue,
                    changePercent: realTimeData.changePercent,
                    dataSource: realTimeData.dataSource
                });
            }
        } catch (error) {
            console.error(`刷新基金 ${fund.code} 失败:`, error);
        }
    }
    
    console.log(`刷新完成，共更新 ${updated.length} 只基金`);
    return updated;
};

// 本地基金数据库
const FUND_DATABASE = {
    '000001': { name: '华夏成长混合', type: '混合型' },
    '005827': { name: '易方达蓝筹精选混合', type: '混合型' },
    '007339': { name: '易方达中小盘混合', type: '混合型' },
    '320007': { name: '诺安成长混合', type: '混合型' },
    '001938': { name: '中欧时代先锋股票', type: '股票型' },
    '161725': { name: '招商中证白酒指数', type: '指数型' },
    '001410': { name: '汇添富文体娱乐混合', type: '混合型' },
    '001838': { name: '国投瑞银国家安全混合', type: '混合型' },
    '050025': { name: '博时标普500ETF联接A', type: '指数型' },
    '161005': { name: '富国天惠精选成长', type: '混合型' },
    '000311': { name: '景顺长城沪深300指数增强', type: '指数型' },
    '110011': { name: '易方达中小盘混合', type: '混合型' },
    '260108': { name: '景顺长城新兴成长混合', type: '混合型' },
    '002190': { name: '农银新能源主题混合', type: '混合型' },
    '000831': { name: '工银瑞信医疗保健行业股票', type: '股票型' },
    '001875': { name: '前海开源沪港深优势精选混合', type: '混合型' }
};

module.exports = {
    getAllFunds,
    getFundById,
    getFundByCode,
    addFund,
    updateFund,
    deleteFund,
    updateFundValue,
    getFundRealTimeData,
    searchFund,
    refreshAllFunds,
    FUND_DATABASE
};
