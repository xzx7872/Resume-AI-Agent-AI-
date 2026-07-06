---
name: pre-commit-check
description: 提交前全流程检查：lint → test → code-review → security-review，一步到位
---

# Pre-Commit Check

提交前的一键全量检查流程，跑完所有质量关卡再让你决定是否提交。

## 触发方式

```
/pre-commit-check
```

或在对话中说："提交前检查"、"pre-commit check"、"检查一下准备提交"

## 执行流程

按顺序执行以下阶段，任一阶段失败就停下来报告：

### 阶段 1：代码格式化 & Lint

- Python: `ruff check . && ruff format --check .`
- TypeScript: `pnpm biome check .` 或 `pnpm lint`
- 如果 lint 有报错，先自动修复（`ruff check --fix` / `biome check --fix`），修复不了的列出让用户处理

### 阶段 2：运行测试

- 调用 `/auto-verify` 的逻辑，跑受影响的测试
- 如果测试失败，停下来报告，让用户修复后再继续

### 阶段 3：代码审查

- 调用 `/code-review`，检查 diff 中的正确性 bug 和简化机会
- 中等强度（medium），平衡覆盖率和误报
- 如果有 **高置信度 bug**，阻止提交并列出问题

### 阶段 4：安全审查

- 调用 `/security-review`，检查 diff 中的安全漏洞
- 如果有高危漏洞，阻止提交并列出问题

### 阶段 5：终检汇总

输出一个汇总表：

```
✅ Lint       通过
✅ 测试       12 passed
⚠️  Code Review  2 个建议（不阻塞）
✅ 安全审查    通过

→ 可以提交。建议再看看 2 个 review 建议。
```

如果有阻塞项：
```
❌ Lint       通过
❌ 测试       2 failed
⚠️  Code Review  1 个高危 bug
✅ 安全审查    通过

→ 请先修复以上 ❌ 项再提交。
```

## 注意事项

- 每个阶段超时 120 秒
- 不要跳过任何阶段，即使用户说"快点"
- 如果项目还没初始化 git 仓库，先提醒用户 `git init`
