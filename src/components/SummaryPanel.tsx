type SummaryPanelProps = {
  summary: string
  isLoading: boolean
  error: string | null
}

function SummaryPanel({ summary, isLoading, error }: SummaryPanelProps) {
  return (
    <section className="summary-panel">
      <div className="summary-header">
        <h2>总结</h2>
      </div>

      {isLoading ? <p className="summary-muted">正在调用本地 tool...</p> : null}
      {error ? <p className="summary-error">{error}</p> : null}
      {!isLoading && !error && summary ? <p className="summary-text">{summary}</p> : null}
      {!isLoading && !error && !summary ? (
        <p className="summary-muted">点击 Summarize，通过本地 Executa tool 生成笔记总结。</p>
      ) : null}
    </section>
  )
}

export default SummaryPanel

