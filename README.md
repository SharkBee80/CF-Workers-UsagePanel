# CF-Workers-UsagePanel

<div align="center">

📊 **Cloudflare Workers/Pages 请求数统计面板**

一个优雅、现代的 Cloudflare Workers/Pages 请求量监控仪表板

[![License](https://img.shields.io/badge/License-GPLv3-blue.svg)](LICENSE)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-orange.svg)](https://workers.cloudflare.com/)
[![Made with Love](https://img.shields.io/badge/Made%20with-❤-red.svg)](https://github.com/sharkbee80)

</div>

---

## 📖 项目简介

**CF-Workers-UsagePanel** 是一个基于 Cloudflare Workers 构建的请求量统计监控面板, 帮助您实时追踪和管理多个 Cloudflare 账户的 Workers 和 Pages 请求使用情况。

### 为什么需要这个面板?

* ✅ **多账号管理** - 在一个面板中管理所有 Cloudflare 账号的请求量
* ✅ **实时监控** - 自动定时更新请求数据, 掌握最新使用情况
* ✅ **精美界面** - 采用现代化设计, 支持亮色/暗色主题切换
* ✅ **移动优化** - 完美适配移动端, 随时随地查看数据
* ✅ **零成本部署** - 完全免费, 部署在 Cloudflare Workers 上

---
<!-- 

## 🎯 快速体验

### Demo 站点

👉 **[点击预览演示](https://usagepanel.pages.dev)**

| 项目 | 内容 |
|------|------|
| 🌐 站点地址 | https://UsagePanel.pages.dev |
| 👤 账号 | `admin` |
| 🔐 密码 | `admin` |

> 💡 Demo 站点已预配置多个示例账号, 你可以直接登录体验完整功能

---
 -->

## ✨ 功能特性

### 🎯 核心功能

* **实时数据展示**
  + Workers 请求数统计
  + Pages 请求数统计
  + 总请求数及使用百分比
  + 可视化进度条展示

* **多账号管理**
  + 支持添加无限个 Cloudflare 账号
  + 每个账号独立显示使用情况

* **自动更新机制**
  + 过期自动更新
  + 数据持久化存储在 KV

### 🎨 界面特性

* **现代化设计**
  + 玻璃态(Glassmorphism)设计风格  
  + 流畅的动画过渡效果
  + 渐变色彩搭配

* **主题切换**
  + 支持亮色/暗色主题
  + 自动检测系统偏好
  + 主题偏好本地持久化

* **响应式布局**
  + 完美适配桌面端
  + 优化移动端显示
  + 自适应各种屏幕尺寸

---

## 🚀 快速部署

### 方法一: 通过 Cloudflare Dashboard 部署

#### 1. 创建 Workers

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. 进入 **Workers & Pages**
3. 点击 **创建应用程序** → **创建 Worker**
4. 为你的 Worker 命名(例如:`usage-panel`)
5. 点击 **部署**

#### 2. 配置代码

1. 点击 **快速编辑** 或 **编辑代码**
2. 将 `_worker.js`和 `index.html` 的全部内容复制粘贴到编辑器中
3. 点击 **保存并部署**

#### 3. 设置环境变量 (⚠️ 必须步骤)

在 **设置** → **变量** → **环境变量** 中添加:

| 变量名 | 是否必须 | 类型|说明 | 示例值 |
|--------|---------|----|------|--------|
| `KEY` | ✅ **必须** | `all` |配置信息 | `见下方` |

```json
[
	{
		"name": "Main",
		"email": null,
		"key": null,
		"id": null,
		"token": null,
	},
  // ...
]
```

|键名|值|说明|
|--|--|--|
|name| `main` |名字|
|email| `XXX@google.com` |账号邮箱|
|key| `null` |Global API Key|
|id| `a-z\|0-9` *32|Workers ID|
|token| `a-z\|A-Z\|0-9` *40 |API token|

**添加步骤:**
1. 点击 **添加变量**
2. **变量名称** 填写 `KEY`
3. **值** 填写你的账号信息
4. 点击 **保存并部署**

---

## 🛣️ API 路由说明

| 路径 | 方法 | 说明 | 认证要求 |
|------|------|------|---------|
| `/` | GET | 主页, 显示总请求数据 | 无 |
| `/api?q=all` | GET | 获取全部 | 无 |
| `/api?q=1` | GET | 获取对应编号 | 无 |

---

## 🎨 界面主题

### 暗色主题 (默认)

* 深色背景配合柔和渐变
* 适合夜间查看, 保护眼睛
* 紫色、靛蓝色调为主

### 亮色主题

* 清新明亮的界面
* 适合白天使用
* 自动调整对比度, 确保可读性

### 切换主题

* 点击右下角的 **🌙/☀️** 图标
* 主题偏好自动保存在本地
* 首次访问自动检测系统偏好

---

## 📱 移动端适配

* ✅ 完美响应式设计
* ✅ 优化触摸操作
* ✅ 自适应字体大小
* ✅ 紧凑的卡片布局
* ✅ 底部导航按钮优化
* ✅ 支持横竖屏切换

---

## 🛠️ 技术栈

* **运行环境**: Cloudflare Workers
* **存储**: Cloudflare KV
* **前端**: 原生 HTML + CSS + JavaScript
* **字体**: Google Fonts (Outfit)
* **图标**: SVG
* **API**: Cloudflare GraphQL API

---

## ❓ 常见问题

### 1. 添加账号后无数据?

**原因:**
* API Token 或 Global API Key 权限不足
* Account ID 错误
* Cloudflare API 访问失败

**解决:**
1. 检查 API Token 是否有 Analytics:Read 权限
2. 确认 Account ID 正确

### 2. 请求数不准确?

**说明:**
* 数据来源于 Cloudflare GraphQL API
* 统计的是当天 UTC 0:00 到当前时间的请求数
* 可能有轻微延迟(通常 5-10 分钟)

---

## 📄 开源协议

本项目基于 [GNU General Public License v3 (GPLv3)](LICENSE) 开源。

---

## 🙏 致谢

* 感谢 [Cloudflare](https://www.cloudflare.com/) 提供的强大平台
* 感谢所有为这个项目提供建议和反馈的用户
* 界面设计灵感来源于现代化的 Web 设计趋势

---

<div align="center">

**[⬆ 回到顶部](#)**

Made with ❤️ by [Sharkbee80](https://github.com/Sharkbee80)

</div>
