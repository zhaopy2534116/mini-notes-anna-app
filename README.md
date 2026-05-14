# Mini Notes Anna App

## 1. 项目简介

本项目是一个本地运行的 Anna 风格 Mini Notes App 面试项目，目标是完成 Anna App 的最小可运行闭环。

前端 bundle 由 Anna local harness 加载，用户在 React UI 中创建、编辑和查看 notes，点击 `Summarize` 后通过 `AnnaAppRuntime.connect()` 获取 Anna runtime，并使用 `anna.tools.invoke` 调用本地 Python Executa tool。该 tool 通过 `stdin/stdout` 使用 JSON-RPC 2.0 协议处理 `describe` 和 `invoke` 请求，并返回规则化 summary。

当前版本不引入数据库、HTTP 后端或真实 LLM，不使用 FastAPI，也不通过前端自建业务 API 绕过 Anna runtime。项目重点是让 `bundle / manifest / executas` 模型清晰、调用链路正确、结构可维护。

## 2. 功能说明

当前已实现功能：

- 创建笔记。
- 编辑笔记标题和正文。
- 查看笔记列表。
- 删除笔记。
- 使用 `localStorage` 本地保存 notes。
- 使用北京时间生成和展示创建、更新时间。
- 点击 `Summarize` 后通过 Anna runtime 调用本地 `notes-summarizer` Executa tool。
- 展示 summary、loading 和错误状态。
- Python Executa tool 支持 `describe` 和 `invoke`，可通过命令行手动测试。

## 3. 技术选型

- Vite：用于构建前端静态 bundle，当前构建输出目录为 `bundle/`。
- React：实现 Mini Notes UI。
- TypeScript：约束前端数据结构和 Anna runtime 调用结果。
- Python 3.10+：实现本地 Executa tool。
- JSON-RPC 2.0 over `stdin/stdout`：Anna local harness 与本地 tool 的通信协议。
- `localStorage`：保存本地 notes。
- Anna local harness：加载前端 bundle 并启动本地 Executa tool。
- Executa tool：负责规则化总结，不是 HTTP 服务。

本题核心不是实现 HTTP 后端，而是通过 Anna runtime 调用本地 Executa tool。FastAPI 会引入端口管理、HTTP API、服务启动顺序等额外复杂度，也容易绕过 `anna.tools.invoke`。因此当前版本不使用 FastAPI。

## 4. 项目结构

```text
mini-notes-anna-app/
├─ manifest.json
├─ package.json
├─ package-lock.json
├─ vite.config.ts
├─ index.html
├─ README.md
├─ environment.yml
├─ bundle/
│  ├─ index.html
│  └─ assets/
├─ docs/
│  ├─ PROJECT_REQUIREMENTS.md
│  └─ TECHNICAL_SELECTION.md
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx
│  ├─ anna.ts
│  ├─ storage.ts
│  ├─ types.ts
│  ├─ utils.ts
│  ├─ styles.css
│  └─ components/
│     ├─ AppShell.tsx
│     ├─ EmptyState.tsx
│     ├─ NoteEditor.tsx
│     ├─ NoteList.tsx
│     ├─ NoteListItem.tsx
│     ├─ Sidebar.tsx
│     └─ SummaryPanel.tsx
└─ executas/
   ├─ __init__.py
   └─ notes_summarizer/
      ├─ __init__.py
      ├─ main.py
      ├─ rpc.py
      ├─ schema.py
      ├─ summarizer.py
      ├─ pyproject.toml
      ├─ uv.lock
      ├─ README.md
      └─ tests/
         ├─ __init__.py
         ├─ test_rpc.py
         └─ test_summarizer.py
```

关键目录说明：

- `src/`：React 前端代码，负责 UI、notes 状态、本地保存和触发 summary。
- `src/anna.ts`：封装 `AnnaAppRuntime.connect()` 和 `anna.tools.invoke` 调用。
- `executas/`：本地 Executa tool 集合。
- `executas/notes_summarizer/`：Python 规则化总结 tool，通过 JSON-RPC 2.0 over stdio 工作。
- `bundle/`：当前 Vite 构建产物目录，`vite.config.ts` 中显式配置了 `build.outDir = 'bundle'`。
- `docs/`：项目需求和技术选型文档。

## 5. 安装依赖

### 5.1 前端依赖

项目存在 `package-lock.json`，使用 npm 安装依赖：

```bash
npm install
```

### 5.2 Python Executa tool 依赖

当前 Python Executa tool 运行时仅使用 Python 标准库，不需要额外安装运行时依赖。

项目中没有 `requirements.txt`。如果只手动运行 JSON-RPC tool，确保本机有 Python 3.10+ 即可：

另外，根目录存在 `environment.yml`，也可以用 Conda 创建包含 Python、Node.js 和 pytest 的开发环境：

```bash
conda env create -f environment.yml
conda activate mini-notes-anna-app
```

### 5.3 Anna CLI

```bash
npm install -g @anna-ai/cli
```

安装后验证：
```bash
anna-app --help
anna-app --version
```

## 6. 本地运行

### 6.1 构建前端 bundle

`package.json` 中已有脚本：

```bash
npm run build
```
`vite.config.ts` 中配置了 `outDir: 'bundle'`，构建产物会输出到 `bundle/`。

Windows PowerShell 如果遇到执行策略拦截 `npm.ps1`，可以使用：

```powershell
npm.cmd run build
```

### 6.2 校验 Anna App

需要先安装 Anna CLI：

```bash
anna-app validate --strict
```

Windows PowerShell 可使用：

```powershell
anna-app.cmd validate --strict
```

### 6.3 启动 Anna local harness

需要先安装 Anna CLI，并确保已经构建前端 bundle：

```bash
anna-app dev
```

Windows PowerShell 可使用：

```powershell
anna-app.cmd dev
```

### 6.4 前端 Vite 开发服务器

`package.json` 中也提供了普通 Vite 开发脚本：

```bash
npm run dev
```

这个命令只启动 Vite 前端开发服务器，不等同于 Anna local harness。涉及 `AnnaAppRuntime.connect()` 和本地 Executa tool 的完整链路，应使用 `anna-app dev`。

构建后也可以用 Vite 预览静态产物：

```bash
npm run preview
```

## 7. 手动测试 Executa JSON-RPC

Python tool 入口文件是：

```text
executas/notes_summarizer/main.py
```

该 tool 通过 `stdin` 接收 JSON-RPC 请求，通过 `stdout` 返回 JSON-RPC 响应。`stdout` 只应该输出协议响应，调试日志应写入 `stderr`，避免污染 Anna harness 与 tool 的通信。

### 7.1 describe 测试

```bash
echo '{"jsonrpc":"2.0","id":1,"method":"describe","params":{}}' | python executas/notes_summarizer/main.py
```

预期返回结构示例：

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "name": "notes-summarizer",
    "display_name": "Notes Summarizer",
    "version": "0.1.0",
    "description": "Rule-based summarizer for Mini Notes App.",
    "author": "Anna Developer",
    "tools": [
      {
        "name": "notes-summarizer",
        "description": "Summarize current notes.",
        "parameters": [
          {
            "name": "notes",
            "type": "array",
            "items": {
              "type": "string"
            },
            "description": "Current note contents to summarize.",
            "required": true
          }
        ]
      }
    ],
    "runtime": {
      "type": "uv",
      "min_version": "0.1.0"
    }
  }
}
```

当前实现支持的 JSON-RPC methods 是 `describe` 和 `invoke`。`describe` 的实际返回字段中使用 `tools` 描述可调用 tool，没有单独返回 `methods` 字段。

### 7.2 invoke 测试

```bash
echo '{"jsonrpc":"2.0","id":2,"method":"invoke","params":{"notes":["修复登录 bug","跟设计沟通需求","准备 workshop 提纲"]}}' | python executas/notes_summarizer/main.py
```

预期返回结构示例：

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "success": true,
    "data": {
      "summary": "当前共有 3 条待处理事项，主要集中在开发和内容准备。"
    },
    "tool": "notes-summarizer"
  }
}
```

`rpc.py` 也支持 Anna harness 可能传入的 tool 包装格式：

```bash
echo '{"jsonrpc":"2.0","id":4,"method":"invoke","params":{"tool":"notes-summarizer","arguments":{"notes":["修复登录 bug"]}}}' | python executas/notes_summarizer/main.py
```

### 7.3 错误参数测试

```bash
echo '{"jsonrpc":"2.0","id":3,"method":"invoke","params":{"notes":"invalid"}}' | python executas/notes_summarizer/main.py
```

预期返回 JSON-RPC error，当前实现的 Invalid params 错误码是 `-32602`：

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "error": {
    "code": -32602,
    "message": "params.notes must be an array"
  }
}
```

## 8. bundle / manifest / executas 的关系

### 8.1 bundle

`bundle` 是前端构建产物。本项目使用 Vite 构建 React 前端，当前 `vite.config.ts` 将构建输出配置为 `bundle/`。

Anna local harness 根据 `manifest.json` 加载这个前端 bundle。前端负责 UI 和用户交互，包括创建 notes、展示 note list、触发 summary 和展示 summary，但不直接访问本地 tool 进程。

### 8.2 manifest

`manifest.json` 是 Anna App 的应用声明文件。它告诉 Anna local harness 如何加载前端 bundle，以及如何启动本地 Executa tool。

当前 `manifest.json` 的关键内容：

- `permissions` 包含 `tools.invoke`，允许前端通过 Anna runtime 调用 tool。
- `required_executas` 声明需要 `notes-summarizer`。
- `ui.bundle.format` 是 `static-spa`。
- `ui.bundle.entry` 是 `index.html`。
- `ui.host_api.tools` 暴露 `notes-summarizer`。
- `dev.executas` 声明本地 tool：
  - `name`: `notes-summarizer`
  - `command`: `python`
  - `args`: `["executas/notes_summarizer/main.py"]`
  - `transport`: `stdio`
  - `protocol`: `json-rpc-2.0`

### 8.3 executas

`executas` 是本地可执行工具集合。当前项目只有一个 tool：`notes-summarizer`。

`notes-summarizer` 是一个本地 Python 进程，不是 HTTP 后端服务。Anna local harness 通过 `stdin/stdout` 与它进行 JSON-RPC 2.0 通信，前端通过 `anna.tools.invoke` 触发调用。

调用链如下：

```text
React UI
  ↓ AnnaAppRuntime.connect()
Anna Runtime
  ↓ anna.tools.invoke({ tool_id: "notes-summarizer", method: "notes-summarizer", args: { notes } })
Anna local harness
  ↓ JSON-RPC over stdio
Python Executa tool
  ↓
summary result
```

本项目不会通过 `fetch("/api/summarize")` 或 `fetch("http://localhost:8000/summarize")` 调用后端，因为这会绕过 Anna runtime，不符合本题要求。


## 9. 实现取舍

- 当前版本使用 `localStorage` 保存 notes，因为题目不要求数据库或文件持久化。
- 当前版本没有引入 Markdown 文件存储、数据库、真实 LLM 或云端部署。
- 当前版本优先保证 Anna local harness、`manifest.json`、Executa tool 和前端调用链路正确。
- Summarize 逻辑由本地 Executa tool 完成，前端只负责收集 notes、调用 Anna runtime 和展示结果。
- Python tool 使用简单规则分类生成 summary，便于手动验证，不依赖外部网络或 API key。

## 10. 后续可扩展方向

- 支持 Markdown 导入 / 导出。
- 增加 `notes-storage` Executa tool，将持久化也放到 Anna tool 模型内。
- 支持更丰富的分类规则和 summary 模板。
- 接入真实 LLM summary，但仍通过 Anna runtime 与 tool 边界调用。
- 增加端到端测试，覆盖 `anna-app dev` 下的完整 UI 到 Executa 调用链。