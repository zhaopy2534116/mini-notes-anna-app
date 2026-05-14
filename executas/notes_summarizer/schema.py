from __future__ import annotations

from typing import Any


def validate_invoke_params(params: dict[str, Any]) -> list[str]:
    """校验 invoke 参数并返回清洗后的笔记内容。"""
    if not isinstance(params, dict):
        raise ValueError("params must be an object")

    if "notes" not in params:
        raise ValueError("params.notes is required")

    notes = params["notes"]
    if not isinstance(notes, list):
        raise ValueError("params.notes must be an array")

    cleaned_notes: list[str] = []
    for note in notes:
        if not isinstance(note, str):
            raise ValueError("params.notes items must be strings")

        stripped_note = note.strip()
        if stripped_note:
            cleaned_notes.append(stripped_note)

    return cleaned_notes
