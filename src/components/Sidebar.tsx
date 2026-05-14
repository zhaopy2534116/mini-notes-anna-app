import type { Note } from '../types'
import NoteList from './NoteList'

type SidebarProps = {
  notes: Note[]
  selectedNoteId: string | null
  onCreateNote: () => void
  onSelectNote: (noteId: string) => void
  onDeleteNote: (noteId: string) => void
}

function Sidebar({
  notes,
  selectedNoteId,
  onCreateNote,
  onSelectNote,
  onDeleteNote,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div>
          <div className="sidebar-title">笔记库</div>
          <div className="sidebar-meta">{notes.length} 条笔记</div>
        </div>
        <button className="new-note-button" type="button" onClick={onCreateNote}>
          新建
        </button>
      </div>

      {notes.length > 0 ? (
        <NoteList
          notes={notes}
          selectedNoteId={selectedNoteId}
          onSelect={onSelectNote}
          onDelete={onDeleteNote}
        />
      ) : (
        <p className="sidebar-empty">暂无笔记，点击新建开始记录。</p>
      )}
    </aside>
  )
}

export default Sidebar

