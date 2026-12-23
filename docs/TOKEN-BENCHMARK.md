# Token 节省 A/B 测试协议

## 目标

测量 CodeGraph 是否降低完成同一代码理解任务所需的 Token、工具调用、时间和费用。不能仅引用上游基准代替本项目实测。

## 实验设计

- **Control（control）**：相同 AI 代理与工具，但禁用 CodeGraph MCP。
- **Treatment（codegraph）**：启用 CodeGraph MCP，并在同一代码提交上完成索引。
- 固定：代码提交 SHA、模型与版本、任务提示、代理权限、工具集、环境、网络条件。
- 每组至少 3 次，建议 5 次；两组交替运行，避免时间顺序偏差。
- 任务应要求理解真实的跨文件流程，例如“追踪请求从入口到持久化的调用链”，而不是简单单文件问答。
- 两组都必须产出可核对的正确答案；如果答案质量不同，应单独标注，不能只比较成本。

## 必须记录的指标

| 指标 | 定义 |
|---|---|
| input_tokens | 供应商 usage 中实际输入 Token（含缓存读写时应说明口径） |
| output_tokens | 供应商 usage 中实际输出 Token |
| total_tokens | input_tokens + output_tokens |
| tool_calls | 代理实际发起的工具调用次数 |
| duration_seconds | 从任务开始到最终回答的墙钟秒数 |
| cost_usd | 供应商或代理报告的实际费用（美元） |
| correctness | 人工或测试判定是否正确，并记录依据 |

不要把 CLI 自身输出或代理之外的后台操作混进工具调用数。若只能取得估算 Token，必须标记为 estimate，不能冒充供应商 usage。

## 数据格式

创建本地 `benchmark.json`（不要提交含敏感信息的原始对话或密钥）。每条记录对应一次运行：

```json
{
  "metadata": {
    "date": "2026-12-23",
    "model": "填写实际模型及版本",
    "repository_commit": "填写被测代码仓库 SHA",
    "task": "描述同一项代码理解任务",
    "token_source": "provider_usage"
  },
  "runs": [
    {
      "arm": "control",
      "input_tokens": 12000,
      "output_tokens": 1500,
      "tool_calls": 18,
      "duration_seconds": 95,
      "cost_usd": 0.12,
      "correctness": true
    },
    {
      "arm": "codegraph",
      "input_tokens": 8000,
      "output_tokens": 1400,
      "tool_calls": 5,
      "duration_seconds": 48,
      "cost_usd": 0.08,
      "correctness": true
    }
  ]
}
```

以上数值仅为格式示例，不是本项目的实测结果。请替换为真实记录。

## 运行比较脚本

```bash
node scripts/compare-benchmark.mjs benchmark.json
```

脚本按每组各项指标的中位数比较，并计算：

`reduction_percent = (control_median - codegraph_median) / control_median * 100`

正数表示下降；负数表示该指标上升。Token、费用、工具调用、耗时分别报告。

## 结果解释

- 只有两组都正确完成任务时，效率比较才有意义。
- 报告中位数、样本量和每次运行数据；小样本结果不代表普遍收益。
- 费用可能受模型定价、缓存、推理等级和子代理调用影响。
- CodeGraph 可能减少总处理 Token，但其返回的密集上下文也可能提高会话末尾的残留上下文占用；应把这两项分开看。
- 若数据不完整，报告“未测量”，不要填零或估算成实际值。
