from __future__ import annotations

import json
from json import JSONDecodeError
from typing import Any, Callable

from .schema import validate_invoke_params
from .summarizer import summarize_notes

PARSE_ERROR = -32700
INVALID_REQUEST = -32600
METHOD_NOT_FOUND = -32601
INVALID_PARAMS = -32602
INTERNAL_ERROR = -32603

MANIFEST: dict[str, Any] = {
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
                    "items": {"type": "string"},
                    "description": "Current note contents to summarize.",
                    "required": True,
                },
            ],
        },
    ],
    "runtime": {
        "type": "uv",
        "min_version": "0.1.0",
    },
}


def tool_notes_summarizer(notes: list[str]) -> dict[str, str]:
    """执行笔记总结工具并返回结构化结果。"""
    return {"summary": summarize_notes(notes)}


TOOL_DISPATCH: dict[str, Callable[[list[str]], dict[str, str]]] = {
    "notes-summarizer": tool_notes_summarizer,
}


def handle_jsonrpc_line(line: str) -> dict[str, Any]:
    """解析单行 JSON-RPC 请求并返回响应。"""
    try:
        request = json.loads(line)
    except JSONDecodeError:
        return make_error_response(None, PARSE_ERROR, "Parse error")

    return handle_request(request)


def handle_request(request: dict[str, Any]) -> dict[str, Any]:
    """根据 JSON-RPC 方法名分发请求。"""
    if not isinstance(request, dict):
        return make_error_response(None, INVALID_REQUEST, "Invalid Request")

    request_id = request.get("id")

    if request.get("jsonrpc") != "2.0":
        return make_error_response(request_id, INVALID_REQUEST, "Invalid Request")

    method = request.get("method")
    if not isinstance(method, str):
        return make_error_response(request_id, INVALID_REQUEST, "Invalid Request")

    params = request.get("params")

    if method == "describe":
        return handle_describe(request_id)

    if method == "invoke":
        return handle_invoke(request_id, params)

    return make_error_response(request_id, METHOD_NOT_FOUND, "Method not found")


def make_result_response(request_id: Any, result: dict[str, Any]) -> dict[str, Any]:
    """构造 JSON-RPC 成功响应。"""
    return {
        "jsonrpc": "2.0",
        "id": request_id,
        "result": result,
    }


def make_error_response(request_id: Any, code: int, message: str) -> dict[str, Any]:
    """构造 JSON-RPC 错误响应。"""
    return {
        "jsonrpc": "2.0",
        "id": request_id,
        "error": {
            "code": code,
            "message": message,
        },
    }


def handle_describe(request_id: Any) -> dict[str, Any]:
    """返回当前 Executa 工具描述信息。"""
    return make_result_response(request_id, MANIFEST)


def handle_invoke(request_id: Any, params: dict[str, Any] | None) -> dict[str, Any]:
    """处理工具调用请求并返回总结结果。"""
    if not isinstance(params, dict):
        return make_error_response(request_id, INVALID_PARAMS, "params must be an object")

    tool_name = params.get("tool")
    arguments = params.get("arguments")

    if tool_name is None:
        tool_name = "notes-summarizer"
        arguments = params

    if not isinstance(tool_name, str) or not tool_name:
        return make_error_response(request_id, INVALID_PARAMS, "params.tool must be a non-empty string")

    if arguments is None:
        arguments = {}

    if not isinstance(arguments, dict):
        return make_error_response(request_id, INVALID_PARAMS, "params.arguments must be an object")

    tool = TOOL_DISPATCH.get(tool_name)
    if tool is None:
        return make_error_response(request_id, METHOD_NOT_FOUND, f"Unknown tool: {tool_name}")

    try:
        notes = validate_invoke_params(arguments)
        data = tool(notes)
    except ValueError as exc:
        return make_error_response(request_id, INVALID_PARAMS, str(exc))
    except Exception:
        return make_error_response(request_id, INTERNAL_ERROR, "Internal error")

    return make_result_response(request_id, {"success": True, "data": data, "tool": tool_name})
