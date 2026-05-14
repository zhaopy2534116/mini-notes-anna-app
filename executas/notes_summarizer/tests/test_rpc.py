from executas.notes_summarizer.rpc import handle_jsonrpc_line, handle_request


def test_describe_success() -> None:
    """验证 describe 请求可以返回工具描述。"""
    response = handle_request({"jsonrpc": "2.0", "id": 1, "method": "describe", "params": {}})

    assert response["jsonrpc"] == "2.0"
    assert response["id"] == 1
    assert response["result"]["name"] == "notes-summarizer"
    assert response["result"]["tools"][0]["name"] == "notes-summarizer"


def test_invoke_success() -> None:
    """验证标准 invoke 请求可以成功返回总结。"""
    response = handle_request(
        {
            "jsonrpc": "2.0",
            "id": 2,
            "method": "invoke",
            "params": {
                "tool": "notes-summarizer",
                "arguments": {"notes": ["修复登录 bug", "跟设计沟通需求", "准备 workshop 提纲"]},
            },
        }
    )

    assert response == {
        "jsonrpc": "2.0",
        "id": 2,
        "result": {
            "success": True,
            "data": {"summary": "当前共有 3 条待处理事项，主要集中在开发、协作和内容准备。"},
            "tool": "notes-summarizer",
        },
    }


def test_invoke_supports_legacy_params() -> None:
    """验证兼容直接传 notes 的 invoke 参数。"""
    response = handle_request(
        {
            "jsonrpc": "2.0",
            "id": 8,
            "method": "invoke",
            "params": {"notes": ["修复登录 bug"]},
        }
    )

    assert response["result"]["data"]["summary"] == "当前共有 1 条待处理事项，主要集中在开发。"


def test_method_not_found() -> None:
    """验证未知方法返回方法不存在错误。"""
    response = handle_request({"jsonrpc": "2.0", "id": 3, "method": "unknown", "params": {}})

    assert response["error"]["code"] == -32601


def test_parse_error() -> None:
    """验证非法 JSON 返回解析错误。"""
    response = handle_jsonrpc_line("{bad json")

    assert response["id"] is None
    assert response["error"]["code"] == -32700


def test_invalid_jsonrpc_version() -> None:
    """验证错误 JSON-RPC 版本返回无效请求。"""
    response = handle_request({"jsonrpc": "1.0", "id": 4, "method": "describe", "params": {}})

    assert response["id"] == 4
    assert response["error"]["code"] == -32600


def test_missing_params() -> None:
    """验证缺少 invoke 参数时返回参数错误。"""
    response = handle_request({"jsonrpc": "2.0", "id": 5, "method": "invoke"})

    assert response["id"] == 5
    assert response["error"]["code"] == -32602


def test_notes_must_be_array() -> None:
    """验证 notes 不是数组时返回参数错误。"""
    response = handle_request(
        {
            "jsonrpc": "2.0",
            "id": 6,
            "method": "invoke",
            "params": {"tool": "notes-summarizer", "arguments": {"notes": "修复登录 bug"}},
        }
    )

    assert response["id"] == 6
    assert response["error"]["code"] == -32602


def test_notes_items_must_be_strings() -> None:
    """验证 notes 项不是字符串时返回参数错误。"""
    response = handle_request(
        {
            "jsonrpc": "2.0",
            "id": 7,
            "method": "invoke",
            "params": {"tool": "notes-summarizer", "arguments": {"notes": ["修复登录 bug", 123]}},
        }
    )

    assert response["id"] == 7
    assert response["error"]["code"] == -32602
