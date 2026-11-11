
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getBookingDetails , cancelBooking } from '../services/bookingService';
import { money } from '../utils/format';

import './Details.css';

export default function BookingDetails() {
  const { id } = useParams();

  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);
const [cancelMessage, setCancelMessage] = useState('');

useEffect(() => {
  const loadBooking = async () => {
    if (!id) {
      setError('Booking reference is missing.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const result = await getBookingDetails(id);

      setBooking(result);
    } catch (err) {
      console.error('Error loading booking:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load booking details.'
      );
    } finally {
      setLoading(false);
    }
  };

  loadBooking();
}, [id]);

  const flight = booking?.flight;
  const departure = flight?.departureAirport;
  const arrival = flight?.arrivalAirport;
  const passenger = booking?.passengers?.[0];

  const seatAssignments = booking?.seatAssignments ?? [];

const seatNumbers = seatAssignments
  .map((item: any) => item.seatNumber)
  .filter(Boolean);

const handleCancelBooking = async () => {
  if (!booking?.bookingReference || cancelling) return;

  const confirmed = window.confirm(
    'Are you sure you want to cancel this booking?'
  );

  if (!confirmed) return;

  try {
    setCancelling(true);
    setCancelMessage('');

    await cancelBooking(booking.bookingReference);

    const updatedBooking = await getBookingDetails(
      booking.bookingReference
    );

    setBooking(updatedBooking);
    setCancelMessage('Booking cancelled successfully.');
  } catch (err) {
    setCancelMessage(
      err instanceof Error
        ? err.message
        : 'Unable to cancel booking.'
    );
  } finally {
    setCancelling(false);
  }
};

  return (
    <>
      <Navbar />

      <main className="page">
        <Link to="/my-bookings" className="back">
          ← My bookings
        </Link>

        {loading ? (
          <h2>Loading booking...</h2>
        ) : error ? (
          <section className="panel">
            <h2>Unable to load booking</h2>
            <p>{error}</p>
          </section>
        ) : booking ? (
          <section className="panel">
            <div className="eyebrow">BOOKING DETAILS</div>

            <h1>
              {departure?.iataCode || 'N/A'}
              <span> → </span>
              {arrival?.iataCode || 'N/A'}
            </h1>

            <p>
              Reference: <b>{booking.bookingReference}</b>
            </p>

<p>
  Passenger:{' '}
  {passenger
    ? `${passenger.firstName} ${passenger.lastName}`
    : 'Passenger details unavailable'}
</p>

            <p>
              Airline:{' '}
              {flight?.airline?.name || 'N/A'}
            </p>

            <p>
              Departure:{' '}
              {flight?.departureTime
                ? new Date(flight.departureTime).toLocaleString()
                : 'N/A'}
            </p>

            <p>
              Arrival:{' '}
              {flight?.arrivalTime
                ? new Date(flight.arrivalTime).toLocaleString()
                : 'N/A'}
            </p>

            <p>
              Cabin class: <b>{booking.cabinClass}</b>
            </p>
            <p>
  Seat number:{" "}
  <b>
    {seatNumbers.length > 0
      ? seatNumbers.join(", ")
      : "Not assigned"}
  </b>
</p>

            <p>
              Total passengers: <b>{booking.totalPassengers}</b>
            </p>

            <p>
              Total fare:{' '}
              <b>{money(booking.totalAmount || 0)}</b>
            </p>

            <p>
              Payment status:{' '}
              <b>{booking.paymentStatus}</b>
            </p>

            <p>
              Booking status:{' '}
              <span className="status">{booking.status}</span>
            </p>
{cancelMessage && (
  <p
    className={
      booking.status === "cancelled"
        ? "booking-cancel-success"
        : "booking-cancel-message"
    }
  >
    {cancelMessage}
  </p>
)}

{booking.status !== "cancelled" &&
  booking.status !== "completed" && (
    <button
      type="button"
      className="button booking-cancel-button"
      onClick={handleCancelBooking}
      disabled={cancelling}
    >
      {cancelling ? "Cancelling..." : "Cancel Booking"}
    </button>
  )}
          </section>
        ) : (
          <h2>Booking not found</h2>
        )}
      </main>

      <Footer />
    </>
  );
}
