# 基金分析平台

一个功能完整的基金和纳斯达克100指数分析Web应用。

## 🚀 快速开始

### 方式一：直接在浏览器打开
直接打开 `index.html` 文件即可使用。

### 方式二：本地服务器
双击运行 `启动服务器.bat`，然后访问 http://localhost:3000

### 方式三：GitHub Pages 部署
参考 `GitHub部署指南.md` 文档，部署到 GitHub Pages，让任何设备都能访问！

## ✨ 功能特性

### 1. 基金管理
- 基金代码搜索，自动获取基金信息
- 添加、编辑、删除基金信息
- 查看基金列表
- 数据自动保存到本地存储
- 一键刷新所有基金数据

### 2. 走势分析
- 基金净值走势折线图
- 资产配置扇形图
- 实时收益计算
- 当前净值、持有金额、当前市值、累计收益、持有收益率展示

### 3. 纳斯达克100分析
- PE值历史走势折线图
- PE值分布扇形图
- 当前PE和历史平均PE对比
- PE值说明文档

## 📱 手机访问

部署到 GitHub Pages 后，手机上直接打开链接即可使用！
不需要连接同一 WiFi，在任何地方都能访问。

## 技术栈

- **前端框架**: React 18 + TypeScript
- **路由**: React Router v6
- **状态管理**: Zustand
- **图表库**: Chart.js + react-chartjs-2
- **UI样式**: Tailwind CSS
- **图标**: Lucide React
- **构建工具**: Vite

## 安装和运行

### 前置要求
- Node.js 16+ 已安装
- npm 或 yarn 包管理器

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
npm run dev
```

### 构建生产版本
```bash
npm run build
```

### 预览生产构建
```bash
npm run preview
```

## 项目结构

```
网站/
├── src/
│   ├── components/
│   │   └── Navbar.tsx          # 导航栏组件
│   ├── pages/
│   │   ├── FundManagement.tsx  # 基金管理页面
│   │   ├── FundAnalysis.tsx    # 走势分析页面
│   │   └── NasdaqAnalysis.tsx  # 纳斯达克100分析页面
│   ├── App.tsx                 # 主应用组件
│   ├── main.tsx                # 应用入口
│   ├── store.ts                # 状态管理
│   ├── types.ts                # TypeScript类型定义
│   └── index.css               # 全局样式
├── .trae/
│   └── documents/
│       ├── prd.md              # 产品需求文档
│       └── arch.md             # 技术架构文档
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── postcss.config.js
```

## 使用说明

1. **基金管理页面**
   - 点击"添加基金"按钮添加新基金
   - 点击编辑图标修改基金信息
   - 点击删除图标删除基金

2. **走势分析页面**
   - 从下拉菜单选择要分析的基金
   - 查看净值走势和资产配置图表
   - 查看实时收益数据

3. **纳斯达克100分析页面**
   - 查看PE值历史走势
   - 查看PE值分布
   - 了解PE值说明

## 数据存储

应用使用浏览器的localStorage存储基金数据，刷新页面后数据不会丢失。

## 设计风格

- 主色调：深蓝色 (#1e3a8a)
- 辅助色：青色 (#06b6d4)
- 简洁大方的卡片式布局
- 响应式设计，支持各种屏幕尺寸
