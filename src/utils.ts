import type { Note } from './types'

const TITLE_MAX_LENGTH = 30
const BEIJING_TIME_ZONE = 'Asia/Shanghai'

export function createNoteId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `note-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function createEmptyNote(): Note {
  const now = createBeijingTimestamp()

  return {
    id: createNoteId(),
    title: '',
    content: '',
    createdAt: now,
    updatedAt: now,
  }
}

export function formatDateTime(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '时间未知'
  }

  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: BEIJING_TIME_ZONE,
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function getNoteTitle(note: Note): string {
  const manualTitle = note.title?.trim()
  const firstLine = getNoteContentTitle(note)
  const title = manualTitle || firstLine?.trim() || '未命名笔记'

  if (title.length <= TITLE_MAX_LENGTH) {
    return title
  }

  return `${title.slice(0, TITLE_MAX_LENGTH)}...`
}

export function getNoteEditableTitle(note: Note): string {
  return note.title || getNoteContentTitle(note) || ''
}

function getNoteContentTitle(note: Note): string | undefined {
  return note.content.split(/\r?\n/).find((line) => line.trim().length > 0)?.trim()
}

export function createBeijingTimestamp(): string {
  const date = new Date()
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: BEIJING_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date)

  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]))

  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}:${values.second}+08:00`
}
