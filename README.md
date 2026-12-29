# 人工智能优化导师 | AI Optimization Mentor

> 面向 AI 编程工作流的代码知识图谱与 Token 效率实验室。

本仓库以 [CodeGraph](https://github.com/colbymchenry/codegraph) 为代码结构索引引擎，目标是让支持 MCP 的编程代理先查询符号、调用关系和依赖，再决定是否读取源文件；同时用可复现的 A/B 测试衡量实际效果。

**当前阶段：基础设施与实验框架已建立；尚未在真实本地项目/模型会话中完成安装和 A/B 测量。不要把预期收益当作实测结果。**

## 项目目标

1. **代码知识图谱**：建立符号、文件、调用、导入和依赖关系索引。
2. **智能检索**：对“谁调用了它 / 调用链是什么 / 修改会影响哪里”等问题优先使用图谱。
3. **Token 成本治理**：记录输入/输出 Token、工具调用、耗时和费用。
4. **实证优化**：在相同代码、问题、模型和运行条件下，对比启用与禁用 CodeGraph 的结果。
5. **隐私优先**：CodeGraph 索引默认保存在项目本地 `.codegraph/`；不要把密钥、私有代码或本地索引提交到公开仓库。

## 快速开始

### 1. 安装 CodeGraph CLI

需要在你实际运行 Codex CLI 的电脑/开发环境中执行：

```bash
npm install -g @colbymchenry/codegraph@latest
```

### 2. 将 CodeGraph 接入 Codex CLI

```bash
codegraph install --target=codex --yes
```

安装器会配置本机的代理 MCP 设置；这一步不会由 GitHub 仓库本身远程完成。完成后重启 Codex CLI。

### 3. 在要分析的代码项目中建立索引

```bash
cd /path/to/your/project
codegraph init
codegraph status
```

`codegraph status` 应显示索引状态、文件/节点/边数量。文件变更会由 CodeGraph watcher 自动同步；需要时可运行 `codegraph sync` 或 `codegraph index`。

### 4. 先查询图谱，再按需读文件

```bash
codegraph explore "这个项目的认证流程是怎样的？"
codegraph callers handleRequest
codegraph callees handleRequest
codegraph impact AuthMiddleware
```

对支持 CodeGraph MCP 的代理，优先使用 `codegraph_explore` 等图谱工具处理结构性问题；若结果不完整，再读取必要文件，不要盲目重复扫描整个仓库。

## Token 效率验证

请按 [A/B 测试协议](docs/TOKEN-BENCHMARK.md) 对同一任务分别运行：

- **control**：不启用 CodeGraph；
- **treatment**：启用 CodeGraph MCP。

记录每次运行的输入 Token、输出 Token、工具调用数、耗时和费用。用相同模型、问题、代码提交和权限设置，至少重复 3 次。运行数据可交给：

```bash
node scripts/compare-benchmark.mjs benchmark.json
```

脚本报告两组中位数及变化百分比。Token 减少率、费用减少率和工具调用减少率是不同指标；不要把它们混为一谈。

## 仓库结构

- `AGENTS.md`：给 AI 编程代理的项目工作约定。
- `docs/CODEGRAPH-INTEGRATION.md`：安装、索引、MCP 和故障排查。
- `docs/TOKEN-BENCHMARK.md`：可复现的 A/B 测试方法与数据格式。
- `scripts/compare-benchmark.mjs`：离线比较实验数据。
- `.github/workflows/codegraph-index.yml`：在 GitHub Actions 中验证仓库可被 CodeGraph 索引。

## 隐私与遥测

CodeGraph 的遥测可通过以下方式关闭：

```bash
codegraph telemetry off
```

CI 中设置 `DO_NOT_TRACK=1`。公开仓库不得包含访问令牌、API Key、私有源代码、真实用户数据或本地 `.codegraph/` 数据库。

## 上游项目与许可

CodeGraph 上游：<https://github.com/colbymchenry/codegraph>（MIT License）。本仓库通过官方 CLI/MCP 集成，不复制或重新发布其源代码。请查看上游文档以确认最新命令、兼容性与发布说明。

---

**项目状态**：初始化完成；等待在实际开发机安装 CodeGraph，并选择一个真实代码仓库建立首个图谱和基线实验。

## V2 准确性审核
重要任务分派和项目变更先遵循 [准确性审核协议](docs/ACCURACY-GATE-V2.md)。结构化回归测试：`node scripts/test-accuracy-gate.mjs`。该检查不等同于自然语言准确率实测，也不自动更新聊天插件。
