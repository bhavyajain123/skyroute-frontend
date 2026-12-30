
import './SearchForm.css';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Search,
  CalendarDays,
  Users,
  ChevronLeft,
  ChevronRight,
  X,
  Loader2,
} from 'lucide-react';
import {
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { airports } from '../data';
import AirportAutocomplete from './AirportAutocomplete';
import { getAirportByIataCode } from '../services/airportService';

interface AvailableDate {
  date: string;
  availableFlights: number;
  lowestPrice: number;
}

interface AvailabilityResponse {
  success: boolean;
  data?: {
    dates: AvailableDate[];
  };
  message?: string;
}

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

function getToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function getTomorrow() {
  const day = new Date();
  day.setDate(day.getDate() + 1);

  return [
    day.getFullYear(),
    String(day.getMonth() + 1).padStart(2, '0'),
    String(day.getDate()).padStart(2, '0'),
  ].join('-');
}

function formatMonth(month: string) {
  const [year, monthNumber] = month.split('-').map(Number);

  return new Date(year, monthNumber - 1, 1).toLocaleDateString(
    'en-IN',
    {
      month: 'long',
      year: 'numeric',
    }
  );
}

export default function SearchForm() {
  const [searchParams] = useSearchParams();

  const [from, setFrom] = useState(airports[0]);
  const [to, setTo] = useState(airports[1]);
  const [date, setDate] = useState(getTomorrow);
  const [round, setRound] = useState(false);
  const [count, setCount] = useState(1);

  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(date.slice(0, 7));
  const [availableDates, setAvailableDates] = useState<AvailableDate[]>([]);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState('');

  const nav = useNavigate();

  useEffect(() => {
    const loadAirport = (code: string, apply: typeof setFrom) =>
      getAirportByIataCode(code)
        .then((airport) =>
          apply({ code: airport.iataCode, city: airport.city, name: airport.name })
        )
        .catch(() => {});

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

      if (selectedOrigin) setFrom(selectedOrigin);
      else loadAirport(originCode, setFrom);
    }

    if (destinationCode) {
      const selectedDestination = airports.find(
        (airport) =>
          airport.code.toUpperCase() === destinationCode.toUpperCase()
      );

      if (selectedDestination) setTo(selectedDestination);
      else loadAirport(destinationCode, setTo);
    }

    if (departureDate) {
      setDate(departureDate);
      setCalendarMonth(departureDate.slice(0, 7));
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

  // Fetch availability whenever route, month or passengers change.
  useEffect(() => {
    if (
      !from?.code ||
      !to?.code ||
      from.code === to.code ||
      !calendarMonth
    ) {
      setAvailableDates([]);
      return;
    }

    const controller = new AbortController();

    async function fetchAvailability() {
      setLoadingAvailability(true);
      setAvailabilityError('');

      try {
        const params = new URLSearchParams({
          origin: from.code,
          destination: to.code,
          month: calendarMonth,
          passengers: String(count),
          travelClass: 'economy',
        });

        const response = await fetch(
          `${API_URL}/flights/availability?${params.toString()}`,
          { signal: controller.signal }
        );

        const result: AvailabilityResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || 'Unable to load flight availability.'
          );
        }

        setAvailableDates(result.data?.dates || []);
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          return;
        }

        setAvailableDates([]);
        setAvailabilityError(
          error instanceof Error
            ? error.message
            : 'Unable to load availability.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoadingAvailability(false);
        }
      }
    }

    fetchAvailability();

    return () => controller.abort();
  }, [from.code, to.code, calendarMonth, count]);

  const availabilityMap = useMemo(() => {
    return new Map(
      availableDates.map((item) => [item.date, item])
    );
  }, [availableDates]);

  const calendarDays = useMemo(() => {
    const [year, month] = calendarMonth.split('-').map(Number);

    const firstDay = new Date(year, month - 1, 1).getDay();
    const totalDays = new Date(year, month, 0).getDate();

    return [
      ...Array(firstDay).fill(null),
      ...Array.from({ length: totalDays }, (_, index) => index + 1),
    ];
  }, [calendarMonth]);

  const today = getToday();

  function changeMonth(direction: number) {
    const [year, month] = calendarMonth.split('-').map(Number);
    const nextDate = new Date(year, month - 1 + direction, 1);

    const nextMonth = [
      nextDate.getFullYear(),
      String(nextDate.getMonth() + 1).padStart(2, '0'),
    ].join('-');

    const currentMonth = today.slice(0, 7);

    if (nextMonth < currentMonth) return;

    setCalendarMonth(nextMonth);
  }

  function selectDate(selectedDate: string) {
    setDate(selectedDate);
    setCalendarOpen(false);
  }

  return (
    <form
      className="search-panel"
      onSubmit={(e) => {
        e.preventDefault();

        if (!date || from.code === to.code) return;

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

        <div className="field calendar-field">
          <span>
            <CalendarDays size={14} /> Departure
          </span>

          <button
            type="button"
            className="calendar-trigger"
            onClick={() => setCalendarOpen(!calendarOpen)}
          >
            <strong>{date}</strong>
            <CalendarDays size={17} />
          </button>

          {calendarOpen && (
            <div className="availability-calendar">
              <div className="availability-header">
                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  disabled={
                    calendarMonth <= today.slice(0, 7)
                  }
                  aria-label="Previous month"
                >
                  <ChevronLeft size={19} />
                </button>

                <strong>{formatMonth(calendarMonth)}</strong>

                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  aria-label="Next month"
                >
                  <ChevronRight size={19} />
                </button>

                <button
                  type="button"
                  className="calendar-close"
                  onClick={() => setCalendarOpen(false)}
                  aria-label="Close calendar"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="availability-route">
                {from.code} → {to.code}
                <span>Economy · {count} traveller(s)</span>
              </div>

              <div className="availability-weekdays">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(
                  (day) => (
                    <span key={day}>{day}</span>
                  )
                )}
              </div>

              <div className="availability-days">
                {calendarDays.map((day, index) => {
                  if (!day) {
                    return (
                      <div
                        className="availability-empty"
                        key={`empty-${index}`}
                      />
                    );
                  }

                  const dayString = String(day).padStart(2, '0');
                  const selectedDate = `${calendarMonth}-${dayString}`;
                  const availability = availabilityMap.get(selectedDate);

                  const isPast = selectedDate < today;
                  const isAvailable = Boolean(availability) && !isPast;
                  const isSelected = date === selectedDate;

                  return (
                    <button
                      type="button"
                      key={selectedDate}
                      disabled={!isAvailable || loadingAvailability}
                      className={[
                        'availability-day',
                        isAvailable ? 'available' : 'unavailable',
                        isSelected ? 'selected' : '',
                      ].join(' ')}
                      onClick={() => selectDate(selectedDate)}
                    >
                      <strong>{day}</strong>

                      {availability && (
                        <>
                          <small>
                            ₹{availability.lowestPrice.toLocaleString('en-IN')}
                          </small>
                          <small>
                            {availability.availableFlights} flights
                          </small>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>

              {loadingAvailability && (
                <div className="calendar-message">
                  <Loader2 size={17} className="calendar-loader" />
                  Loading flight availability...
                </div>
              )}

              {!loadingAvailability && availabilityError && (
                <div className="calendar-error">
                  {availabilityError}
                </div>
              )}

              {!loadingAvailability &&
                !availabilityError &&
                availableDates.length === 0 && (
                  <div className="calendar-message">
                    No flights available for this month.
                  </div>
                )}

              <div className="availability-legend">
                <span>
                  <i className="legend-dot green" /> Available
                </span>
                <span>
                  <i className="legend-dot grey" /> Unavailable
                </span>
              </div>
            </div>
          )}
        </div>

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
