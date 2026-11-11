
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  getFlightSeatMap,
  lockFlightSeats,
  type FlightSeat,
} from "../services/flightService";

import "./SeatSelection.css";

export default function SeatSelection() {
  const navigate = useNavigate();

  const [seats, setSeats] = useState<FlightSeat[]>([]);
  const [selectedSeat, setSelectedSeat] = useState("");
  const [flightId, setFlightId] = useState("");
  const [cabinClass, setCabinClass] = useState("");
  const [flightNumber, setFlightNumber] = useState("");
  const [loading, setLoading] = useState(true);
  const [locking, setLocking] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const savedFlightId = localStorage.getItem(
      "skyroute-selected-flight"
    );

    const savedCabin = localStorage.getItem(
      "skyroute-selected-cabin"
    );

    if (!savedFlightId || !savedCabin) {
      setError("Please select a flight before choosing a seat.");
      setLoading(false);
      return;
    }

    setFlightId(savedFlightId);
    setCabinClass(savedCabin);

    let active = true;

    async function loadSeats() {
      try {
        const result = await getFlightSeatMap(
          savedFlightId!,
          savedCabin!
        );

        if (!active) return;

        setSeats(result.seats);
        setFlightNumber(result.flightNumber || "");
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load seat map."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadSeats();

    return () => {
      active = false;
    };
  }, []);

  const handleSeatSelection = (seat: FlightSeat) => {
    if (seat.status !== "available") return;

    setSelectedSeat((previous) =>
      previous === seat.seatNumber ? "" : seat.seatNumber
    );

    setError("");
    setMessage("");
  };

  const handleContinue = async () => {
    if (!selectedSeat) {
      setError("Please select one seat to continue.");
      return;
    }

    try {
      setLocking(true);
      setError("");
      setMessage("");

      const result = await lockFlightSeats(
        flightId,
        cabinClass,
        [selectedSeat]
      );

      localStorage.setItem(
        "skyroute-selected-seats",
        JSON.stringify(result.lockedSeats)
      );

      localStorage.setItem(
        "skyroute-seat-lock-expires-at",
        result.expiresAt
      );

      setMessage("Seat locked successfully.");

      navigate("/passengers");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to lock selected seat."
      );

     
      try {
        const updated = await getFlightSeatMap(
          flightId,
          cabinClass
        );

        setSeats(updated.seats);
        setSelectedSeat("");
      } catch {
    
      }
    } finally {
      setLocking(false);
    }
  };

  const availableCount = seats.filter(
    (seat) => seat.status === "available"
  ).length;

  const selectedSeatDetails = seats.find(
  (seat) => seat.seatNumber === selectedSeat
);

const getSeatPosition = (seatNumber: string) => {
  const column = seatNumber.slice(-1);

  if (column === "A" || column === "F") {
    return "Window Seat";
  }

  if (column === "B" || column === "E") {
    return "Middle Seat";
  }

  return "Aisle Seat";
};

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="page">
          <p>Loading seat map...</p>
        </main>
        <Footer />
      </>
    );
  }

  if (error && !flightId) {
    return (
      <>
        <Navbar />
        <main className="page">
          <h2>Unable to select seats</h2>
          <p>{error}</p>
          <button
            className="button"
            onClick={() => navigate("/search")}
          >
            Search flights
          </button>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="page seat-page">
        <div className="eyebrow">STEP 1 OF 3</div>

        <h1>
          Select your <span>seat.</span>
        </h1>

        <p className="subheading">
          Choose your preferred seat before entering passenger details.
        </p>

        <section className="panel seat-panel">
          <div className="seat-flight-info">
            <div>
              <h3>
                {flightNumber || "Selected Flight"}
              </h3>
              <p>
                Cabin:{" "}
                {cabinClass.replace("_", " ").toUpperCase()}
              </p>
            </div>

            <div className="seat-availability">
              {availableCount} seats available
            </div>
          </div>

          <div className="seat-legend">
            <span>
              <i className="seat-dot available-dot" />
              Available
            </span>

            <span>
              <i className="seat-dot selected-dot" />
              Selected
            </span>

            <span>
              <i className="seat-dot unavailable-dot" />
              Locked / Booked
            </span>
          </div>

          <div className="aircraft-label">
            <div className="cockpit">FRONT OF AIRCRAFT</div>
          </div>

        
<div className="seat-grid">
  {Array.from(
    { length: Math.ceil(seats.length / 6) },
    (_, rowIndex) => {
      const rowSeats = seats.slice(
        rowIndex * 6,
        rowIndex * 6 + 6
      );

      return (
        <div className="seat-row" key={rowIndex}>
          {rowSeats.slice(0, 3).map((seat) => {
            const isSelected =
              selectedSeat === seat.seatNumber;

            const isAvailable =
              seat.status === "available";

            return (
              <button
                key={seat._id}
                type="button"
className={[
  "seat",
  isAvailable
    ? "seat-available"
    : "seat-unavailable",
  isSelected ? "seat-selected" : "",
  ["A", "F"].includes(seat.seatNumber.slice(-1))
    ? "seat-window"
    : ["B", "E"].includes(seat.seatNumber.slice(-1))
      ? "seat-middle"
      : "seat-aisle-position",
].join(" ")}
                disabled={!isAvailable || locking}
                onClick={() => handleSeatSelection(seat)}
                title={`${seat.seatNumber} - ${seat.status}`}
              >
                {seat.seatNumber}
              </button>
            );
          })}

          <div className="seat-aisle" aria-hidden="true" />

          {rowSeats.slice(3, 6).map((seat) => {
            const isSelected =
              selectedSeat === seat.seatNumber;

            const isAvailable =
              seat.status === "available";

            return (
              <button
                key={seat._id}
                type="button"
                className={[
                  "seat",
                  isAvailable
                    ? "seat-available"
                    : "seat-unavailable",
                  isSelected ? "seat-selected" : "",
                ].join(" ")}
                disabled={!isAvailable || locking}
                onClick={() => handleSeatSelection(seat)}
                title={`${seat.seatNumber} - ${seat.status}`}
              >
                {seat.seatNumber}
              </button>
            );
          })}
        </div>
      );
    }
  )}
</div>


          {seats.length === 0 && (
            <p className="seat-empty">
              No seats are available in this cabin.
            </p>
          )}


<div className="seat-selection-info">
  <div className="seat-selection-heading">
    <span>Selected seat</span>
    <strong>{selectedSeat || "None"}</strong>
  </div>

  {selectedSeatDetails && (
    <div className="selected-seat-details">
      <div>
        <span>Seat number</span>
        <strong>{selectedSeatDetails.seatNumber}</strong>
      </div>

      <div>
        <span>Position</span>
        <strong>
          {getSeatPosition(selectedSeatDetails.seatNumber)}
        </strong>
      </div>

      <div>
        <span>Cabin class</span>
        <strong>
          {cabinClass.replace("_", " ").toUpperCase()}
        </strong>
      </div>

      <div>
        <span>Lock duration</span>
        <strong>10 minutes</strong>
      </div>
    </div>
  )}
</div>




          {error && (
            <p className="seat-error">{error}</p>
          )}

          {message && (
            <p className="seat-success">{message}</p>
          )}

          <button
            type="button"
            className="button full"
            disabled={!selectedSeat || locking}
            onClick={handleContinue}
          >
            {locking
              ? "Locking your seat..."
              : "Lock seat & continue"}
          </button>

          <p className="seat-note">
            Your selected seat will be held for 10 minutes.
            Complete your booking before the lock expires.
          </p>
        </section>
      </main>

      <Footer />
    </>
  );
}
