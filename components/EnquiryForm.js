'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from './Auth';
import { supabase } from '../lib/supabase';

export default function EnquiryForm({ businessId }) {
  const { user } = useAuth();
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function send(e) {
    e.preventDefault();
    const form = e.target;
    setBusy(true);
    setMsg('');
    const v = Object.fromEntries(new FormData(form));
    const { error } = await supabase.from('enquiries').insert({ ...v, business_id: businessId });
    setBusy(false);
    if (error) {
      return setMsg(error.message.startsWith('Too many') ? error.message : 'Could not send. Check your details.');
    }
    form.reset();
    setMsg('Enquiry sent.');
  }

  if (!user) {
    return (
      <p className="note">
        Sign in to send an enquiry. <Link href="/login">Sign in</Link>
      </p>
    );
  }

  return (
    <form className="card" onSubmit={send}>
      <h3>Send an enquiry</h3>
      <label>
        Your name
        <input name="name" required maxLength={100} />
      </label>
      <label>
        Your phone
        <input name="phone" required inputMode="tel" pattern="[0-9 +]{10,15}" />
      </label>
      <label>
        Message
        <textarea name="message" rows={3} required maxLength={1000} />
      </label>
      <button className="btn" disabled={busy}>Send enquiry</button>
      {msg && <p className="note" role="status">{msg}</p>}
    </form>
  );
}
