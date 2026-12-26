export default function Stars({ rating = 0, count = 0, compact = false }) {
  const avg = Number(rating) || 0;
  const total = Number(count) || 0;
  if (total <= 0 || avg <= 0) {
    return <span className="stars-empty muted">{compact ? 'No reviews yet' : 'No reviews yet · Be the first'}</span>;
  }

  const rounded = Math.round(avg);
  const full = '★'.repeat(Math.min(5, Math.max(0, rounded)));
  const empty = '☆'.repeat(Math.max(0, 5 - Math.min(5, Math.max(0, rounded))));

  return (
    <span className="stars" aria-label={`Rated ${avg.toFixed(1)} out of 5 from ${total} reviews`}>
      <span className="stars-icons" aria-hidden="true">
        {full}
        <span className="stars-dim">{empty}</span>
      </span>
      <strong>{avg.toFixed(1)}</strong>
      <span className="muted">({total} {total === 1 ? 'review' : 'reviews'})</span>
    </span>
  );
}
