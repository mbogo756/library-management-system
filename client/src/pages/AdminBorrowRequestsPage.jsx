import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
const STATUS_OPTIONS = ['PENDING', 'APPROVED', 'BORROWED', 'RETURNED', 'REJECTED'];

function getAuthHeaders() {
  const token = localStorage.getItem('token') || localStorage.getItem('access_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export default function AdminBorrowRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchInitialRequests() {
      try {
        const res = await fetch(`${API_BASE}/borrow-requests`, {
          headers: getAuthHeaders(),
        });
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok) {
          setError(data.message || `Failed to load borrow requests (${res.status})`);
          setLoading(false);
          return;
        }
        setRequests(Array.isArray(data) ? data : data.data || []);
        setError('');
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load borrow requests.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchInitialRequests();
    return () => {
      active = false;
    };
  }, []);

  async function handleStatusChange(id, nextStatus) {
    setUpdatingId(id);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/borrow-requests/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Failed to update status (${res.status})`);
      }
      setRequests((prev) => prev.map((item) => (item.id === id ? data : item)));
    } catch (err) {
      setError(err.message || 'Unable to update borrow request status.');
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <main className="admin-page">
      <div className="admin-header">
        <h1>Admin: Borrow Requests</h1>
        <Link to="/admin/bookings">View Space Bookings &rarr;</Link>
      </div>

      {loading && <p className="state-box">Loading borrow requests...</p>}

      {!loading && error && (
        <div role="alert" className="state-box state-error">
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && requests.length === 0 && (
        <p className="state-box">No borrow requests found.</p>
      )}

      {!loading && requests.length > 0 && (
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Book</th>
              <th>Patron</th>
              <th>Status</th>
              <th>Due Date</th>
              <th>Fine</th>
              <th>Update Status</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((reqItem) => (
              <tr key={reqItem.id}>
                <td>#{reqItem.id}</td>
                <td>{reqItem.book?.title || `Book #${reqItem.bookId}`}</td>
                <td>{reqItem.user?.name || reqItem.user?.email || `User #${reqItem.userId}`}</td>
                <td>{reqItem.status}</td>
                <td>
                  {reqItem.dueDate
                    ? new Date(reqItem.dueDate).toLocaleDateString()
                    : '—'}
                </td>
                <td>${Number(reqItem.fineAmount ?? 0).toFixed(2)}</td>
                <td>
                  <select
                    aria-label={`Status for request ${reqItem.id}`}
                    value={reqItem.status}
                    disabled={updatingId === reqItem.id}
                    onChange={(e) => handleStatusChange(reqItem.id, e.target.value)}
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
