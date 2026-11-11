
import './SearchForm.css';
import { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Search,
  CalendarDays,
  Users,
} from 'lucide-react';
import {
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { airports } from '../data';
import AirportAutocomplete from './AirportAutocomplete';

export default function SearchForm() {
  const [searchParams] = useSearchParams();

  const [from, setFrom] = useState(airports[0]);
  const [to, setTo] = useState(airports[1]);
  const [date, setDate] = useState('2026-11-20');
  const [round, setRound] = useState(false);
  const [count, setCount] = useState(1);

  const nav = useNavigate();

useEffect(() => {
  const originCode =
    searchParams.get('from') || searchParams.get('origin');

  const destinationCode =
    searchParams.get('to') || searchParams.get('destination');

  const departureDate = searchParams.get('date');
  const passengers = searchParams.get('passengers');

  if (originCode) {
    const selectedOrigin = airports.find(
      (airport) =>
        airport.code.toUpperCase() === originCode.toUpperCase()
    );

    if (selectedOrigin) {
      setFrom(selectedOrigin);
    }
  }

  if (destinationCode) {
    const selectedDestination = airports.find(
      (airport) =>
        airport.code.toUpperCase() === destinationCode.toUpperCase()
    );

    if (selectedDestination) {
      setTo(selectedDestination);
    }
  }

  if (departureDate) {
    setDate(departureDate);
  }

  if (passengers) {
    const passengerCount = Number(passengers);

    if (
      Number.isInteger(passengerCount) &&
      passengerCount >= 1 &&
      passengerCount <= 9
    ) {
      setCount(passengerCount);
    }
  }
}, [searchParams]);

  return (
    <form
      className="search-panel"
      onSubmit={(e) => {
        e.preventDefault();

        nav(
          `/search?from=${from.code}&to=${to.code}&date=${date}&passengers=${count}`
        );
      }}
    >
      <div className="search-tabs">
        <button
          type="button"
          className={!round ? 'active' : ''}
          onClick={() => setRound(false)}
        >
          One way
        </button>

        <button
          type="button"
          className={round ? 'active' : ''}
          onClick={() => setRound(true)}
        >
          Round trip
        </button>

        <span>Flights · India & worldwide</span>
      </div>

      <div className="search-grid">
        <div className="route-fields">
          <AirportAutocomplete
            label="From"
            value={from}
            onChange={setFrom}
          />

          <button
            type="button"
            className="swap"
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
          >
            <ArrowLeftRight />
          </button>

          <AirportAutocomplete
            label="To"
            value={to}
            onChange={setTo}
          />
        </div>

        <label className="field">
          <span>
            <CalendarDays size={14} /> Departure
          </span>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>

        {round && (
          <label className="field">
            <span>Return</span>
            <input type="date" min={date} />
          </label>
        )}

        <label className="field">
          <span>
            <Users size={14} /> Travellers
          </span>

          <select
            value={count}
            onChange={(e) => setCount(+e.target.value)}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>

        <button className="button search-button" type="submit">
          <Search size={18} /> Search flights
        </button>
      </div>
    </form>
  );
}
