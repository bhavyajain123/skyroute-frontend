
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import BookingSummary from "../components/BookingSummary";

import type { Flight } from "../types";
import {
  getFlightDetails,
  type FlightDetailsData
} from "../services/flightService";
import {
  getPassengers,
  addPassenger,
  editPassenger,
  removePassenger,
} from '../services/passengerService';

import type { PassengerInput } from '../services/passengerService';

import "./Details.css";

type PassengerForm = {
  first: string;
  last: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
};

export default function PassengerDetails() {
  const nav = useNavigate();

  const [flight, setFlight] = useState<Flight | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savedPassengers, setSavedPassengers] = useState<any[]>([]);
const [selectedPassengerId, setSelectedPassengerId] = useState('');
const [passengerLoading, setPassengerLoading] = useState(false);
const [passengerMessage, setPassengerMessage] = useState('');
const [editingPassengerId, setEditingPassengerId] = useState('');
const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
const [seatLockExpired, setSeatLockExpired] = useState(false);

  const [data, setData] = useState<PassengerForm>({
    first: "",
    last: "",
    email: "",
    phone: "",
    dob: "",
    gender: ""
  });

  useEffect(() => {
    const flightId = localStorage.getItem("skyroute-selected-flight");
    const cabinClass = localStorage.getItem("skyroute-selected-cabin");

    if (!flightId) {
      setError("Please select a flight before entering passenger details.");
      setLoading(false);
      return;
    }

    let active = true;

    async function loadSelectedFlight() {
      try {
        const result: FlightDetailsData =
          await getFlightDetails(flightId!);

        const selectedCabin = result.cabinClasses.find(
          (item) => item.class === cabinClass
        );

        if (!selectedCabin) {
          throw new Error("Selected cabin class is unavailable.");
        }

        if (selectedCabin.availableSeats < 1) {
          throw new Error("No seats are available in this cabin class.");
        }

        if (!["scheduled", "delayed"].includes(result.status)) {
          throw new Error("This flight is currently unavailable for booking.");
        }

        const selectedFare = String(selectedCabin.price);

        localStorage.setItem("skyroute-selected-fare", selectedFare);

        const mappedFlight: Flight = {
          id: result.id,
          airline: result.airline.name || "Unknown Airline",
          code: result.flightNumber,

          from: {
            code: result.departure.airportCode || "",
            city: result.departure.city || "",
            name: result.departure.airportName || ""
          },

          to: {
            code: result.arrival.airportCode || "",
            city: result.arrival.city || "",
            name: result.arrival.airportName || ""
          },

          depart: new Date(result.departure.time).toLocaleTimeString(
            "en-IN",
            {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
              timeZone: "Asia/Kolkata"
            }
          ),

          arrive: new Date(result.arrival.time).toLocaleTimeString(
            "en-IN",
            {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
              timeZone: "Asia/Kolkata"
            }
          ),

          duration: `${Math.floor(result.durationMinutes / 60)}h ${
            result.durationMinutes % 60
          }m`,

          stops:
            result.stops === 0
              ? "Non-stop"
              : `${result.stops} stops`,

          price: selectedCabin.price
        };

        if (active) {
          setFlight(mappedFlight);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load selected flight."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadSelectedFlight();

    return () => {
      active = false;
    };
  }, []);


  useEffect(() => {
  const loadPassengers = async () => {
    try {
      setPassengerLoading(true);
      const passengers = await getPassengers();
      setSavedPassengers(passengers);
    } catch (err) {
      console.error('Unable to load saved passengers:', err);
    } finally {
      setPassengerLoading(false);
    }
  };

  loadPassengers();
}, []);

useEffect(() => {
  const expiryValue = localStorage.getItem(
    "skyroute-seat-lock-expires-at"
  );

  if (!expiryValue) {
    setSeatLockExpired(true);
    return;
  }

  const expiryTime = new Date(expiryValue).getTime();

  if (Number.isNaN(expiryTime)) {
    setSeatLockExpired(true);
    return;
  }

  const updateCountdown = () => {
    const remaining = Math.max(
      0,
      Math.ceil((expiryTime - Date.now()) / 1000)
    );

    setSecondsLeft(remaining);

    if (remaining <= 0) {
      setSeatLockExpired(true);

      localStorage.removeItem("skyroute-selected-seats");
      localStorage.removeItem("skyroute-seat-lock-expires-at");

      return true;
    }

    return false;
  };

  if (updateCountdown()) return;

  const interval = window.setInterval(() => {
    if (updateCountdown()) {
      window.clearInterval(interval);
    }
  }, 1000);

  return () => window.clearInterval(interval);
}, []);

const formatCountdown = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
};

  const change = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  };

  const selectSavedPassenger = (id: string) => {
  setSelectedPassengerId(id);

  const passenger = savedPassengers.find(
    (item: any) => item._id === id
  );

  if (!passenger) return;

  setData({
    first: passenger.firstName,
    last: passenger.lastName,
    email: passenger.email,
    phone: passenger.phone,
    dob: new Date(passenger.dateOfBirth)
      .toISOString()
      .slice(0, 10),
    gender: passenger.gender,
  });
};

const savePassenger = async () => {
  try {
    setPassengerMessage('');

    const input: PassengerInput = {
      firstName: data.first.trim(),
      lastName: data.last.trim(),
      email: data.email.trim().toLowerCase(),
      phone: data.phone.trim(),
      dateOfBirth: data.dob,
      gender: data.gender as 'male' | 'female' | 'other',
    };

   
    if (editingPassengerId) {
      await editPassenger(editingPassengerId, input);

      setPassengerMessage('Passenger updated successfully.');
      setEditingPassengerId('');
    } 

    
    else {
      const passengers = await getPassengers();

    
      const existingPassenger = passengers.find(
        (passenger: any) =>
          passenger.email?.trim().toLowerCase() === input.email &&
          passenger.phone?.trim() === input.phone
      );

      if (existingPassenger) {
        setSelectedPassengerId(existingPassenger._id);

        setPassengerMessage(
          'This passenger is already saved. Existing passenger selected.'
        );

        const updatedPassengers = await getPassengers();
        setSavedPassengers(updatedPassengers);

        return;
      }

      const created = await addPassenger(input);

      setSelectedPassengerId(created._id);
      setPassengerMessage('Passenger saved successfully.');
    }

   
    const updatedPassengers = await getPassengers();
    setSavedPassengers(updatedPassengers);

  } catch (err) {
    setPassengerMessage(
      err instanceof Error
        ? err.message
        : 'Unable to save passenger.'
    );
  }
};

const startEditingPassenger = () => {
  if (!selectedPassengerId) return;

  setEditingPassengerId(selectedPassengerId);
  setPassengerMessage('');
};

const deleteSavedPassenger = async () => {
  if (!selectedPassengerId) return;

  if (!window.confirm('Delete this saved passenger?')) return;

  try {
    await removePassenger(selectedPassengerId);

    setSavedPassengers((previous) =>
      previous.filter((p) => p._id !== selectedPassengerId)
    );

    setSelectedPassengerId('');
    setEditingPassengerId('');
    setData({
      first: '',
      last: '',
      email: '',
      phone: '',
      dob: '',
      gender: '',
    });

    setPassengerMessage('Passenger deleted successfully.');
  } catch (err) {
    setPassengerMessage(
      err instanceof Error ? err.message : 'Unable to delete passenger.'
    );
  }
};

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="page">
          <p>Loading selected flight...</p>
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
          <h2>Unable to continue booking</h2>
          <p>{error || "Flight not found."}</p>
          <button
            className="button"
            onClick={() => nav("/search")}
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

      <main className="page">
        <div className="eyebrow">STEP 1 OF 2</div>

        <h1>
          Who's <span>travelling?</span>
        </h1>

        <p className="subheading">
          Add passenger details exactly as they appear on your ID.
        </p>
        {seatLockExpired ? (
  <div className="seat-lock-expired">
    Your seat lock has expired. Please select your seat again.
    <button
      type="button"
      className="button"
      onClick={() => nav("/seats")}
    >
      Select seat again
    </button>
  </div>
) : (
  <div className="seat-lock-timer">
    <div>
      <span>Seat reservation expires in</span>
      <strong
        className={
          secondsLeft !== null && secondsLeft <= 120
            ? "timer-warning"
            : ""
        }
      >
        {secondsLeft !== null
          ? formatCountdown(secondsLeft)
          : "--:--"}
      </strong>
    </div>

    <p>
      Your selected seat is temporarily reserved for you.
    </p>
  </div>
)}

        <div className="detail-layout">
          <form
            className="panel passenger-form"
onSubmit={async (e) => {
  e.preventDefault();

  if (seatLockExpired) {
  setError("Your seat reservation has expired. Please select a seat again.");
  return;
}

  if (editingPassengerId) {
    await savePassenger();
    return;
  }

  if (selectedPassengerId) {
    localStorage.setItem(
      'skyroute-selected-passenger-id',
      selectedPassengerId
    );
  } else {
    localStorage.removeItem('skyroute-selected-passenger-id');
    localStorage.removeItem('skyroute-pending-booking');
  }

  localStorage.setItem(
    'skyroute-passenger',
    JSON.stringify(data)
  );

  nav('/payment');
}}
          >
            <h3>Passenger 1 · Adult</h3>

            <label>
  Select saved passenger

<select
  className="passenger-select"
  value={selectedPassengerId}
  onChange={(e) => selectSavedPassenger(e.target.value)}
>
  <option value="">Add new passenger</option>

  {savedPassengers.map((passenger) => (
    <option key={passenger._id} value={passenger._id}>
      {passenger.firstName} {passenger.lastName} — {passenger.email}
    </option>
  ))}
</select>
</label>

{selectedPassengerId && (
  <div>
<div className="passenger-actions">
  <button
    type="button"
    className="passenger-edit-btn"
    onClick={startEditingPassenger}
  >
    Edit passenger
  </button>

  <button
    type="button"
    className="passenger-delete-btn"
    onClick={deleteSavedPassenger}
  >
    Delete passenger
  </button>
</div>
  </div>
)}

{passengerMessage && <p>{passengerMessage}</p>}

            <div className="form-grid">
              {[
                ["first", "First name", "text"],
                ["last", "Last name", "text"],
                ["email", "Email address", "email"],
                ["phone", "Mobile number", "tel"],
                ["dob", "Date of birth", "date"]
              ].map(([name, label, type]) => (
                <label key={name}>
                  {label}

                  <input
                    required
                    name={name}
                    type={type}
                    value={data[name as keyof PassengerForm]}
                    onChange={change}
                  />
                </label>
              ))}

              <label>
                Gender

                <select
                  required
                  name="gender"
                  value={data.gender}
                  onChange={change}
                >
                  <option value="">Select gender</option>
<option value="female">Female</option>
<option value="male">Male</option>
<option value="other">Other</option>
                </select>
              </label>
            </div>
            <button
  type="button"
  className="button"
  onClick={savePassenger}
>
  {editingPassengerId ? 'Update saved passenger' : 'Save passenger'}
</button>

            <p className="secure-note">
              Your personal details are used to manage this booking.
            </p>

<button
  type="submit"
  className="button full"
  disabled={seatLockExpired}
>
  Continue to payment
</button>
          </form>

          <BookingSummary flight={flight} />
        </div>
      </main>

      <Footer />
    </>
  );
}
