
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Plane,
  Clock3,
  Luggage,
  ShieldCheck,
  Utensils,
  Armchair,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import BookingSummary from "../components/BookingSummary";

import type { Flight } from "../types";
import {
  getFlightDetails,
  type FlightDetailsData
} from "../services/flightService";
import FlightMap from "../components/maps/FlightMap";
import "./Details.css";

type CabinClass = FlightDetailsData["cabinClasses"][number]["class"];

function formatTime(value: string): string {
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata"
  });
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata"
  });
}

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  return `${hours}h ${remaining}m`;
}

export default function FlightDetails() {
  const { id } = useParams();
  const nav = useNavigate();

  const [flight, setFlight] = useState<FlightDetailsData | null>(null);
  const [selectedCabin, setSelectedCabin] =
    useState<CabinClass>("economy");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      setError("Flight ID is missing.");
      setLoading(false);
      return;
    }

    let active = true;

    async function loadFlight() {
      try {
        setLoading(true);
        setError("");

        const result = await getFlightDetails(id!);

        if (active) {
          setFlight(result);

          const availableCabin = result.cabinClasses.find(
            (cabin) =>
              cabin.class === "economy" &&
              cabin.availableSeats > 0
          ) || result.cabinClasses.find(
            (cabin) => cabin.availableSeats > 0
          );

          if (availableCabin) {
            setSelectedCabin(availableCabin.class);
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load flight details."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadFlight();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="page">
          <p>Loading flight details...</p>
        </main>
        <Footer />
      </>
    );
  }

  if (error || !flight) {
    return (
      <>
        <Navbar />
        <main className="page">
          <h2>Unable to load flight</h2>
          <p>{error || "Flight not found."}</p>
          <Link to="/search" className="button">
            Back to search
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  const cabin = flight.cabinClasses.find(
    (item) => item.class === selectedCabin
  );

    const summaryFlight: Flight = {
    id: flight.id,
    airline: flight.airline.name || "Unknown Airline",
    code: flight.flightNumber,

    from: {
      code: flight.departure.airportCode || "",
      city: flight.departure.city || "",
      name: flight.departure.airportName || "",
    },

    to: {
      code: flight.arrival.airportCode || "",
      city: flight.arrival.city || "",
      name: flight.arrival.airportName || "",
    },

    depart: formatTime(flight.departure.time),
    arrive: formatTime(flight.arrival.time),
    duration: formatDuration(flight.durationMinutes),

    stops:
      flight.stops === 0
        ? "Non-stop"
        : `${flight.stops} stops`,

    price: cabin?.price ?? 0,

    baggage: cabin?.baggage
      ? {
          cabinBaggageKg: cabin.baggage.cabinBaggageKg,
          checkInBaggageKg: cabin.baggage.checkInBaggageKg,
        }
      : undefined,

    farePolicy: cabin?.farePolicy
      ? {
          refundable: cabin.farePolicy.refundable,
          freeCancellation: cabin.farePolicy.freeCancellation,
          cancellationFee: cabin.farePolicy.cancellationFee,
          freeSeatSelection: cabin.farePolicy.freeSeatSelection,
          mealIncluded: cabin.farePolicy.mealIncluded,
        }
      : undefined,
  };
  

  

  const canBook =
    Boolean(cabin) &&
    cabin!.availableSeats > 0 &&
    ["scheduled", "delayed"].includes(flight.status);

  function continueToBooking() {
    if (!cabin || !canBook) return;

    localStorage.setItem("skyroute-selected-flight", flight.id);
    localStorage.setItem("skyroute-selected-cabin", cabin.class);
    localStorage.setItem("skyroute-selected-fare", String(cabin.price));

   nav("/seats");
  }

  return (
    <>
      <Navbar />

      <main className="page">
        <Link to="/search" className="back">
          ← Back to results
        </Link>

        <div className="page-heading">
          <div>
            <div className="eyebrow">FLIGHT OVERVIEW</div>
            <h1>
              Your journey, <span>at a glance.</span>
            </h1>
            <p>Review your flight details before moving ahead.</p>
          </div>

          <span className="status">
            {flight.status}
          </span>
        </div>

        <div className="detail-layout">
          <div>
            <section className="panel">
              <div className="airline-name">
                <i>{(flight.airline.name || "F")[0]}</i>
                <span>
                  <b>{flight.airline.name}</b>
                  <small>
                    {flight.flightNumber} · {flight.airline.code}
                  </small>
                </span>
              </div>

              <div className="big-route">
                <div>
                  <small>{flight.departure.city}</small>
                  <b>{formatTime(flight.departure.time)}</b>
                  <strong>{flight.departure.airportCode}</strong>
                  <small>{formatDate(flight.departure.time)}</small>
                  <small>{flight.departure.airportName}</small>
                </div>

                <div className="duration">
                  <span>{formatDuration(flight.durationMinutes)}</span>
                  <Plane />
                  <small>
                    {flight.stops === 0
                      ? "Non-stop"
                      : `${flight.stops} stops`}
                  </small>
                </div>

                <div>
                  <small>{flight.arrival.city}</small>
                  <b>{formatTime(flight.arrival.time)}</b>
                  <strong>{flight.arrival.airportCode}</strong>
                  <small>{formatDate(flight.arrival.time)}</small>
                  <small>{flight.arrival.airportName}</small>
                </div>
              </div>

              <div className="flight-extra">
                <p>
                  <strong>Aircraft:</strong>{" "}
                  {flight.aircraft || "Not specified"}
                </p>
                <p>
                  <strong>Flight status:</strong> {flight.status}
                </p>
              </div>
             <section className="panel">
  <h3>Explore Your Flight Route</h3>

  <p style={{ marginBottom: "16px", color: "#64748b" }}>
    View your departure and arrival airports on the map.
  </p>

  <FlightMap
    departure={{
      name: flight.departure.airportName || "Departure Airport",
      city: flight.departure.city || "",
      iataCode: flight.departure.airportCode || "",
      coordinates: flight.departure.coordinates ?? undefined,
    }}
    arrival={{
      name: flight.arrival.airportName || "Arrival Airport",
      city: flight.arrival.city || "",
      iataCode: flight.arrival.airportCode || "",
      coordinates: flight.arrival.coordinates ?? undefined,
    }}
  />
</section> 
            </section>

            <section className="panel">
              <h3>Choose your cabin class</h3>

              <div className="cabin-options">
                {flight.cabinClasses.map((item) => (
                  <label
                    key={item.class}
                    className={`cabin-option ${
                      selectedCabin === item.class ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="cabinClass"
                      value={item.class}
                      checked={selectedCabin === item.class}
                      disabled={item.availableSeats === 0}
                      onChange={() => setSelectedCabin(item.class)}
                    />

                    <span>
                      <strong>
                        {item.class.replace("_", " ").toUpperCase()}
                      </strong>
                      <small>
                        {item.availableSeats} seats available
                      </small>
                    </span>

                    <b>
                      ₹{item.price.toLocaleString("en-IN")}
                    </b>
                  </label>
                ))}
              </div>
            </section>

                        <section className="panel">
              <h3>What's included</h3>

              <div className="included">
                <span>
                  <Clock3 />
                  {formatDuration(flight.durationMinutes)} travel time
                </span>

                {cabin?.baggage && (
                  <>
                    {cabin.baggage.cabinBaggageKg > 0 && (
                      <span>
                        <Luggage />
                        Cabin baggage: {cabin.baggage.cabinBaggageKg} kg
                      </span>
                    )}

                    {cabin.baggage.checkInBaggageKg > 0 && (
                      <span>
                        <Luggage />
                        Check-in baggage: {cabin.baggage.checkInBaggageKg} kg
                      </span>
                    )}
                  </>
                )}

                {cabin?.farePolicy && (
                  <>
                    <span>
                      <ShieldCheck />
                      {cabin.farePolicy.refundable
                        ? "Refundable fare"
                        : "Non-refundable fare"}
                    </span>

                    <span>
                      <ShieldCheck />
                      {cabin.farePolicy.freeCancellation
                        ? "Free cancellation"
                        : `Cancellation fee: ₹${cabin.farePolicy.cancellationFee.toLocaleString("en-IN")}`}
                    </span>

                    <span>
                      <Armchair />
                      {cabin.farePolicy.freeSeatSelection
                        ? "Free seat selection"
                        : "Paid seat selection"}
                    </span>

                    <span>
                      <Utensils />
                      {cabin.farePolicy.mealIncluded
                        ? "Meal included"
                        : "Meal not included"}
                    </span>
                  </>
                )}

                <span>
                  <ShieldCheck />
                  Booking support
                </span>
              </div>
            </section>
          </div>

          <div>
            <BookingSummary flight={summaryFlight} />

            <button
              className="button full"
              disabled={!canBook}
              onClick={continueToBooking}
            >
              {canBook
                ? "Continue to passenger details"
                : "Currently unavailable"}
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
