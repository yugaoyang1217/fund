const axios = require('axios');

/**
 * 同花顺基金数据获取模块
 */
class FundSource {
    constructor() {
        this.baseUrl = 'http://fund.eastmoney.com';
    }

    /**
     * 获取基金实时数据
     * @param {string} code - 基金代码
     */
    async getFundRealTime(code) {
        try {
            console.log(`正在获取基金 ${code} 的实时数据...`);
            
            // 尝试从同花顺获取真实数据
            const realData = await this.fetchFromTonghuashun(code);
            
            if (realData) {
                console.log(`成功获取基金 ${code} 的实时数据:`, realData);
                return realData;
            }
            
            // 如果获取失败，返回模拟数据作为备份
            console.log(`使用模拟数据作为备份: ${code}`);
            return this.getSimulatedData(code);
            
        } catch (error) {
            console.error(`获取基金 ${code} 数据失败:`, error.message);
            return this.getSimulatedData(code);
        }
    }

    /**
     * 从同花顺获取真实基金数据
     * @param {string} code - 基金代码
     */
    async fetchFromTonghuashun(code) {
        try {
            // 尝试同花顺基金API - 这是常见的免费数据源
            // 注意：真实使用时可能需要处理反爬虫机制
            
            // 方法1: 使用东方财富的基金API (和同花顺数据同源)
            const apiUrl = `http://fundgz.1234567.com.cn/js/${code}.js`;
            
            console.log(`尝试访问: ${apiUrl}`);
            
            const response = await axios.get(apiUrl, {
                timeout: 5000,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'Referer': 'http://fund.eastmoney.com/'
                }
            });
            
            if (response.data && response.data.includes('jsonpgz')) {
                // 解析东方财富返回格式
                // 格式示例: jsonpgz({"fundcode":"000001","name":"华夏成长混合","jzrq":"2024-01-01","dwjz":"2.500","gsz":"2.600","gszzl":"4.00","gztime":"2024-01-01 15:00"});
                
                let dataStr = response.data;
                dataStr = dataStr.replace('jsonpgz(', '').replace(');', '');
                const fundData = JSON.parse(dataStr);
                
                return {
                    code: fundData.fundcode,
                    name: fundData.name,
                    currentValue: parseFloat(fundData.gsz).toFixed(3),
                    changePercent: parseFloat(fundData.gszzl).toFixed(2),
                    estimatedDate: fundData.gztime,
                    estimatedNetValue: fundData.gsz
                };
            }
            
            return null;
            
        } catch (error) {
            console.log(`同花顺API访问失败: ${error.message}`);
            return null;
        }
    }

    /**
     * 获取历史数据（用于走势图）
     * @param {string} code - 基金代码
     * @param {number} days - 获取天数
     */
    async getHistoryData(code, days = 30) {
        try {
            // 尝试从东方财富获取历史净值
            const historyUrl = `http://fund.eastmoney.com/f10/F10DataApi.aspx?type=lsjz&code=${code}&page=1&per=${days}`;
            
            console.log(`尝试获取历史数据: ${historyUrl}`);
            
            const response = await axios.get(historyUrl, {
                timeout: 8000,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'Referer': 'http://fund.eastmoney.com/'
                }
            });
            
            if (response.data && response.data.includes('tbody')) {
                // 解析HTML获取历史数据
                const history = this.parseHistoryData(response.data, days);
                if (history.length > 0) {
                    return history;
                }
            }
            
            // 获取失败时返回模拟历史数据
            return this.getSimulatedHistory(code, days);
            
        } catch (error) {
            console.log(`获取历史数据失败，使用模拟数据: ${error.message}`);
            return this.getSimulatedHistory(code, days);
        }
    }

    /**
     * 解析历史数据HTML
     */
    parseHistoryData(html, days) {
        try {
            const history = [];
            const rows = html.match(/<tr[^>]*>.*?<\/tr>/g) || [];
            
            for (let i = 1; i < Math.min(rows.length, days + 1); i++) {
                const cells = rows[i].match(/<td[^>]*>([^<]*)<\/td>/g) || [];
                if (cells.length >= 3) {
                    const date = cells[0].replace(/<[^>]*>/g, '');
                    const netValue = cells[1].replace(/<[^>]*>/g, '');
                    
                    if (date && netValue && !isNaN(parseFloat(netValue))) {
                        history.push({
                            date: date.replace(/-/g, '/'),
                            value: parseFloat(netValue)
                        });
                    }
                }
            }
            
            return history.reverse();
            
        } catch (error) {
            console.error('解析历史数据失败:', error);
            return [];
        }
    }

    /**
     * 搜索基金信息
     * @param {string} code - 基金代码
     */
    async searchFund(code) {
        try {
            console.log(`搜索基金: ${code}`);
            
            // 首先尝试从API获取基金信息
            const data = await this.getFundRealTime(code);
            
            if (data && data.name) {
                return {
                    code: code,
                    name: data.name,
                    type: this.inferFundType(code)
                };
            }
            
            // 使用本地基金数据库
            return this.searchFromLocalDB(code);
            
        } catch (error) {
            console.log(`搜索基金失败，使用本地数据库: ${error.message}`);
            return this.searchFromLocalDB(code);
        }
    }

    /**
     * 从本地数据库搜索
     */
    searchFromLocalDB(code) {
        const fundDB = {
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
            '161724': { name: '招商中证白酒指数LOF', type: '指数型' },
            '005911': { name: '广发双擎升级混合', type: '混合型' },
            '000083': { name: '汇添富消费行业混合', type: '混合型' },
            '001632': { name: '天弘中证食品饮料指数A', type: '指数型' },
            '001875': { name: '前海开源沪港深优势精选混合', type: '混合型' },
            '001594': { name: '天弘中证500指数A', type: '指数型' },
            '164906': { name: '交银中证海外中国互联网指数LOF', type: '指数型' },
            '008969': { name: '易方达中证500ETF联接A', type: '指数型' },
            '002190': { name: '农银新能源主题混合', type: '混合型' },
            '003634': { name: '农银汇理海棠三年定开混合', type: '混合型' },
            '001054': { name: '工银新金融股票', type: '股票型' },
            '001475': { name: '易方达国防军工混合', type: '混合型' },
            '000831': { name: '工银瑞信医疗保健行业股票', type: '股票型' },
            '000171': { name: '易方达医疗保健行业混合', type: '混合型' },
            '001717': { name: '工银瑞信前沿医疗股票', type: '股票型' }
        };
        
        if (fundDB[code]) {
            return fundDB[code];
        }
        
        return null;
    }

    /**
     * 推断基金类型
     */
    inferFundType(code) {
        // 简单的类型推断规则
        if (code.startsWith('001') || code.startsWith('002')) return '混合型';
        if (code.startsWith('16') || code.startsWith('50')) return '指数型';
        if (code.startsWith('000')) return '股票型';
        return '混合型';
    }

    /**
     * 获取模拟数据（备用方案）
     */
    getSimulatedData(code) {
        // 使用更真实的随机数，基于时间作为种子
        const now = new Date();
        const seed = parseInt(code) + now.getDate() + now.getMonth() * 31;
        
        // 基于种子生成相对稳定的数值
        let baseValue = 1.5 + ((seed % 1000) / 1000) * 2; // 1.5-3.5元
        let change = ((seed % 100) / 100 - 0.5) * 6; // -3% 到 +3%
        
        // 添加一些波动
        baseValue += (now.getSeconds() % 5) * 0.01;
        
        return {
            code: code,
            name: this.getFundName(code) || `基金${code}`,
            currentValue: baseValue.toFixed(3),
            changePercent: change.toFixed(2),
            isSimulated: true
        };
    }

    /**
     * 获取基金名称
     */
    getFundName(code) {
        const names = {
            '000001': '华夏成长混合',
            '005827': '易方达蓝筹精选混合',
            '007339': '易方达中小盘混合',
            '320007': '诺安成长混合',
            '001938': '中欧时代先锋股票',
            '161725': '招商中证白酒指数',
            '001410': '汇添富文体娱乐混合',
            '001838': '国投瑞银国家安全混合',
            '050025': '博时标普500ETF联接A',
            '161005': '富国天惠精选成长',
            '000311': '景顺长城沪深300指数增强',
            '110011': '易方达中小盘混合',
            '260108': '景顺长城新兴成长混合'
        };
        return names[code] || null;
    }

    /**
     * 获取模拟历史数据
     */
    getSimulatedHistory(code, days) {
        const history = [];
        const baseDate = new Date();
        baseDate.setDate(baseDate.getDate() - days);
        
        let baseValue = 1.5 + (parseInt(code) % 1000) / 1000 * 2;
        
        for (let i = 0; i < days; i++) {
            const date = new Date(baseDate);
            date.setDate(date.getDate() + i);
            
            // 随机波动
            baseValue += (Math.random() - 0.48) * 0.03;
            baseValue = Math.max(0.5, baseValue); // 最低0.5元
            
            history.push({
                date: `${date.getMonth() + 1}/${date.getDate()}`,
                value: parseFloat(baseValue.toFixed(3))
            });
        }
        
        return history;
    }
}

module.exports = FundSource;
