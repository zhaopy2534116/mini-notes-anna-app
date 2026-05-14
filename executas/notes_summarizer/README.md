# notes-summarizer

`notes-summarizer` 是 Anna Mini Notes App 的本地 Executa tool，用于接收前端通过 Anna local harness 传入的 notes，并返回规则化中文 summary。

该 tool 通过 stdin/stdout 与 Anna local harness 通信，协议为 JSON-RPC 2.0。它不是 HTTP 服务，不使用 FastAPI，也不提供可由前端直接 fetch 的后端接口。前端应通过 `anna.tools.invoke` 调用它。

## 运行方式

```bash
python executas/notes_summarizer/main.py
```

程序会按行读取 stdin，每一行都视为一个 JSON-RPC 请求。stdout 只输出 JSON-RPC 响应；调试日志或异常信息应写入 stderr。

## describe 手动测试

```bash
echo '{"jsonrpc":"2.0","id":1,"method":"describe","params":{}}' | python executas/notes_summarizer/main.py
```

请求示例：

```json
{"jsonrpc":"2.0","id":1,"method":"describe","params":{}}
```

响应示例：

```json
{"jsonrpc":"2.0","id":1,"result":{"name":"notes-summarizer","display_name":"Notes Summarizer","version":"0.1.0","description":"Rule-based summarizer for Mini Notes App.","author":"Anna Developer","tools":[{"name":"notes-summarizer","description":"Summarize current notes.","parameters":[{"name":"notes","type":"array","items":{"type":"string"},"description":"Current note contents to summarize.","required":true}]}],"runtime":{"type":"uv","min_version":"0.1.0"}}}
```

## invoke 手动测试

```bash
echo '{"jsonrpc":"2.0","id":2,"method":"invoke","params":{"tool":"notes-summarizer","arguments":{"notes":["修复登录 bug","跟设计沟通需求","准备 workshop 提纲"]}}}' | python executas/notes_summarizer/main.py
```

请求示例：

```json
{"jsonrpc":"2.0","id":2,"method":"invoke","params":{"tool":"notes-summarizer","arguments":{"notes":["修复登录 bug","跟设计沟通需求","准备 workshop 提纲"]}}}
```

响应示例：

```json
{"jsonrpc":"2.0","id":2,"result":{"success":true,"data":{"summary":"当前共有 3 条待处理事项，主要集中在开发、协作和内容准备。"},"tool":"notes-summarizer"}}
```
