import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

function getAuthHeaders() {
  const token = localStorage.getItem('token') || localStorage.getItem('access_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadBookings() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_BASE}/bookings`, {
          headers: getAuthHeaders(),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.message || `Failed to load bookings (${res.status})`);
        }
        if (active) {
          setBookings(Array.isArray(data) ? data : data.data || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load bookings.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadBookings();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="admin-page">
      <div className="admin-header">
        <h1>Admin: Space Bookings</h1>
        <Link to="/admin/borrow-requests">Manage Borrow Requests &rarr;</Link>
      </div>

      {loading && <p className="state-box">Loading bookings...</p>}

      {!loading && error && (
        <div role="alert" className="state-box state-error">
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && bookings.length === 0 && (
        <p className="state-box">No bookings found.</p>
      )}

      {!loading && bookings.length > 0 && (
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Space</th>
              <th>Patron</th>
              <th>Start</th>
              <th>End</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td>#{booking.id}</td>
                <td>{booking.space?.name || `Space #${booking.spaceId}`}</td>
                <td>{booking.user?.name || booking.user?.email || `User #${booking.userId}`}</td>
                <td>{new Date(booking.startTime).toLocaleString()}</td>
                <td>{new Date(booking.endTime).toLocaleString()}</td>
                <td>{booking.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
