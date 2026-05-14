import type { ReactNode } from 'react'

type AppShellProps = {
  notesCount: number
  isSummarizing: boolean
  onSummarize: () => void
  sidebar: ReactNode
  children: ReactNode
}

function AppShell({ notesCount, isSummarizing, onSummarize, sidebar, children }: AppShellProps) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-title">Mini Notes</div>
          <div className="brand-subtitle">Local Anna App</div>
        </div>
        <div className="topbar-actions">
          <span className="note-count">{notesCount} notes</span>
          <button
            className="primary-button"
            type="button"
            onClick={onSummarize}
            disabled={isSummarizing || notesCount === 0}
          >
            {isSummarizing ? 'Summarizing...' : 'Summarize'}
          </button>
        </div>
      </header>

      <div className="app-body">
        {sidebar}
        <main className="main-workspace">{children}</main>
      </div>
    </div>
  )
}

export default AppShell

