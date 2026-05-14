import type { Note } from '../types'
import NoteListItem from './NoteListItem'

type NoteListProps = {
  notes: Note[]
  selectedNoteId: string | null
  onSelect: (noteId: string) => void
  onDelete: (noteId: string) => void
}

function NoteList({ notes, selectedNoteId, onSelect, onDelete }: NoteListProps) {
  return (
    <div className="note-list">
      {notes.map((note, index) => (
        <NoteListItem
          key={note.id}
          note={note}
          index={index + 1}
          isSelected={note.id === selectedNoteId}
          onSelect={onSelect}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}

export default NoteList

