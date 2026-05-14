from executas.notes_summarizer.summarizer import classify_notes, summarize_notes


def test_empty_notes() -> None:
    """验证空笔记时返回空状态总结。"""
    assert summarize_notes([]) == "当前还没有笔记可总结。"


def test_single_plain_note() -> None:
    """验证单条普通笔记的默认总结。"""
    assert summarize_notes(["买咖啡"]) == "当前共有 1 条笔记，主要是一些待跟进事项。"


def test_multiple_plain_notes() -> None:
    """验证多条普通笔记的默认总结。"""
    assert summarize_notes(["买咖啡", "整理桌面"]) == "当前共有 2 条笔记，主要是一些待跟进事项。"


def test_development_category() -> None:
    """验证开发类关键词可以被识别。"""
    assert classify_notes(["修复登录 bug"]) == ["开发"]


def test_collaboration_category() -> None:
    """验证协作类关键词可以被识别。"""
    assert classify_notes(["跟设计沟通需求"]) == ["协作"]


def test_content_preparation_category() -> None:
    """验证内容准备类关键词可以被识别。"""
    assert classify_notes(["准备 workshop 提纲"]) == ["内容准备"]


def test_multiple_categories_summary() -> None:
    """验证多分类笔记会生成分类总结。"""
    assert (
        summarize_notes(["修复登录 bug", "跟设计沟通需求", "准备 workshop 提纲"])
        == "当前共有 3 条待处理事项，主要集中在开发、协作和内容准备。"
    )


def test_category_order_is_stable() -> None:
    """验证分类输出顺序保持稳定。"""
    assert classify_notes(["准备 workshop 提纲", "跟设计沟通需求", "修复登录 bug"]) == [
        "开发",
        "协作",
        "内容准备",
    ]
