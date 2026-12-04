// atTop keeps it clear of the North Pole when that sits low on the map
export function ReturnReminder({ isVisible, theme, atTop = false }) {
  if (!isVisible) return null;

  return (
    <div className={`return-reminder${atTop ? ' at-top' : ''}`}>
      <p>{theme.reminder}</p>
    </div>
  );
}

