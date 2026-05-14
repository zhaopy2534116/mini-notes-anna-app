import type { KeyboardEvent, MouseEvent } from 'react'
import type { Note } from '../types'
import { formatDateTime, getNoteTitle } from '../utils'

type NoteListItemProps = {
  note: Note
  index: number
  isSelected: boolean
  onSelect: (noteId: string) => void
  onDelete: (noteId: string) => void
}

function NoteListItem({ note, index, isSelected, onSelect, onDelete }: NoteListItemProps) {
  function handleSelectKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect(note.id)
    }
  }

  function handleDelete(event: MouseEvent<HTMLButtonElement>) {
    event.stopPropagation()
    onDelete(note.id)
  }

  return (
    <div
      className={`note-list-item${isSelected ? ' is-selected' : ''}`}
      role="button"
      tabIndex={0}
      onClick={() => onSelect(note.id)}
      onKeyDown={handleSelectKeyDown}
    >
      <span className="note-index">{index}</span>
      <span className="note-list-content">
        <span className="note-list-title">{getNoteTitle(note)}</span>
        <span className="note-list-time">{formatDateTime(note.updatedAt)}</span>
      </span>
      <button
        className="delete-note-button"
        type="button"
        onClick={handleDelete}
        aria-label="删除笔记"
      >
        删除
      </button>
    </div>
  )
}

export default NoteListItem
