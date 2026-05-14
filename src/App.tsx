import { useEffect, useMemo, useState } from 'react'
import { invokeNotesSummarizer } from './anna'
import AppShell from './components/AppShell'
import NoteEditor from './components/NoteEditor'
import Sidebar from './components/Sidebar'
import SummaryPanel from './components/SummaryPanel'
import { loadNotes, saveNotes } from './storage'
import type { Note } from './types'
import { createBeijingTimestamp, createEmptyNote } from './utils'

type AppState = {
  notes: Note[]
  selectedNoteId: string | null
  summary: string
  isSummarizing: boolean
  error: string | null
}

function App() {
  const [state, setState] = useState<AppState>(() => {
    const notes = loadNotes()

    return {
      notes,
      selectedNoteId: notes[0]?.id ?? null,
      summary: '',
      isSummarizing: false,
      error: null,
    }
  })

  const selectedNote = useMemo(
    () => state.notes.find((note) => note.id === state.selectedNoteId) ?? null,
    [state.notes, state.selectedNoteId],
  )

  useEffect(() => {
    saveNotes(state.notes)
  }, [state.notes])

  function createNote() {
    const note = createEmptyNote()

    setState((current) => ({
      ...current,
      notes: [note, ...current.notes],
      selectedNoteId: note.id,
      error: null,
    }))
  }

  function updateNote(noteId: string, content: string) {
    setState((current) => ({
      ...current,
      notes: current.notes.map((note) =>
        note.id === noteId
          ? {
              ...note,
              content,
              updatedAt: createBeijingTimestamp(),
            }
          : note,
      ),
    }))
  }

  function updateNoteTitle(noteId: string, title: string) {
    setState((current) => ({
      ...current,
      notes: current.notes.map((note) =>
        note.id === noteId
          ? {
              ...note,
              title,
              updatedAt: createBeijingTimestamp(),
            }
          : note,
      ),
    }))
  }

  function deleteNote(noteId: string) {
    setState((current) => {
      const notes = current.notes.filter((note) => note.id !== noteId)
      const selectedNoteId =
        current.selectedNoteId === noteId ? notes[0]?.id ?? null : current.selectedNoteId

      return {
        ...current,
        notes,
        selectedNoteId,
      }
    })
  }

  async function summarizeNotes() {
    setState((current) => ({
      ...current,
      isSummarizing: true,
      error: null,
    }))

    try {
      const result = await invokeNotesSummarizer(state.notes)

      setState((current) => ({
        ...current,
        summary: result.summary,
        isSummarizing: false,
      }))
    } catch (error) {
      setState((current) => ({
        ...current,
        isSummarizing: false,
        error: error instanceof Error ? error.message : '调用 notes-summarizer 失败。',
      }))
    }
  }

  return (
    <AppShell
      notesCount={state.notes.length}
      isSummarizing={state.isSummarizing}
      onSummarize={summarizeNotes}
      sidebar={
        <Sidebar
          notes={state.notes}
          selectedNoteId={state.selectedNoteId}
          onCreateNote={createNote}
          onSelectNote={(noteId) =>
            setState((current) => ({
              ...current,
              selectedNoteId: noteId,
            }))
          }
          onDeleteNote={deleteNote}
        />
      }
    >
      <div className="workspace-stack">
        <NoteEditor
          note={selectedNote}
          onChange={updateNote}
          onChangeTitle={updateNoteTitle}
          onCreateNote={createNote}
        />
        <SummaryPanel
          summary={state.summary}
          isLoading={state.isSummarizing}
          error={state.error}
        />
      </div>
    </AppShell>
  )
}

export default App
