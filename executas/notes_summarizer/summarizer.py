from __future__ import annotations

NOTE_CATEGORIES: tuple[tuple[str, tuple[str, ...]], ...] = (
    ("开发", ("bug", "修复", "登录", "开发", "代码", "接口", "前端", "后端")),
    ("协作", ("客户", "沟通", "设计", "follow up", "会议", "需求", "评审")),
    ("内容准备", ("workshop", "内容", "提纲", "想法", "文档", "分享", "准备")),
)


def summarize_notes(notes: list[str]) -> str:
    """根据笔记内容生成规则化中文总结。"""
    if not notes:
        return "当前还没有笔记可总结。"

    categories = classify_notes(notes)
    note_count = len(notes)

    if categories:
        category_text = format_category_text(categories)
        return f"当前共有 {note_count} 条待处理事项，主要集中在{category_text}。"

    return f"当前共有 {note_count} 条笔记，主要是一些待跟进事项。"


def classify_notes(notes: list[str]) -> list[str]:
    """按关键词识别笔记所属分类。"""
    matched_categories: list[str] = []
    normalized_notes = [note.lower() for note in notes]

    for category, keywords in NOTE_CATEGORIES:
        if any(keyword.lower() in note for note in normalized_notes for keyword in keywords):
            matched_categories.append(category)

    return matched_categories


def format_category_text(categories: list[str]) -> str:
    """将分类列表格式化为中文短语。"""
    if len(categories) <= 1:
        return "".join(categories)

    return "、".join(categories[:-1]) + "和" + categories[-1]
