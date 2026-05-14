import type { Note } from '../types'
import { formatDateTime, getNoteEditableTitle } from '../utils'
import EmptyState from './EmptyState'

type NoteEditorProps = {
  note: Note | null
  onChange: (noteId: string, content: string) => void
  onChangeTitle: (noteId: string, title: string) => void
  onCreateNote: () => void
}

function NoteEditor({ note, onChange, onChangeTitle, onCreateNote }: NoteEditorProps) {
  if (!note) {
    return (
      <section className="editor-panel">
        <EmptyState
          title="还没有选中笔记"
          description="从左侧选择一条笔记，或新建一条笔记开始记录。"
          actionLabel="新建笔记"
          onAction={onCreateNote}
        />
      </section>
    )
  }

  const editableTitle = getNoteEditableTitle(note)

  return (
    <section className="editor-panel">
      <div className="editor-header">
        <div>
          <input
            className="note-title-input"
            value={editableTitle}
            onChange={(event) => onChangeTitle(note.id, event.target.value)}
            placeholder="未命名笔记"
            aria-label="笔记标题"
          />
          <div className="editor-meta">
            创建 {formatDateTime(note.createdAt)} · 更新 {formatDateTime(note.updatedAt)}
          </div>
        </div>
        <span className="save-status">自动保存到本地</span>
      </div>

      <textarea
        className="note-textarea"
        value={note.content}
        onChange={(event) => onChange(note.id, event.target.value)}
        placeholder="记录想法、待办、会议纪要或任意文本..."
        autoFocus
      />
    </section>
  )
}

export default NoteEditor
