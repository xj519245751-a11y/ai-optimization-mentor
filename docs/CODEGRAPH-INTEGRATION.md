# CodeGraph 集成指南

## 架构

```
开发者 / AI 编程代理
        |
        | MCP: codegraph_explore / CLI 查询
        v
CodeGraph 本地服务
        |
        v
项目目录中的 .codegraph/ SQLite 索引
        |
        +-- 符号与定义
        +-- 调用关系 / callers / callees
        +-- imports / dependencies
        +-- 影响范围查询
```

CodeGraph 是本地优先的代码智能工具：解析代码结构，将符号、关系和文件索引保存到项目本地 SQLite 数据库，并通过 CLI、MCP 和 TypeScript API 提供查询。索引由 AST/静态分析生成，不是让 LLM 重新总结整个仓库。

上游项目与文档：
- GitHub：<https://github.com/colbymchenry/codegraph>
- 首次建图：<https://github.com/colbymchenry/codegraph/blob/main/site/src/content/docs/getting-started/your-first-graph.md>

## 在本机安装（Codex CLI）

在实际运行 Codex CLI 的电脑或开发容器中执行：

```bash
npm install -g @colbymchenry/codegraph@latest
codegraph install --target=codex --yes
```

随后重启 Codex CLI。安装器负责写入本机 MCP 配置；GitHub Actions 或本 GitHub 仓库不能替你修改个人电脑的 Codex 配置。

如果使用其他受支持的代理，请查看上游安装说明并选择对应 target，不要把 Codex 的配置假定为适用于所有代理。

## 初始化一个真实项目

CodeGraph 索引的是你指定的代码项目，而不是自动索引 GitHub 账户下的所有仓库：

```bash
cd /path/to/your/code-project
codegraph init
codegraph status
```

索引完成后，可使用：

```bash
codegraph explore "从 API 入口到数据库写入的调用链是什么？"
codegraph query UserService
codegraph callers handleRequest
codegraph callees handleRequest
codegraph impact AuthMiddleware
```

文件修改后 watcher 会自动同步；必要时执行 `codegraph sync`。升级后如需完整重建，按上游说明执行 `codegraph index`。

## Token 优化的正确用法

1. 对架构、调用链、依赖和影响范围问题，先调用图谱。
2. 只读取图谱指出且回答所需的源文件片段。
3. 图谱无法回答时明确回退到 grep/read，不要猜测。
4. 避免将超大图谱结果无差别注入每一轮上下文；查询应尽量具体。
5. 评估时同时观察 Token 吞吐量和会话结束时残留上下文。上游文档提醒：更少的总处理 Token 不必然意味着更小的残留上下文占用。

## 隐私设置

若不希望 CodeGraph 发送匿名使用统计，可执行：

```bash
codegraph telemetry off
```

CI 环境可设置 `DO_NOT_TRACK=1`。CodeGraph 索引和源代码应留在本地；不要提交 `.codegraph/`。

## 故障排查

- `CodeGraph not initialized`：在目标项目目录运行 `codegraph init`。
- 图谱缺少刚修改的符号：等待 watcher 同步，或运行 `codegraph sync`。
- 代理找不到 MCP 工具：确认安装器为该代理写入配置，并重启代理。
- 索引来自旧版本：运行 `codegraph status` 检查，再按上游说明升级并重建索引。
- 先确认当前工作目录是实际项目目录，而不是系统根目录或无关目录。
