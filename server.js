const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const database = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 添加请求日志
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    if (req.body && Object.keys(req.body).length > 0) {
        console.log('请求体:', req.body);
    }
    next();
});

app.use(express.static(path.join(__dirname, '../public')));

// ============ 基金相关API ============

// 获取所有基金
app.get('/api/funds', (req, res) => {
    try {
        console.log('获取所有基金');
        const funds = database.getAllFunds();
        console.log('返回', funds.length, '个基金');
        res.json(funds);
    } catch (error) {
        console.error('获取基金列表失败:', error);
        res.status(500).json({ error: '获取基金列表失败' });
    }
});

// 获取单个基金详情
app.get('/api/funds/:id', (req, res) => {
    try {
        const fund = database.getFundById(req.params.id);
        if (!fund) {
            return res.status(404).json({ error: '基金不存在' });
        }
        res.json(fund);
    } catch (error) {
        console.error('获取基金详情失败:', error);
        res.status(500).json({ error: '获取基金详情失败' });
    }
});

// 添加基金
app.post('/api/funds', (req, res) => {
    try {
        const { name, code, currentValue, changePercent, holdAmount, buyValue } = req.body;
        
        console.log('尝试添加基金:', { name, code });
        
        if (!name || !code) {
            console.log('缺少必填字段');
            return res.status(400).json({ error: '基金名称和代码不能为空' });
        }
        
        const existingFund = database.getFundByCode(code);
        if (existingFund) {
            console.log('该基金代码已存在:', code);
            return res.status(400).json({ error: '该基金代码已存在' });
        }
        
        const newFund = database.addFund({
            name,
            code,
            currentValue,
            changePercent,
            holdAmount,
            buyValue
        });
        
        console.log('基金添加成功:', newFund);
        res.status(201).json(newFund);
    } catch (error) {
        console.error('添加基金失败:', error);
        res.status(500).json({ error: '添加基金失败: ' + error.message });
    }
});

// 更新基金
app.put('/api/funds/:id', (req, res) => {
    try {
        const { name, code, currentValue, changePercent, holdAmount, buyValue } = req.body;
        
        const existingFund = database.getFundById(req.params.id);
        if (!existingFund) {
            return res.status(404).json({ error: '基金不存在' });
        }
        
        const updatedFund = database.updateFund(req.params.id, {
            name,
            code,
            currentValue,
            changePercent,
            holdAmount,
            buyValue
        });
        
        res.json(updatedFund);
    } catch (error) {
        console.error('更新基金失败:', error);
        res.status(500).json({ error: '更新基金失败' });
    }
});

// 删除基金
app.delete('/api/funds/:id', (req, res) => {
    try {
        const existingFund = database.getFundById(req.params.id);
        if (!existingFund) {
            return res.status(404).json({ error: '基金不存在' });
        }
        
        database.deleteFund(req.params.id);
        res.json({ message: '基金删除成功' });
    } catch (error) {
        console.error('删除基金失败:', error);
        res.status(500).json({ error: '删除基金失败' });
    }
});

// ============ 基金搜索和实时数据API ============

// 搜索基金（通过代码）
app.get('/api/funds/search/:code', async (req, res) => {
    try {
        const code = req.params.code;
        const fund = await database.searchFund(code);
        if (!fund) {
            return res.status(404).json({ error: '未找到该基金' });
        }
        res.json(fund);
    } catch (error) {
        console.error('搜索基金失败:', error);
        res.status(500).json({ error: '搜索基金失败' });
    }
});

// 获取基金实时数据
app.get('/api/funds/data/:code', async (req, res) => {
    try {
        const code = req.params.code;
        const data = await database.getFundRealTimeData(code);
        res.json(data);
    } catch (error) {
        console.error('获取基金数据失败:', error);
        res.status(500).json({ error: '获取基金数据失败' });
    }
});

// 刷新所有基金数据
app.post('/api/funds/refresh', async (req, res) => {
    try {
        const updated = await database.refreshAllFunds();
        res.json({
            message: `成功刷新 ${updated.length} 只基金的数据`,
            funds: updated
        });
    } catch (error) {
        console.error('刷新基金数据失败:', error);
        res.status(500).json({ error: '刷新基金数据失败' });
    }
});

// ============ 纳斯达克100相关API ============

app.get('/api/nasdaq100', (req, res) => {
    const labels = [];
    const peData = [];
    const baseDate = new Date();
    baseDate.setMonth(baseDate.getMonth() - 12);
    
    for (let i = 0; i < 52; i++) {
        const date = new Date(baseDate);
        date.setDate(date.getDate() + i * 7);
        labels.push(`${date.getMonth() + 1}/${date.getDate()}`);
        peData.push(25 + Math.sin(i / 5) * 5 + Math.random() * 3);
    }
    
    const avgPE = peData.reduce((a, b) => a + b, 0) / peData.length;
    const currentPE = peData[peData.length - 1];
    const percentile = 62;
    
    res.json({
        labels,
        peData,
        currentPE: currentPE.toFixed(1),
        avgPE: avgPE.toFixed(1),
        percentile
    });
});

// ============ 前端页面路由 ============

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
    console.log('========================================');
    console.log('✅ 基金分析平台服务器已启动成功！');
    console.log(`   本地访问: http://localhost:${PORT}`);
    console.log(`   局域网访问: http://0.0.0.0:${PORT}`);
    console.log('   前端文件位置:', path.join(__dirname, '../public'));
    console.log('');
    console.log('🎯 功能特性：');
    console.log('   - 基金管理（增删改查）');
    console.log('   - 基金代码搜索');
    console.log('   - 实时数据获取');
    console.log('   - 数据自动刷新');
    console.log('   - 纳斯达克100 PE分析');
    console.log('========================================');
});
