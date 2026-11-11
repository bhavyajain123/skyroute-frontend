
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plane, ArrowRight } from 'lucide-react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getBookings } from '../services/bookingService';
import { money } from '../utils/format';

import './Details.css';

export default function MyBookings() {
  const [all, setAll] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadBookings = async () => {
      try {
        setError('');
const bookings = await getBookings();

console.log("MY BOOKINGS API RESPONSE:", bookings);

setAll(bookings);
      } catch (err) {
        console.error('Failed to load bookings:', err);
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load bookings.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadBookings();
  }, []);

  return (
    <>
      <Navbar />

      <main className="page">
        <div className="eyebrow">YOUR TRAVEL SPACE</div>

        <h1>
          My <span>bookings.</span>
        </h1>

        <p className="subheading">
          All your journeys, together in one place.
        </p>

        {loading ? (
          <section className="panel">
            <p>Loading your bookings...</p>
          </section>
        ) : error ? (
          <section className="panel">
            <h3>Unable to load bookings</h3>
            <p>{error}</p>
          </section>
       ) : all.filter(
    (b: any) =>
      b.status === 'confirmed' &&
      b.paymentStatus === 'paid'
  ).length ? (
  all
    .filter(
      (b: any) =>
        b.status === 'confirmed' &&
        b.paymentStatus === 'paid'
    )
    .map((b: any) => {
      const departure = b.flight?.departureAirport;
      const arrival = b.flight?.arrivalAirport;

      return (
        <article
          className="panel booking-item"
          key={b._id || b.bookingReference}
        >
          <div>
            <small>
              {b.bookingReference} · Confirmed
            </small>

            <h3>
              {departure?.iataCode || 'N/A'}
              <Plane />
              {arrival?.iataCode || 'N/A'}
            </h3>

            <p>
              {departure?.city || departure?.name || 'Unknown'} to{' '}
              {arrival?.city || arrival?.name || 'Unknown'}
              {b.flight?.departureTime
                ? ` · ${new Date(
                    b.flight.departureTime
                  ).toLocaleString()}`
                : ''}
            </p>
          </div>

          <b>{money(b.totalAmount || 0)}</b>

<div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
  <Link to={`/booking/${b.bookingReference}`}>
    Details <ArrowRight size={16} />
  </Link>

  <Link
    to={`/check-in/${b._id}`}
    className="button"
  >
    Check In <ArrowRight size={16} />
  </Link>
</div>
        </article>
      );
    })
        ) : (
          <section className="empty panel">
            <Plane />
            <h3>No confirmed bookings yet</h3>
            <p>Your next adventure is waiting.</p>

            <Link className="button" to="/">
              Explore flights
            </Link>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}
