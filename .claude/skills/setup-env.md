---
name: setup-env
description: 一键配好开发环境：Python 虚拟环境 + Node 依赖 + pre-commit hooks
---

# Setup Environment

检测项目中的 Python 和 TypeScript/Node.js 子项目，一键配好所有开发依赖。

## 触发方式

```
/setup-env
```

或在对话中说："配一下环境"、"setup environment"、"初始化开发环境"

## 执行逻辑

### 1. 检测项目结构

扫描项目根目录和子目录，识别：
- Python 项目标记：`pyproject.toml`、`setup.py`、`requirements.txt`、`poetry.lock`
- Node.js 项目标记：`package.json`、`pnpm-lock.yaml`、`yarn.lock`

### 2. 设置 Python 环境

对每个 Python 子项目：
- 如果没有 `.venv/`：`python -m venv .venv`
- 激活虚拟环境后安装依赖：
  - 有 `poetry.lock` → `poetry install`
  - 有 `pyproject.toml`（pip）→ `pip install -e ".[dev]"`
  - 有 `requirements.txt` → `pip install -r requirements.txt`
- 验证：`python -c "import <main_pkg>"` 确认核心包可导入

### 3. 设置 Node.js 环境

对每个 Node.js 子项目：
- 检测包管理器：有 `pnpm-lock.yaml` 用 `pnpm`，有 `yarn.lock` 用 `yarn`，否则用 `npm`
- `pnpm install` / `npm install` / `yarn install`
- 验证：`pnpm typecheck` 或 `pnpm build --dry-run` 确认依赖正常

### 4. 配置 Git Pre-Commit Hook（可选）

如果项目已有 `.git/hooks/` 且用户同意：
- 安装 pre-commit 框架的 hooks：`pre-commit install`
- 或创建一个简单的 pre-commit hook 脚本，提交前自动跑 `/pre-commit-check`

### 5. 汇总输出

```
✅ Python 环境就绪  (.venv/, 23 packages)
✅ Node.js 环境就绪  (node_modules/, 156 packages)
✅ Pre-commit hook 已安装

→ 开发环境就绪，可以开始写代码了。
```

## 注意事项

- 不要全局安装包，始终在项目本地安装
- 如果某个子项目已有环境，跳过并说明"已存在，跳过"
- 安装超时设为 300 秒
