# Mini Notes Anna App 需求说明

整理时间：2026-05-14（北京时间）

## 目标

实现一个本地运行的最小 Anna 风格应用：Mini Notes App（最小笔记应用）。

项目重点不是功能数量，而是证明以下能力：

- 能理解 Anna App 的本地开发模型。
- 能让前端通过 Anna local harness 调用本地 Executa tool。
- 能实现一个前端、一个本地 tool、一个 manifest，并形成最小可运行闭环。
- 能通过项目验收命令和手动交互验证。

## 范围

### 必须实现

- 一个本地可运行的前端 UI。
- 用户可以输入一段简短笔记并保存。
- 页面可以展示已保存的笔记列表。
- 笔记列表至少展示：
  - 笔记内容
  - 添加顺序
- 页面提供 `Summarize` 按钮。
- 点击 `Summarize` 后，前端必须通过 Anna local harness 的 `anna.tools.invoke` 调用本地 Executa tool。
- 页面展示 tool 返回的 summary。
- 一个本地 Executa 风格 tool。
- tool 通过 `stdin/stdout` 使用 `JSON-RPC` 通信。
- tool 至少支持：
  - `describe`：返回 tool 描述信息。
  - `invoke`：处理 summarize 请求。
- 一个最小可用的 `manifest.json`。
- 一份最终交付用 `README.md`。

### 可选实现

- 笔记时间戳。
- 删除按钮。

如果实现时间或复杂度受限，优先保证必须项，不做可选项。

## 明确不做

- 不做云端部署。
- 不接入真实 Anna 平台账号。
- 不接入外部 API。
- 不接入真实 LLM。
- 不使用数据库存储。
- 不做复杂 UI 美化。
- 不绕过 Anna runtime 自建业务 API 来完成 summarize。

## Summary 规则

`Summarize` 不要求调用真实 LLM，可以使用规则生成结果。

可接受的规则包括：

- 按笔记数量总结。
- 拼接或概括当前笔记内容。
- 简单关键词归类。

示例：

```text
当前共有 3 条待处理事项，主要集中在开发、协作和内容准备。
```

## 技术要求

### 前端

- 本地运行即可，技术栈不限。
- 至少支持：
  - 输入 note
  - 保存 note
  - 展示 note list
  - 触发 summarize
  - 展示 summary
- 前端调用 summarize 时，必须走 Anna local harness 提供的 `anna.tools.invoke`。

### Tool / Backend

- 实现一个本地可执行进程。
- 使用 `stdin/stdout` 通信。
- 使用 `JSON-RPC` 协议。
- 提供 `describe` 和 `invoke` 能力。
- `invoke` 处理 summarize 请求，并返回当前所有笔记的简短 summary。

### Manifest

- 提供最小 `manifest.json`。
- 体现 Anna App 的结构关系。
- 描述 UI bundle 和本地 executa/tool 的关联。

## 验收标准

项目完成后需要满足：

1. `anna-app validate --strict` 通过。
2. `anna-app dev` 可以启动本地 harness。
3. 页面可以输入 note、保存 note，并展示 note list。
4. 点击 `Summarize` 后，RPC log 中能看到 `tools.invoke`。
5. Executa 的 `describe` 和 `invoke` 可用。
6. 仓库包含：
   - 完整源码
   - 前端 UI
   - 本地 tool 实现
   - `manifest.json`
   - `README.md`

## README 需要包含

- 如何安装依赖。
- 如何启动本地开发环境。
- 如何手动测试 Executa `JSON-RPC`。
- 解释 UI bundle、manifest、executas/tool 之间的关系。

## 实施原则

- 先完成最小闭环，再考虑可选功能。
- 不做没有验收价值的抽象和扩展。
- 修改范围保持小，文件结构清晰。
- 新增代码注释使用中文。
- 如果修改已有带注释代码，修改后的相关注释也保持中文。
- 涉及时间记录时，统一按北京时间处理。
