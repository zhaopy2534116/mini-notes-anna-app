from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
    from notes_summarizer.rpc import handle_jsonrpc_line, make_error_response
else:
    from .rpc import handle_jsonrpc_line, make_error_response


def write_response(response: dict[str, Any]) -> None:
    """将 JSON-RPC 响应写入标准输出。"""
    sys.stdout.write(json.dumps(response, ensure_ascii=False, separators=(",", ":")) + "\n")
    sys.stdout.flush()


def main() -> int:
    """启动基于 stdin/stdout 的 JSON-RPC 主循环。"""
    if hasattr(sys.stdin, "reconfigure"):
        sys.stdin.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")

    for line in sys.stdin:
        try:
            response = handle_jsonrpc_line(line)
        except Exception as exc:
            print(f"Internal error: {exc}", file=sys.stderr)
            response = make_error_response(None, -32603, "Internal error")

        write_response(response)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
