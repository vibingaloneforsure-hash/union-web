'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from './Auth';
import { supabase } from '../lib/supabase';
import Stars from './Stars';

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return '';
  }
}

export default function ReviewSection({ businessId, businessName, initialReviews = [], tableReady = true }) {
  const router = useRouter();
  const { user } = useAuth();
  const [reviews, setReviews] = useState(initialReviews);
  const existingMine = user ? reviews.find(r => r.user_id === user.id) : null;

  const [rating, setRating] = useState(existingMine?.rating || 5);
  const [authorName, setAuthorName] = useState(existingMine?.author_name || '');
  const [comment, setComment] = useState(existingMine?.comment || '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (existingMine) {
      setRating(existingMine.rating || 5);
      setAuthorName(existingMine.author_name || '');
      setComment(existingMine.comment || '');
    }
  }, [existingMine?.id]);

  const total = reviews.length;
  const avg = total ? reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / total : 0;
  const breakdown = [5, 4, 3, 2, 1].map(star => {
    const count = reviews.filter(r => Number(r.rating) === star).length;
    return { star, count, pct: total ? Math.round((count / total) * 100) : 0 };
  });

  async function submit(e) {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    setMsg('');

    const payload = {
      business_id: businessId,
      user_id: user.id,
      author_name: authorName.trim(),
      rating: Number(rating),
      comment: comment.trim(),
    };

    const { data, error } = await supabase
      .from('reviews')
      .upsert(payload, { onConflict: 'business_id,user_id' })
      .select('id,business_id,user_id,author_name,rating,comment,created_at,updated_at')
      .single();

    setBusy(false);
    if (error) {
      setMsg('Could not save review: ' + error.message);
      return;
    }

    setReviews(prev => {
      const rest = prev.filter(r => r.user_id !== user.id && r.id !== data.id);
      return [data, ...rest];
    });
    setMsg(existingMine ? 'Your review was updated.' : 'Thanks! Your review is live.');
    router.refresh();
  }

  async function removeMine(id) {
    setBusy(true);
    setMsg('');
    const { error } = await supabase.from('reviews').delete().eq('id', id);
    setBusy(false);
    if (error) {
      setMsg('Could not delete review.');
      return;
    }
    setReviews(prev => prev.filter(r => r.id !== id));
    setComment('');
    setRating(5);
    setMsg('Your review was removed.');
    router.refresh();
  }

  return (
    <section className="stack" id="reviews">
      <h3>Customer reviews for {businessName}</h3>

      {!tableReady && (
        <p className="note">
          Reviews are almost ready — run the SQL migration in <code>supabase/migrations/001_directory_maps_reviews.sql</code> to turn them on.
        </p>
      )}

      <div className="card review-summary">
        <div className="review-score">
          <div className="big-rating">{total ? avg.toFixed(1) : '—'}</div>
          <Stars rating={avg} count={total} />
        </div>
        <div className="rating-bars">
          {breakdown.map(row => (
            <div key={row.star} className="bar-row">
              <span>{row.star}★</span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: row.pct + '%' }} />
              </div>
              <span className="muted">{row.count}</span>
            </div>
          ))}
        </div>
      </div>

      {tableReady && user ? (
        <form className="card" onSubmit={submit}>
          <h3>{existingMine ? 'Update your review' : 'Write a review'}</h3>
          <div>
            <span className="field-label">Your rating</span>
            <div className="star-picker" role="radiogroup" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={rating === n}
                  aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`}
                  className={'star-btn' + (n <= rating ? ' on' : '')}
                  onClick={() => setRating(n)}
                >
                  ★
                </button>
              ))}
              <span className="muted">{rating} / 5</span>
            </div>
          </div>
          <label>
            Your name
            <input
              name="author_name"
              required
              minLength={2}
              maxLength={80}
              value={authorName}
              onChange={e => setAuthorName(e.target.value)}
              placeholder="e.g. Rohit Sharma"
            />
          </label>
          <label>
            Your experience
            <textarea
              name="comment"
              rows={3}
              maxLength={1000}
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Share service quality, pricing, timing, or helpful tips…"
            />
          </label>
          <div className="row">
            <button className="btn" disabled={busy}>
              {existingMine ? 'Update review' : 'Post review'}
            </button>
            {existingMine && (
              <button type="button" className="btn o" disabled={busy} onClick={() => removeMine(existingMine.id)}>
                Delete
              </button>
            )}
          </div>
          {msg && <p className="note" role="status">{msg}</p>}
        </form>
      ) : (
        <p className="note">
          Sign in to leave a rating and review. <Link href="/login">Sign in</Link>
        </p>
      )}

      {reviews.length > 0 ? (
        <div className="stack">
          {reviews.map(r => (
            <article key={r.id} className="card review-item">
              <div className="review-head">
                <strong>{r.author_name}</strong>
                <span className="muted">{formatDate(r.created_at)}</span>
              </div>
              <span className="stars-icons" aria-label={`${r.rating} out of 5 stars`}>
                {'★'.repeat(Math.min(5, Math.max(0, r.rating)))}
                <span className="stars-dim">{'☆'.repeat(Math.max(0, 5 - Math.min(5, Math.max(0, r.rating))))}</span>
              </span>
              {r.comment && <p>{r.comment}</p>}
            </article>
          ))}
        </div>
      ) : (
        <p className="card muted">No customer reviews yet. Be the first to review {businessName}.</p>
      )}
    </section>
  );
}
