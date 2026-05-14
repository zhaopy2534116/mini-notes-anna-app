# Mini Notes Anna App 技术选型

整理时间：2026-05-14（北京时间）

## 选型结论

本项目采用“静态前端 bundle + 本地 Executa tool”的最小闭环方案。

- 前端：React + TypeScript + Vite。
- 样式：普通 CSS，不引入 UI 组件库。
- 笔记存储：浏览器端 `localStorage`。
- Tool：Python 本地可执行进程。
- Tool 协议：`JSON-RPC` over `stdin/stdout`。
- Summary：规则生成，不接入真实 LLM。
- 测试：Python assert 风格测试函数 + 前端构建检查 + 手动 Anna harness 验收。
- 构建和脚本：前端使用 npm scripts，tool 使用 Python 标准库。

## 基本假设

- Anna local harness 可以加载 Vite 构建出的静态 UI bundle。
- 前端可以通过 `AnnaAppRuntime.connect()` 获取 Anna runtime，并通过 runtime 暴露的 `anna.tools.invoke` 调用本地 tool。
- `manifest.json` 的精确字段需要在实现阶段对照 Anna Developer Docs 和示例仓库校验。
- 当前任务不要求独立部署，也不要求脱离 Anna harness 后完整运行 summarize 流程。

如果后续文档显示 Anna 对 bundle 目录、executa 声明或 command 字段有固定格式，以 Anna 官方格式为准调整 manifest 和目录结构。

## 前端选型

### 选择 React + TypeScript + Vite

原因：

- Vite 能快速生成静态 bundle，适合本地 harness 加载。
- React 足够轻量，能快速实现输入、列表、按钮和状态展示。
- TypeScript 能约束 note、summary、tool 参数和返回值，减少协议字段写错。
- 项目规模很小，不需要 Next.js、路由框架或状态管理库。

### 不选择的方案

- 不选 Next.js：需要服务端框架能力，但本项目只需要静态 UI。
- 不选 Vue/Svelte：也能完成，但 React + Vite 的通用性和面试可读性更高。
- 不选 UI 组件库：会增加依赖和样式复杂度，验收不需要。
- 不选 Tailwind：当前 UI 很小，普通 CSS 更直接。

## 前端状态与存储

### 选择 `localStorage`

笔记由前端保存到 `localStorage`，页面刷新后仍可保留。

当前数据结构：

```ts
type Note = {
  id: string;
  title?: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};
```

说明：

- 笔记列表顺序由 `notes` 数组顺序体现，新建笔记插入到列表顶部。
- `title` 用于保存用户编辑的标题；没有标题时从笔记首行派生显示标题。
- `createdAt` 和 `updatedAt` 按北京时间生成和展示。
- 不使用数据库，避免超出任务范围。

## Anna Runtime 调用方式

前端实现一个很薄的 Anna client 封装：

```text
UI action -> AnnaAppRuntime.connect() -> anna.tools.invoke(...) -> Executa tool
```

原则：

- summarize 只能通过 `anna.tools.invoke` 触发。
- 不创建自有 HTTP API。
- 不在前端直接调用本地进程。
- 允许在测试中注入 mock runtime，但正式 UI 路径必须走 Anna runtime。

## Tool 选型

### 选择 Python 本地进程

原因：

- Python 标准库足够实现 `stdin/stdout` 和 `JSON-RPC` 分发，不需要额外依赖。
- tool 与前端语言解耦，更能体现 Anna App 前端和本地 tool 的边界。
- 不需要额外运行 Web server。
- 容易在 README 中给出手动 JSON-RPC 测试命令。
- 后续如果 summary 规则变复杂，Python 处理文本也比较直接。

### Tool 实现方式

使用 Python 文件作为可执行入口：

```text
executas/notes_summarizer/main.py
```

内部保持四个小模块：

- `main.py`：stdio 读写入口。
- `rpc.py`：JSON-RPC 分发、`describe` 和 `invoke` 响应。
- `schema.py`：校验和清洗 invoke 参数。
- `summarizer.py`：规则化 summary 生成。

不引入 JSON-RPC 框架。当前只需要两个方法，手写分发更简单。

Python 版本要求为 `>=3.10`，生产运行只依赖标准库：

- `json`
- `sys`
- `pathlib`
- `typing`

## Summary 规则选型

选择规则生成 summary：

- 没有笔记：返回空状态提示。
- 有笔记：返回笔记数量；如果命中关键词，则返回主要分类。
- 可以根据简单关键词归类，例如 bug、客户、设计、workshop、登录、需求等。

不接入 LLM，因为题目明确不要求真实 LLM，也不允许依赖外部 API。

## Manifest 与目录结构

当前目录结构：

```text
mini-notes-anna-app/
  manifest.json
  package.json
  README.md
  docs/
    PROJECT_REQUIREMENTS.md
    TECHNICAL_SELECTION.md
    pdf/
      面试题目 - ai agent.pdf
  src/
    App.tsx
    main.tsx
    anna.ts
    storage.ts
    types.ts
    styles.css
    components/
      AppShell.tsx
      EmptyState.tsx
      NoteEditor.tsx
      NoteList.tsx
      NoteListItem.tsx
      Sidebar.tsx
      SummaryPanel.tsx
  executas/
    notes_summarizer/
      main.py
      rpc.py
      schema.py
      summarizer.py
      tests/
        test_rpc.py
        test_summarizer.py
```

说明：

- `src/` 只放前端代码。
- `executas/` 只放本地 tool。
- `executas/notes_summarizer/tests/` 放 tool 的最小测试。
- `manifest.json` 放根目录，便于 `anna-app validate --strict` 发现。

## 测试策略

### 自动测试

最小自动测试覆盖：

- summary 规则：空笔记、单条笔记、多条笔记。
- tool `describe` 返回基础描述。
- tool `invoke` 能处理 summarize 参数。

当前测试文件采用 pytest 可识别的函数命名和裸 `assert` 写法；这些测试不属于生产运行依赖。

前端只做最小构建检查：

- `npm run build`

在 Windows PowerShell 执行策略拦截 `npm.ps1` 时，可使用：

```powershell
npm.cmd run build
```

### 手动验收

最终必须手动验证：

1. `anna-app validate --strict` 通过。
2. `anna-app dev` 可以启动。
3. 页面可以新增 note 并展示列表。
4. 点击 `Summarize` 后页面出现 summary。
5. RPC log 中能看到 `tools.invoke`。
6. 手动向 tool 发送 `describe` 和 `invoke` JSON-RPC 请求可得到响应。

## 依赖控制

预期依赖：

- 前端运行依赖：`react`、`react-dom`。
- 前端开发/构建依赖：`typescript`、`vite`、`@vitejs/plugin-react`、`@types/react`、`@types/react-dom`。
- Tool 运行依赖：Python 标准库。

不引入：

- 后端 Web 框架。
- 数据库客户端。
- LLM SDK。
- UI 组件库。
- 复杂状态管理库。
- Python 第三方包。

## 风险与应对

### Anna manifest 字段不确定

风险：PDF 只描述目标，没有给出 manifest 精确 schema。

应对：

- 实现前阅读 Anna Developer Docs 和示例仓库。
- 保持目录结构贴近 Anna App 的 bundle / manifest / executas 模型。
- 用 `anna-app validate --strict` 驱动修正。

### `anna.tools.invoke` 参数格式不确定

风险：runtime 调用的 tool id、方法名或参数字段可能有固定格式。

应对：

- 把 Anna 调用集中在 `src/anna.ts`。
- 如果格式需要调整，只改一个文件。
- tool 的业务输入保持简单：`{ notes: string[] }`，前端只传当前笔记内容。

### Tool JSON-RPC framing 不确定

风险：Executa 对 stdio 消息边界可能有具体要求。

应对：

- 先参考示例仓库。
- 优先实现示例一致的 framing。
- 保持 JSON-RPC handler 与 stdio 读写解耦，方便调整。

## 最终决策

采用 React + TypeScript + Vite 构建 UI，Python 实现本地 Executa tool，前端用 `localStorage` 保存笔记，并在点击 `Summarize` 时通过 Anna runtime 的 `anna.tools.invoke` 把当前笔记传给 tool 生成规则 summary。

这个方案能覆盖题目所有必须项，同时避免云服务、数据库、真实 LLM 和自建业务 API。
