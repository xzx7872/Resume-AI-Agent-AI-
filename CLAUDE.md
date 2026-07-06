# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**Resume AI Agent** — 企业级简历编辑与 AI 优化平台。

- 前端: React 18 + Vite + TypeScript + Tailwind CSS
- 后端: Python 3.11+ + FastAPI + SQLAlchemy async + SQLite
- AI Agent: Claude API (Sonnet/Opus/Haiku) + OpenAI (GPT-4o) 双模型，SSE 流式响应
- 状态管理: Zustand (resumeStore + aiStore + toastStore)
- 图表: Recharts (ATS 雷达图)

## Quick Start

```bash
# 1. 配置 AI Key
cp backend/.env.example backend/.env
# 编辑 backend/.env，填入 ANTHROPIC_API_KEY 和/或 OPENAI_API_KEY

# 2. 安装依赖
cd frontend && npm install
cd ../backend && pip install -r requirements.txt

# 3. 启动服务
cd backend && uvicorn app.main:app --reload --port 8000  # 后端 :8000
cd frontend && npx vite                                    # 前端 :5173

# 4. 浏览器访问
open http://localhost:5173
# API 文档: http://localhost:8000/api/docs
```

## Commands

```bash
# Frontend
cd frontend && npx tsc --noEmit     # TypeScript 类型检查
cd frontend && npx vite build        # 生产构建
cd frontend && npx vite --host       # 开发服务器

# Backend
cd backend && uvicorn app.main:app --reload --port 8000   # 开发服务器
cd backend && python -c "from app.main import app"         # 验证导入
```

## Project Structure

```
frontend/src/
├── components/
│   ├── ai/          AIChatPanel, DiffViewer, ModelSelector
│   ├── layout/      AppLayout (侧边导航)
│   ├── resume/      ResumeEditor, SectionPanel
│   └── ui/          Toast, ErrorBoundary, Skeleton, EmptyState
├── hooks/           useResume, useAI, useSSE
├── pages/           Dashboard, Editor, ATSAnalysis, JobMatch
├── services/        api.ts, resumeService.ts, aiService.ts
├── stores/          resumeStore.ts, aiStore.ts, toastStore.ts
└── types/           resume.ts, ai.ts

backend/app/
├── main.py          FastAPI 入口 + 路由注册 + 全局错误处理
├── config.py        Pydantic Settings (环境变量)
├── api/
│   ├── routes/      resume, ai (SSE), ats, match, export_
│   └── error_handlers.py
├── core/
│   ├── ai/          agent.py (编排器), router.py (模型路由)
│   │   ├── prompts/ content_optimizer, ats_analyzer, job_matcher
│   │   └── providers/ claude.py, openai.py, base.py
│   ├── resume/      Pydantic schemas
│   └── storage/     database.py (SQLAlchemy async + SQLite)
└── models/          SQLAlchemy ORM: Resume, Analysis
```

## Architecture

### AI Agent 三层架构
```
用户输入 → AgentOrchestrator (意图路由)
              ├─ Content Optimizer  (BALANCED → Claude Sonnet)
              ├─ ATS Analyzer       (PREMIUM  → Claude Opus)
              └─ Job Matcher        (PREMIUM  → Claude Opus)
              ↓
         ModelRouter (TaskTier → 最佳模型)
              ├─ ClaudeProvider (anthropic SDK)
              └─ OpenAIProvider (openai SDK)
              ↓
         SSE 流式 → AIChatPanel (实时输出)
```

### 页面四态设计
每个页面覆盖四种状态: **Loading** (骨架屏) → **Empty** (引导提示) → **Error** (重试按钮) → **Data** (实际内容)

### 数据流
```
React Component → Zustand Store → API Service (axios) → FastAPI → SQLAlchemy → SQLite
                                       ↕
                               SSE EventSource → AI Provider (Claude/OpenAI)
```

## Quality Workflow

```bash
/pre-commit-check   # Lint → Test → Code-Review → Security-Review → 一键通过
/auto-verify        # 检测变更 → 跑受影响测试
```

## Key Design Decisions

- **Editor 不自动保存** — 用户点击「保存」按钮才持久化，避免静默覆盖
- **DiffViewer 有确认步骤** — AI 优化结果必须用户审阅后接受，不会直接覆盖原内容
- **AI 未配置时服务优雅降级** — `/api/health` 返回 `ai_ready: false`，前端显示友好提示
- **SQLite 起步** — 可随时通过改 `DATABASE_URL` 切换到 PostgreSQL
