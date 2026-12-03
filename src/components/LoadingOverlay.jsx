// Covers the map while a puzzle downloads, so a slow load doesn't look frozen
export function LoadingOverlay() {
  return (
    <div className="loading-overlay" role="status" aria-live="polite">
      <div className="loading-spinner" aria-hidden="true" />
      <span className="loading-text">Loading puzzle…</span>
    </div>
  );
}
