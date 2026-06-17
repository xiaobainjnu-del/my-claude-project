# EasyLedger 前端原型项目

## 项目简介

本项目是个人记账软件 **EasyLedger** 的前端原型页面集合，基于 [PRD 需求文档](../001.产品PRD（产品经理）/个人记账软件PRD.md) 设计，用于展示产品的主要界面和交互流程。

## 目录结构

```
003.前端代码（前端工程师）/
├── index.html              # 入口页面：登录 / 注册
├── pages/                  # 业务页面
│   ├── dashboard.html      # 首页看板
│   ├── transactions.html   # 交易明细
│   ├── add-record.html     # 快捷记账
│   ├── statistics.html     # 统计分析
│   └── settings.html       # 设置中心
├── assets/                 # 静态资源
│   ├── css/                # 公共样式（预留）
│   ├── js/                 # 公共脚本（预留）
│   └── images/             # 图片资源（预留）
├── docs/
│   └── DESIGN.md           # 设计规范与品牌说明
└── README.md               # 本文件
```

## 页面跳转关系

```
index.html (登录/注册)
    │
    ▼
dashboard.html (首页)
    │
    ├── transactions.html (交易明细)
    ├── add-record.html (快捷记账)
    ├── statistics.html (统计分析)
    └── settings.html (设置中心)
```

## 使用方式

1. 进入项目目录：
   ```bash
   cd "003.前端代码（前端工程师）"
   ```

2. 启动本地服务器：
   ```bash
   python -m http.server 8080
   ```

3. 浏览器访问：
   ```text
   http://localhost:8080
   ```

4. 在登录页点击"登录"或"注册"按钮，即可进入首页看板。

## 设计规范

- **主色调**：粉蓝色 `#A2D2FF`
- **强调色**：柔粉色 `#FFC8DD`
- **字体**：Plus Jakarta Sans（Google Fonts）
- **图标**：Material Symbols Outlined
- **UI 框架**：Tailwind CSS（CDN）

详细设计规范请参考 [docs/DESIGN.md](docs/DESIGN.md)。

## 注意事项

- 当前为静态原型页面，数据为示例数据，未接入真实后端。
- 各页面已实现相互跳转，导航链接已统一为相对路径。
- 如需接入真实数据和认证逻辑，可参考 [website](../website/) 目录下的完整实现。

## 后续优化方向

1. 提取公共的侧边栏、顶部栏、底部导航为可复用组件。
2. 将内联的 Tailwind 配置提取为公共的 `assets/css/main.css`。
3. 引入前端路由或框架（如 Vue / React）进行组件化管理。
4. 接入真实 API 实现数据动态渲染。
