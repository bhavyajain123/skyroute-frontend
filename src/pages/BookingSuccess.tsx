
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

import './Details.css';

export default function BookingSuccess() {
  const b = JSON.parse(
    localStorage.getItem('skyroute-last-booking') || 'null'
  );

  const passenger = b?.passenger;

  return (
    <>
      <Navbar />

      <main className="success">
        <div>
          <CheckCircle2 size={42} />
        </div>

        <div className="eyebrow">BOOKING CONFIRMED</div>

        <h1>
          You’re all set
          <br />
          <span>for take-off.</span>
        </h1>

        <p>
          Your booking has been confirmed successfully.
          Get ready for your next adventure!
        </p>

        <section className="panel confirmation">
          <small>Booking reference</small>
          <b>{b?.bookingReference || 'Not available'}</b>

          <small>Passenger</small>
          <b>
            {passenger?.first || 'Guest'} {passenger?.last || ''}
          </b>

          <small>Total amount</small>
          <b>
            {b?.currency || 'INR'} {b?.totalAmount ?? 'Not available'}
          </b>

          <small>Booking status</small>
          <b className="status">
            {b?.status || 'Pending'}
          </b>

          <small>Payment status</small>
          <b className="status">
            {b?.paymentStatus || 'Pending'}
          </b>
        </section>

        <Link className="button" to="/my-bookings">
          View my bookings <ArrowRight />
        </Link>
      </main>

      <Footer />
    </>
  );
}
