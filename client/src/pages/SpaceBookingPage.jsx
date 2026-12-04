import { useState } from 'react';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const SPACES = [
  { id: 'study-room-a', name: 'Quiet Study Room A' },
  { id: 'study-room-b', name: 'Quiet Study Room B' },
  { id: 'group-pod-1', name: 'Group Collaboration Pod 1' },
  { id: 'media-lab', name: 'Media & Research Lab' },
];

export default function SpaceBookingPage() {
  const [space, setSpace] = useState(SPACES[0].id);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setStatusMessage('');

    if (!space || !date || !startTime || !endTime) {
      setError('Please select a space, date, start time, and end time.');
      return;
    }

    if (endTime <= startTime) {
      setError('End time must be after start time.');
      return;
    }

    setSubmitting(true);
    const token = localStorage.getItem('token') || localStorage.getItem('access_token');

    try {
      const response = await fetch(`${API_BASE}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          space,
          date,
          startTime,
          endTime,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message || 'Could not complete booking.';
        setError(message);
        return;
      }

      setStatusMessage(
        data.message || `Booking confirmed for ${space} on ${date} (${startTime} – ${endTime}).`
      );
      setDate('');
      setStartTime('');
      setEndTime('');
    } catch {
      setError('Unable to reach the booking service. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="booking-page">
      <h1>Book a Library Space</h1>
      <form onSubmit={handleSubmit} className="booking-form" noValidate>
        {error && (
          <div role="alert" className="form-error">
            {error}
          </div>
        )}
        {statusMessage && (
          <div role="status" className="form-success">
            {statusMessage}
          </div>
        )}

        <div className="form-field">
          <label htmlFor="booking-space">Space</label>
          <select
            id="booking-space"
            name="space"
            value={space}
            onChange={(e) => setSpace(e.target.value)}
          >
            {SPACES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="booking-date">Date</label>
          <input
            id="booking-date"
            type="date"
            name="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="booking-start-time">Start Time</label>
          <input
            id="booking-start-time"
            type="time"
            name="startTime"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="booking-end-time">End Time</label>
          <input
            id="booking-end-time"
            type="time"
            name="endTime"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Confirm Booking'}
        </button>
      </form>
    </section>
  );
}
