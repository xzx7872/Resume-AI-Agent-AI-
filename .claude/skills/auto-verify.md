---
name: auto-verify
description: 改完代码后自动识别变更文件，跑对应的测试来验证改动生效
---

# Auto Verify

改动代码后，自动检测哪些文件变了，然后跑对应的测试。

## 触发方式

```
/auto-verify
```

或在对话中说："验证一下"、"auto verify"、"跑测试验证"

## 执行逻辑

1. **检测变更** — `git diff --name-only` 获取所有变更文件
2. **匹配测试** — 按以下规则定位测试：
   - `src/*.py` → 找 `tests/test_<name>.py` 或 `tests/**/test_*.py`
   - `src/**/*.ts` → 找 `src/**/*.test.ts` 或 `src/**/*.spec.ts`
   - 如果只有测试文件变了 → 跑那些测试文件
   - 如果什么都没匹配到 → 跑全量测试
3. **执行测试**：
   - Python: `pytest <matched_tests> -v --tb=short`（如果有 poetry 用 `poetry run pytest`）
   - TypeScript: `pnpm test -- --run`（vitest），或用 `npm test`
4. **报告结果** — 汇总通过/失败的测试数量和具体失败信息

## 注意事项

- 优先使用项目已有的测试命令（从 CLAUDE.md 或 Makefile 中获取）
- 如果项目还没有测试，直接告知用户并跳过，不要编造测试命令
- 测试超时设为 120 秒
