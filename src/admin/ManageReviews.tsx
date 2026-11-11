
import { useCallback, useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './Admin.css';

type ReviewStatus = 'pending' | 'approved' | 'rejected';

interface Review {
  _id: string;
  userId: {
    firstName?: string;
    lastName?: string;
    email?: string;
  } | string;
  booking?: {
    bookingReference?: string;
  } | string;
  flight?: {
    flightNumber?: string;
  } | string;
  airline?: {
    name?: string;
  } | string;
  rating: number;
  title?: string;
  comment: string;
  moderationStatus?: ReviewStatus;
  isApproved: boolean;
  rejectionReason?: string;
  createdAt: string;
}

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

export default function ManageReviews() {
  const [activeTab, setActiveTab] = useState<ReviewStatus>('pending');
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState('');

  const getToken = () => localStorage.getItem('skyroute-token');

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const token = getToken();

      if (!token) {
        throw new Error('Please login with your admin account.');
      }

      const response = await fetch(
        `${API_URL}/reviews/admin/all?status=${activeTab}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to fetch reviews');
      }

      setReviews(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong'
      );
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleApprove = async (reviewId: string) => {
    if (!window.confirm('Are you sure you want to approve this review?')) {
      return;
    }

    setActionLoading(reviewId);
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/reviews/admin/${reviewId}/approve`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to approve review');
      }

      await fetchReviews();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Approval failed'
      );
    } finally {
      setActionLoading('');
    }
  };

  const handleReject = async (reviewId: string) => {
    const reason = window.prompt('Enter rejection reason:');

    if (!reason?.trim()) {
      return;
    }

    if (reason.trim().length > 500) {
      setError('Rejection reason cannot exceed 500 characters.');
      return;
    }

    setActionLoading(reviewId);
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/reviews/admin/${reviewId}/reject`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify({
            reason: reason.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to reject review');
      }

      await fetchReviews();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Rejection failed'
      );
    } finally {
      setActionLoading('');
    }
  };

  const getName = (user: Review['userId']) => {
    if (typeof user === 'string') return 'User';

    return `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'User';
  };

  const getAirline = (airline: Review['airline']) => {
    return typeof airline === 'object' && airline
      ? airline.name || 'N/A'
      : 'N/A';
  };

  const getFlight = (flight: Review['flight']) => {
    return typeof flight === 'object' && flight
      ? flight.flightNumber || 'N/A'
      : 'N/A';
  };

  const getBooking = (booking: Review['booking']) => {
    return typeof booking === 'object' && booking
      ? booking.bookingReference || 'N/A'
      : 'N/A';
  };

  return (
    <>
      <Navbar />

      <main className="page">
        <div className="eyebrow">ADMIN MANAGEMENT</div>

        <h1>
          Manage <span>reviews.</span>
        </h1>

        <p className="subheading">
          Review customer feedback and manage review approvals.
        </p>

        <section className="panel table-panel">
          <div className="table-title">
            <h3>
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Reviews
            </h3>

            <button
              className="button small"
              onClick={fetchReviews}
              disabled={loading}
            >
              {loading ? 'Loading...' : 'Refresh'}
            </button>
          </div>

          <div className="review-tabs">
            {(['pending', 'approved', 'rejected'] as ReviewStatus[]).map(
              (tab) => (
                <button
                  key={tab}
                  className={`review-tab ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              )
            )}
          </div>

          {error && (
            <div className="review-error">
              {error}
            </div>
          )}

          {loading ? (
            <p className="review-message">Loading reviews...</p>
          ) : reviews.length === 0 ? (
            <p className="review-message">
              No {activeTab} reviews found.
            </p>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Booking</th>
                    <th>Airline / Flight</th>
                    <th>Rating</th>
                    <th>Review</th>
                    {activeTab === 'rejected' && <th>Reason</th>}
                    <th>Date</th>
                    {activeTab === 'pending' && <th>Actions</th>}
                  </tr>
                </thead>

                <tbody>
                  {reviews.map((review) => (
                    <tr key={review._id}>
                      <td>
                        <strong>{getName(review.userId)}</strong>
                        <br />
                        <small>
                          {typeof review.userId === 'object'
                            ? review.userId.email
                            : ''}
                        </small>
                      </td>

                      <td>{getBooking(review.booking)}</td>

                      <td>
                        {getAirline(review.airline)}
                        <br />
                        <small>{getFlight(review.flight)}</small>
                      </td>

                      <td>⭐ {review.rating}/5</td>

                      <td>
                        <strong>{review.title || 'Customer review'}</strong>
                        <br />
                        {review.comment}
                      </td>

                      {activeTab === 'rejected' && (
                        <td>{review.rejectionReason || 'N/A'}</td>
                      )}

                      <td>
                        {new Date(review.createdAt).toLocaleDateString()}
                      </td>

                      {activeTab === 'pending' && (
                        <td>
                          <div className="review-actions">
                            <button
                              className="review-approve"
                              disabled={actionLoading === review._id}
                              onClick={() => handleApprove(review._id)}
                            >
                              {actionLoading === review._id
                                ? 'Please wait'
                                : 'Approve'}
                            </button>

                            <button
                              className="review-reject"
                              disabled={actionLoading === review._id}
                              onClick={() => handleReject(review._id)}
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}
