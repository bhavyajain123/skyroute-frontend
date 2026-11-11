
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Smartphone, Wallet } from 'lucide-react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BookingSummary from '../components/BookingSummary';

import type { Flight } from '../types';
import {
  getFlightDetails,
  type FlightDetailsData,
} from '../services/flightService';

import { createBooking } from '../services/bookingService';
import {
  createMockPayment,
  completeMockPayment,
} from '../services/paymentService';

import './Details.css';

type PaymentMethod = 'card' | 'upi' | 'wallet';

const formatTime = (value: string) =>
  new Date(value).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  });

const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${hours}h ${remainingMinutes}m`;
};

const mapFlightForSummary = (
  flight: FlightDetailsData,
  price: number,
): Flight => ({
  id: flight.id,
  airline: flight.airline.name || 'Airline',
  code: flight.flightNumber,
  from: {
    code: flight.departure.airportCode || '',
    city: flight.departure.city || '',
    name: flight.departure.airportName || '',
  },
  to: {
    code: flight.arrival.airportCode || '',
    city: flight.arrival.city || '',
    name: flight.arrival.airportName || '',
  },
  depart: formatTime(flight.departure.time),
  arrive: formatTime(flight.arrival.time),
  duration: formatDuration(flight.durationMinutes),
  stops:
    flight.stops === 0
      ? 'Non-stop'
      : `${flight.stops} stop${flight.stops > 1 ? 's' : ''}`,
  price,
});

export default function Payment() {
  const [flight, setFlight] = useState<Flight | null>(null);
  const [method, setMethod] = useState<PaymentMethod>('card');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const loadFlight = async () => {
      try {
        const flightId = localStorage.getItem('skyroute-selected-flight');
        const selectedCabin = localStorage.getItem('skyroute-selected-cabin');
        const passenger = localStorage.getItem('skyroute-passenger');

        if (!flightId || !passenger) {
          throw new Error('Booking details are missing. Please start again.');
        }

        const flightData = await getFlightDetails(flightId);

        const cabin = flightData.cabinClasses.find(
          (item) => item.class === selectedCabin,
        );

        if (!cabin || cabin.availableSeats < 1) {
          throw new Error('Selected cabin is unavailable. Please select another flight.');
        }

        if (!['scheduled', 'delayed'].includes(flightData.status)) {
          throw new Error('This flight is not available for booking.');
        }

        const mappedFlight = mapFlightForSummary(flightData, cabin.price);

        setFlight(mappedFlight);

        // Fare backend se li ja raha hai, browser se nahi.
        localStorage.setItem(
          'skyroute-selected-fare',
          String(cabin.price),
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to load booking details.',
        );
      } finally {
        setLoading(false);
      }
    };

    loadFlight();
  }, []);

 

const pay = async () => {
  if (!flight || busy) return;

  setBusy(true);
  setError("");

  try {
    const flightId = localStorage.getItem("skyroute-selected-flight");
    const cabinClass = localStorage.getItem("skyroute-selected-cabin");

    const passenger = JSON.parse(
      localStorage.getItem("skyroute-passenger") || "{}"
    );

    const savedPassengerId = localStorage.getItem(
      "skyroute-selected-passenger-id"
    );
    const selectedSeats: string[] = JSON.parse(
  localStorage.getItem("skyroute-selected-seats") || "[]"
);

if (selectedSeats.length !== 1) {
  throw new Error(
    "Your seat selection is missing. Please select your seat again."
  );
}

const seatLockExpiry = localStorage.getItem(
  "skyroute-seat-lock-expires-at"
);

if (!seatLockExpiry || new Date(seatLockExpiry).getTime() <= Date.now()) {
  throw new Error(
    "Your seat lock has expired. Please select your seat again."
  );
}

    if (!flightId || !cabinClass) {
      throw new Error("Booking details are missing.");
    }

    if (
      !passenger.first ||
      !passenger.last ||
      !passenger.email ||
      !passenger.phone
    ) {
      throw new Error(
        "Passenger details are incomplete. Please go back and check."
      );
    }

    const bookingInput = {
      flightId,
      cabinClass: cabinClass as
        | "economy"
        | "premium_economy"
        | "business"
        | "first",
      contactEmail: passenger.email,
      contactPhone: passenger.phone,
      seatNumbers: selectedSeats,

      ...(savedPassengerId
        ? {
            passengerIds: [savedPassengerId],
          }
        : {
            newPassengers: [
              {
                firstName: passenger.first,
                lastName: passenger.last,
                email: passenger.email,
                phone: passenger.phone,
                dateOfBirth: passenger.dob,
                gender: passenger.gender.toLowerCase() as
                  | "male"
                  | "female"
                  | "other",
              },
            ],
          }),
    };


    const booking = await createBooking(bookingInput);


    const payment = await createMockPayment(
      booking.bookingId,
      method
    );

   
    const paymentResult = await completeMockPayment(
      payment.paymentId,
      "success"
    );

   
    localStorage.setItem(
      "skyroute-last-booking",
      JSON.stringify({
        ...booking,
        passenger,
        payment: paymentResult,
        status: "Confirmed",
        paymentStatus: "paid",
      })
    );

    
    navigate("/booking-success");

  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Unable to complete booking."
    );
  } finally {
    setBusy(false);
  }
};



  return (
    <>
      <Navbar />

      <main className="page">
        <div className="eyebrow">STEP 2 OF 2</div>

        <h1>
          Complete your <span>booking.</span>
        </h1>

        <p className="subheading">
          Choose a payment method to confirm your journey.
        </p>

        {loading ? (
          <section className="panel">
            Loading your booking details...
          </section>
        ) : error && !flight ? (
          <section className="panel">
            <p className="secure-note">{error}</p>
            <button
              className="button"
              onClick={() => navigate('/search')}
            >
              Back to flight search
            </button>
          </section>
        ) : flight ? (
          <div className="detail-layout">
            <section className="panel">
              <h3>Payment method</h3>

              <div className="payment-options">
                <button
                  type="button"
                  className={method === 'card' ? 'chosen' : ''}
                  onClick={() => setMethod('card')}
                >
                  <CreditCard />
                  Card
                </button>

                <button
                  type="button"
                  className={method === 'upi' ? 'chosen' : ''}
                  onClick={() => setMethod('upi')}
                >
                  <Smartphone />
                  UPI
                </button>

                <button
                  type="button"
                  className={method === 'wallet' ? 'chosen' : ''}
                  onClick={() => setMethod('wallet')}
                >
                  <Wallet />
                  Wallet
                </button>
              </div>

              {method === 'card' ? (
                <div className="form-grid">
                  <label>
                    Cardholder name
                    <input placeholder="Name on card" />
                  </label>

                  <label>
                    Card number
                    <input
                      placeholder="0000 0000 0000 0000"
                      inputMode="numeric"
                    />
                  </label>

                  <label>
                    Expiry date
                    <input placeholder="MM / YY" />
                  </label>

                  <label>
                    CVV
                    <input
                      type="password"
                      placeholder="123"
                      inputMode="numeric"
                    />
                  </label>
                </div>
              ) : (
                <p className="secure-note">
                  A secure {method.toUpperCase()} payment flow will be
                  connected with the payment provider.
                </p>
              )}

              <p className="secure-note">
                Demo checkout — no real payment will be collected.
              </p>

              {error && <p className="secure-note">{error}</p>}

              <button
                className="button full"
                disabled={busy}
                onClick={pay}
              >
                {busy ? 'Confirming...' : 'Confirm demo booking'}
              </button>
            </section>

            <BookingSummary flight={flight} />
          </div>
        ) : null}
      </main>

      <Footer />
    </>
  );
}
