# 📄 Resume AI Agent

**企业级简历编辑与 AI 优化平台** — 基于 Claude API + OpenAI 双模型架构，提供智能简历内容优化、ATS 评分分析、岗位匹配等 AI 能力。

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?logo=python)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.1-646CFF?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.3-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green)](./LICENSE)

---

## ✨ 功能特性

| 功能 | 说明 |
|------|------|
| 🤖 **AI 内容优化** | 自动优化简历各模块（工作经历、项目经验、技能等），量化成就、强化动词、注入行业关键词 |
| 📊 **ATS 评分分析** | 6 维度量化评估（关键词、格式、完整性、量化度、语言、篇幅），生成雷达图 + 改进建议 |
| 🎯 **岗位匹配** | 深度比对简历与 JD，输出技能/经验/教育/项目/软技能 5 维匹配度 + 差距分析 + 提升计划 |
| 💬 **AI 对话助手** | 流式 SSE 响应，实时逐字输出，支持多轮对话和多模型切换 |
| 📝 **Diff 审阅机制** | 差异对比视图，AI 建议不会静默覆盖，用户逐条审阅后接受/拒绝 |
| 🌐 **双模型架构** | Claude (Sonnet/Opus/Haiku) + OpenAI (GPT-4o)，按任务复杂度自动路由 |

---

## 🏗️ 架构设计

```
用户输入 → AgentOrchestrator（意图路由）
              ├─ Content Optimizer  → Claude Sonnet（内容优化）
              ├─ ATS Analyzer       → Claude Opus（深度分析）
              └─ Job Matcher        → Claude Opus（精准匹配）
              ↓
         ModelRouter（TaskTier → 最佳模型）
              ├─ ClaudeProvider（Anthropic SDK）
              └─ OpenAIProvider（OpenAI SDK）
              ↓
         SSE 流式响应 → AIChatPanel（实时输出）
```

### 模型分级策略

| 层级 | 模型 | 适用场景 |
|------|------|----------|
| `FAST` | Claude Haiku 4.5 | 简单纠错、快速建议 |
| `BALANCED` | Claude Sonnet 5 | 内容优化、标准分析 |
| `PREMIUM` | Claude Opus 4.8 | ATS 深度分析、岗位精准匹配 |

---

## 🚀 快速开始

### 前置要求

- **Python** ≥ 3.11
- **Node.js** ≥ 18
- **AI API Key**：Anthropic 和/或 OpenAI（至少一个）

### 1. 配置 AI Key

```bash
cp backend/.env.example backend/.env
# 编辑 backend/.env，至少填入 ANTHROPIC_API_KEY 或 OPENAI_API_KEY
```

### 2. 安装依赖

```bash
# 后端
cd backend
pip install -r requirements.txt

# 前端
cd frontend
npm install
```

### 3. 启动服务

```bash
# 后端（端口 8000）
cd backend
uvicorn app.main:app --reload --port 8000

# 前端（端口 5173）
cd frontend
npx vite
```

### 4. 访问

- 前端：http://localhost:5173
- API 文档：http://localhost:8000/api/docs
- 健康检查：http://localhost:8000/api/health

---

## 📂 项目结构

```
Resume-AI-Agent/
├── frontend/src/
│   ├── components/
│   │   ├── ai/              # AIChatPanel, DiffViewer, ModelSelector
│   │   ├── layout/          # AppLayout（侧边导航布局）
│   │   ├── resume/          # ResumeEditor, SectionPanel
│   │   └── ui/              # Toast, ErrorBoundary, Skeleton, EmptyState
│   ├── hooks/               # useResume, useAI, useSSE
│   ├── pages/               # Dashboard, Editor, ATSAnalysis, JobMatch
│   ├── services/            # api.ts, resumeService.ts, aiService.ts
│   ├── stores/              # resumeStore.ts, aiStore.ts, toastStore.ts (Zustand)
│   └── types/               # resume.ts, ai.ts
│
├── backend/app/
│   ├── main.py              # FastAPI 入口 + 路由注册 + 全局错误处理
│   ├── config.py            # Pydantic Settings（环境变量配置）
│   ├── api/
│   │   ├── routes/          # resume, ai (SSE), ats, match, export_
│   │   └── error_handlers.py
│   ├── core/
│   │   ├── ai/
│   │   │   ├── agent.py     # AgentOrchestrator（编排器）
│   │   │   ├── router.py    # ModelRouter（模型路由）
│   │   │   ├── json_parser.py
│   │   │   ├── prompts/     # content_optimizer, ats_analyzer, job_matcher
│   │   │   └── providers/   # claude.py, openai.py, base.py
│   │   ├── resume/          # Pydantic schemas
│   │   └── storage/         # database.py（SQLAlchemy async + SQLite）
│   └── models/              # SQLAlchemy ORM: Resume, Analysis
│
├── .claude/                 # Claude Code 项目配置
│   ├── settings.json        # 权限 & hooks
│   └── skills/              # 自定义 skills（pre-commit-check 等）
├── CLAUDE.md                # AI 协作指引
└── README.md
```

---

## 🔑 关键设计决策

| 决策 | 理由 |
|------|------|
| **双模型架构** | 简单任务用 Haiku 降本，深度分析用 Opus 保质；支持 Anthropic + OpenAI 互备 |
| **SSE 流式响应** | 用户可实时看到 AI 输出，体验接近 ChatGPT，避免长时间等待 |
| **DiffViewer 确认机制** | Human-in-the-Loop — AI 修改不直接覆盖原文，用户逐条审阅接受 |
| **自研轻量 Agent** | 当前场景是线性"触发→优化→返回"，无需引入 LangGraph 等重框架 |
| **SQLite 起步** | 零配置启动，改 `DATABASE_URL` 即可切换 PostgreSQL |
| **页面四态设计** | Loading（骨架屏）→ Empty（引导提示）→ Error（重试）→ Data（实际内容） |
| **AI 未配置时优雅降级** | `/api/health` 返回 `ai_ready: false`，前端展示友好引导而非报错 |
| **Editor 不自动保存** | 避免静默覆盖，用户点击「保存」才持久化 |

---

## 🛠️ 技术栈

### 前端
- **React 19** + **TypeScript 6** — UI 框架
- **Vite 8** — 构建工具
- **Tailwind CSS 4** — 原子化 CSS
- **Zustand 5** — 轻量状态管理
- **Recharts** — ATS 雷达图可视化
- **Lucide React** — 图标库
- **React Router 7** — 客户端路由

### 后端
- **Python 3.11+** + **FastAPI** — 异步 Web 框架
- **SQLAlchemy 2.0** (async) + **SQLite** — ORM + 数据库
- **Pydantic v2** — 数据校验 & 配置管理
- **Anthropic SDK** + **OpenAI SDK** — AI 双 Provider

### AI Agent
- **Claude API**：Haiku 4.5 / Sonnet 5 / Opus 4.8
- **OpenAI API**：GPT-4o
- **SSE (Server-Sent Events)** — 流式响应协议
- **Prompt Engineering** — CoT（思维链）、结构化 JSON 输出、防幻觉约束

---

## 📖 API 概览

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/health` | GET | 健康检查（含 `ai_ready` 状态） |
| `/api/resume` | GET/POST | 简历 CRUD |
| `/api/resume/{id}/section/{type}` | PUT | 更新简历区块 |
| `/api/ai/optimize` | POST/SSE | AI 内容优化（流式） |
| `/api/ai/ats` | POST/SSE | ATS 评分分析（流式） |
| `/api/ai/match` | POST/SSE | 岗位匹配分析（流式） |
| `/api/ai/chat` | POST/SSE | AI 对话（流式，多轮） |
| `/api/export/{id}` | GET | 导出简历（PDF/DOCX） |


---

## 🤝 贡献

欢迎提 Issue 和 PR。在提交前请运行：

```bash
# 后端
cd backend && ruff check .
# 前端
cd frontend && npx tsc --noEmit && npx oxlint
```

---

## 📄 License

MIT — 详见 [LICENSE](./LICENSE)
