export function GenerationStatus({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="generation-status" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <small>{hint}</small>
      </div>
    </div>
  )
}
