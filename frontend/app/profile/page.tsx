'use client';

import { useEffect, useState } from 'react';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api').replace(/\/$/, '');

type Booking = {
  booking_ref: string;
  status: string;
  payment_status?: string;
  refund_status?: string;
  total_amount: number | string;
  passenger_count?: number;
  cabin_class?: string;
  seats?: string[] | string;
  created_at: string;
  flight_no?: string;
  airline?: string;
  departure_code?: string;
  arrival_code?: string;
  departure_at?: string;
  arrival_at?: string;
};

function dateTime(value?: string) {
  if (!value) return 'Not available';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function pretty(value?: string) {
  return value ? value.toLowerCase().replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase()) : 'Not available';
}

export default function ProfilePage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const raw = localStorage.getItem('skymate-auth');
    if (!raw) { setError('Please sign in or continue as a guest to view booking history.'); return; }
    try {
      const token = JSON.parse(raw).token;
      if (!token) throw new Error('Please sign in or continue as a guest to view booking history.');
      fetch(`${API}/profile`, { headers: { Authorization: `Bearer ${token}` } })
        .then(async response => {
          const result = await response.json();
          if (!response.ok) throw new Error(result.error || 'Could not load booking history.');
          setData(result);
        })
        .catch(reason => setError(reason instanceof Error ? reason.message : 'Could not load booking history.'));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not read your sign-in details.');
    }
  }, []);

  return <main className="history-shell">
    <a className="history-back" href="/">← Back to SkyMate</a>
    <header className="history-header"><div><p className="history-kicker">YOUR TRAVEL</p><h1>Booking history</h1><p>Review your reservations, flight details, seats, payment and refund status.</p></div></header>
    {error && <section className="history-state" role="alert"><h2>Could not load history</h2><p>{error}</p><a className="history-action" href="/login">Sign in</a></section>}
    {!data && !error && <p className="history-state">Loading your bookings…</p>}
    {data && <>
      <section className="history-profile"><strong>{data.user?.full_name || data.user?.name || (data.user?.guest ? 'Guest traveller' : 'Traveller')}</strong><span>{data.user?.email || 'Guest session'}{data.user?.guest ? ' · Guest booking history is linked to this browser session.' : ''}</span></section>
      {data.bookings?.length ? <div className="history-list">{data.bookings.map((booking: Booking) => {
        let seats: string[] = [];
        try { seats = Array.isArray(booking.seats) ? booking.seats : JSON.parse(booking.seats || '[]'); } catch { seats = []; }
        return <article className="history-card" key={booking.booking_ref}>
          <div className="history-card-top"><div><span className="history-kicker">BOOKING REFERENCE</span><h2>{booking.booking_ref}</h2></div><span className={`history-status ${booking.status?.toLowerCase()}`}>{pretty(booking.status)}</span></div>
          <div className="history-route"><strong>{booking.departure_code || '—'} <span>→</span> {booking.arrival_code || '—'}</strong><span>{booking.airline || 'Airline'}{booking.flight_no ? ` · ${booking.flight_no}` : ''}</span></div>
          <div className="history-grid">
            <div><small>Departure</small><strong>{dateTime(booking.departure_at)}</strong></div>
            <div><small>Passengers</small><strong>{booking.passenger_count ?? '—'} · {pretty(booking.cabin_class)}</strong></div>
            <div><small>Seats</small><strong>{seats.length ? seats.join(', ') : 'Not assigned'}</strong></div>
            <div><small>Amount</small><strong>₹{Number(booking.total_amount || 0).toLocaleString('en-IN')}</strong></div>
            <div><small>Payment</small><strong>{pretty(booking.payment_status)}</strong></div>
            <div><small>Refund</small><strong>{pretty(booking.refund_status)}</strong></div>
          </div>
          <p className="history-created">Booked {dateTime(booking.created_at)}</p>
        </article>;
      })}</div> : <section className="history-state"><h2>No bookings yet</h2><p>Your confirmed reservations will appear here.</p><a className="history-action" href="/">Search flights</a></section>}
    </>}
  </main>;
}
