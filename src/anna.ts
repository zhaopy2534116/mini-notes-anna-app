import type { Note, SummarizeResult } from './types'

type AnnaRuntime = {
  tools: {
    invoke: (request: ToolInvokeRequest) => Promise<unknown>
  }
}

type ToolInvokeRequest = {
  tool_id: string
  method: string
  args: unknown
}

type AnnaRuntimeConnector = {
  connect: () => Promise<unknown>
}

declare global {
  interface Window {
    AnnaAppRuntime?: unknown
  }

  const AnnaAppRuntime: unknown
}

function getRuntimeConnector(): AnnaRuntimeConnector {
  const candidate =
    typeof window !== 'undefined' && window.AnnaAppRuntime
      ? window.AnnaAppRuntime
      : typeof AnnaAppRuntime !== 'undefined'
        ? AnnaAppRuntime
        : undefined

  if (!isRuntimeConnector(candidate)) {
    throw new Error('Anna runtime 不可用，请通过 anna-app dev 启动应用。')
  }

  return candidate
}

function isRuntimeConnector(value: unknown): value is AnnaRuntimeConnector {
  if (value === null || value === undefined) {
    return false
  }

  const valueType = typeof value
  if (valueType !== 'object' && valueType !== 'function') {
    return false
  }

  const candidate = value as { connect?: unknown }

  return typeof candidate.connect === 'function'
}

function isAnnaRuntime(value: unknown): value is AnnaRuntime {
  const candidate = value as { tools?: { invoke?: unknown } } | null

  return (
    typeof candidate === 'object' &&
    candidate !== null &&
    typeof candidate.tools === 'object' &&
    candidate.tools !== null &&
    typeof candidate.tools.invoke === 'function'
  )
}

function isSummarizeResult(value: unknown): value is SummarizeResult {
  return (
    typeof value === 'object' &&
    value !== null &&
    'summary' in value &&
    typeof (value as { summary?: unknown }).summary === 'string'
  )
}

function getSummarizeResult(value: unknown): SummarizeResult | null {
  if (isSummarizeResult(value)) {
    return value
  }

  if (
    typeof value === 'object' &&
    value !== null &&
    'data' in value &&
    isSummarizeResult((value as { data?: unknown }).data)
  ) {
    return (value as { data: SummarizeResult }).data
  }

  return null
}

export async function connectAnnaRuntime(): Promise<AnnaRuntime> {
  const anna = await getRuntimeConnector().connect()

  if (!isAnnaRuntime(anna)) {
    throw new Error('Anna runtime 结构无效，无法调用本地 tool。')
  }

  return anna
}

export async function invokeNotesSummarizer(notes: Note[]): Promise<SummarizeResult> {
  const anna = await connectAnnaRuntime()
  const result = await anna.tools.invoke({
    tool_id: 'notes-summarizer',
    method: 'notes-summarizer',
    args: {
      notes: notes.map((note) => note.content),
    },
  })

  const summary = getSummarizeResult(result)

  if (!summary) {
    throw new Error('notes-summarizer 返回结构无效，缺少 summary 字段。')
  }

  return summary
}
