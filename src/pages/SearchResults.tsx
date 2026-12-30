
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import FlightFilters from '../components/FlightFilters';
import FlightCard from '../components/FlightCard';
import { searchFlights } from '../services/flightService';
import type { Flight } from '../types';
import './SearchResults.css';

function getDefaultDepartureDate(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const year = Number(parts.find((p) => p.type === 'year')?.value);
  const month = Number(parts.find((p) => p.type === 'month')?.value);
  const day = Number(parts.find((p) => p.type === 'day')?.value);

  return new Date(Date.UTC(year, month - 1, day + 1))
    .toISOString()
    .slice(0, 10);
}

function getMinutes(value: string): number {
  if (!value) return 0;

  const hours = value.match(/(\d+)\s*h/i);
  const minutes = value.match(/(\d+)\s*m/i);

  if (hours || minutes) {
    return Number(hours?.[1] || 0) * 60 +
      Number(minutes?.[1] || 0);
  }

  const numeric = Number(value);
  if (Number.isFinite(numeric)) return numeric;

  return 0;
}

function getTimeInMinutes(value: string): number {
  if (!value) return 0;

  const date = new Date(value);

  if (!Number.isNaN(date.getTime())) {
    return date.getHours() * 60 + date.getMinutes();
  }

  const match = value.match(/(\d{1,2}):(\d{2})\s*([ap]m)?/i);

  if (match) {
    const half = match[3]?.toLowerCase();
    let hour = Number(match[1]);
    if (half) hour = (hour % 12) + (half === 'pm' ? 12 : 0);

    return hour * 60 + Number(match[2]);
  }

  return 0;
}

function matchesTimeSlot(value: string, slot: string): boolean {
  const minutes = getTimeInMinutes(value);
  const hour = Math.floor(minutes / 60);

  switch (slot) {
    case 'early-morning':
      return hour >= 0 && hour < 6;
    case 'morning':
      return hour >= 6 && hour < 12;
    case 'afternoon':
      return hour >= 12 && hour < 18;
    case 'night':
      return hour >= 18 && hour < 24;
    default:
      return true;
  }
}

export default function SearchResults() {
  const [p] = useSearchParams();

  const [stops, setStops] = useState('all');
  const [sort, setSort] = useState('recommended');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 0]);
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
  const [departureTimes, setDepartureTimes] = useState<string[]>([]);
  const [arrivalTimes, setArrivalTimes] = useState<string[]>([]);
  const [maxDuration, setMaxDuration] = useState<number | null>(null);
  const [cabinBaggageMin, setCabinBaggageMin] = useState<number | null>(null);
  const [checkInBaggageMin, setCheckInBaggageMin] = useState<number | null>(null);

  const [refundable, setRefundable] = useState(false);
  const [freeCancellation, setFreeCancellation] = useState(false);
  const [freeSeatSelection, setFreeSeatSelection] = useState(false);
  const [mealIncluded, setMealIncluded] = useState(false);

  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const from = p.get('from') || 'DEL';
  const to = p.get('to') || 'BOM';
  const date = p.get('date') || getDefaultDepartureDate();
  const passengers = Number(p.get('passengers') || 1);

  useEffect(() => {
    let cancelled = false;

    async function loadFlights() {
      if (!date) {
        setError('Please select a departure date and search again.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        const result = await searchFlights({
          origin: from,
          destination: to,
          departureDate: date,
          passengers,
          travelClass: 'economy',
        });

        if (!cancelled) {
          setFlights(result);

          const prices = result.map((flight) => flight.price);
          const min = prices.length ? Math.min(...prices) : 0;
          const max = prices.length ? Math.max(...prices) : 0;

          setPriceRange([min, max]);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Unable to load flights'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadFlights();

    return () => {
      cancelled = true;
    };
  }, [from, to, date, passengers]);

  const airlineOptions = useMemo(
    () => [...new Set(flights.map((flight) => flight.airline).filter(Boolean))].sort(),
    [flights]
  );

  const minPrice = flights.length
    ? Math.min(...flights.map((flight) => flight.price))
    : 0;

  const maxPrice = flights.length
    ? Math.max(...flights.map((flight) => flight.price))
    : 0;

  const list = useMemo(() => {
    let result = [...flights];

    if (stops === 'nonstop') {
      result = result.filter((flight) =>
        /non.stop|direct/i.test(String(flight.stops)) ||
        Number(flight.stops) === 0
      );
    }

    if (stops === 'one-stop') {
      result = result.filter((flight) =>
        /1\s*stop/i.test(String(flight.stops)) ||
        Number(flight.stops) === 1
      );
    }

    if (stops === 'two-plus') {
      result = result.filter((flight) => {
        const value = String(flight.stops);
        const count = Number(value.match(/\d+/)?.[0] || 0);
        return !/non.stop|direct/i.test(value) && count >= 2;
      });
    }

    result = result.filter(
      (flight) =>
        flight.price >= priceRange[0] &&
        flight.price <= priceRange[1]
    );

    if (selectedAirlines.length > 0) {
      result = result.filter((flight) =>
        selectedAirlines.includes(flight.airline)
      );
    }

    if (departureTimes.length > 0) {
      result = result.filter((flight) =>
        departureTimes.some((slot) =>
          matchesTimeSlot(flight.depart, slot)
        )
      );
    }

    if (arrivalTimes.length > 0) {
      result = result.filter((flight) =>
        arrivalTimes.some((slot) =>
          matchesTimeSlot(flight.arrive, slot)
        )
      );
    }

    if (maxDuration !== null) {
      result = result.filter(
        (flight) => getMinutes(flight.duration) <= maxDuration * 60
      );
    }
    
    if (cabinBaggageMin !== null) {
      result = result.filter(
        (flight) =>
          flight.baggage != null &&
          flight.baggage.cabinBaggageKg >= cabinBaggageMin
      );
    }

    
    if (checkInBaggageMin !== null) {
      result = result.filter(
        (flight) =>
          flight.baggage != null &&
          flight.baggage.checkInBaggageKg >= checkInBaggageMin
      );
    }

    
    if (refundable) {
      result = result.filter(
        (flight) => flight.farePolicy?.refundable === true
      );
    }

   
    if (freeCancellation) {
      result = result.filter(
        (flight) => flight.farePolicy?.freeCancellation === true
      );
    }

   
    if (freeSeatSelection) {
      result = result.filter(
        (flight) => flight.farePolicy?.freeSeatSelection === true
      );
    }

   
    if (mealIncluded) {
      result = result.filter(
        (flight) => flight.farePolicy?.mealIncluded === true
      );
    }
    switch (sort) {
      case 'price-low':
      case 'price':
        result.sort((a, b) => a.price - b.price);
        break;

      case 'price-high':
        result.sort((a, b) => b.price - a.price);
        break;

      case 'duration':
        result.sort(
          (a, b) => getMinutes(a.duration) - getMinutes(b.duration)
        );
        break;

      case 'departure-early':
        result.sort(
          (a, b) => getTimeInMinutes(a.depart) - getTimeInMinutes(b.depart)
        );
        break;

      case 'departure-late':
        result.sort(
          (a, b) => getTimeInMinutes(b.depart) - getTimeInMinutes(a.depart)
        );
        break;

      case 'arrival-early':
        result.sort(
          (a, b) => getTimeInMinutes(a.arrive) - getTimeInMinutes(b.arrive)
        );
        break;

      case 'arrival-late':
        result.sort(
          (a, b) => getTimeInMinutes(b.arrive) - getTimeInMinutes(a.arrive)
        );
        break;

      case 'recommended': {
  const maxPrice = Math.max(...result.map((f) => f.price), 1);
  const maxDuration = Math.max(
    ...result.map((f) => getMinutes(f.duration)),
    1
  );

  const getScore = (flight: Flight) => {
    const priceScore = flight.price / maxPrice;
    const durationScore = getMinutes(flight.duration) / maxDuration;

    return priceScore * 0.7 + durationScore * 0.3;
  };

  result.sort((a, b) => getScore(a) - getScore(b));
  break;
}

default:
  break;
    }

    return result;
  }, [
    flights,
    stops,
    sort,
    priceRange,
    selectedAirlines,
    departureTimes,
    arrivalTimes,
    maxDuration,
    cabinBaggageMin,
    checkInBaggageMin,
    refundable,
    freeCancellation,
    freeSeatSelection,
    mealIncluded,
  ]);
  const cheapestFlightId = useMemo(() => {
  if (!list.length) return null;

  return list.reduce((cheapest, current) =>
    current.price < cheapest.price ? current : cheapest
  ).id;
}, [list]);

  return (
    <>
      <Navbar />

      <main className="page">
        <div className="breadcrumb">
          <Link to="/">Home</Link> / Flight results
        </div>

        <div className="page-heading">
          <div>
            <div className="eyebrow">YOUR SEARCH RESULTS</div>
            <h1>
              {from} <span>→</span> {to}
            </h1>
            <p>Available flights · {date}</p>
          </div>

          <Link
            className="outline-button"
            to={`/?from=${from}&to=${to}&date=${date}&passengers=${passengers}`}
          >
            Edit search
          </Link>
        </div>

        <div className="results-layout">
          <FlightFilters
            airlines={airlineOptions}
            minPrice={minPrice}
            maxPrice={maxPrice}
            onStops={setStops}
            onSort={setSort}
            onPriceRange={(min, max) => setPriceRange([min, max])}
            onAirlines={setSelectedAirlines}
            onDepartureTime={setDepartureTimes}
            onArrivalTime={setArrivalTimes}
            onMaxDuration={setMaxDuration}
                        onCabinBaggageMin={setCabinBaggageMin}
            onCheckInBaggageMin={setCheckInBaggageMin}
            onRefundable={setRefundable}
            onFreeCancellation={setFreeCancellation}
            onFreeSeatSelection={setFreeSeatSelection}
            onMealIncluded={setMealIncluded}
          />

          <section>
            {loading ? (
              <p className="result-count">Loading flights...</p>
            ) : error ? (
              <p className="result-count">{error}</p>
            ) : (
              <>
<div className="flight-results-toolbar">
  <div className="flight-results-info">
    <b>{list.length} flights</b>
    <span> found for your journey</span>
  </div>

  <div className="smart-sort-bar">
    <button
      type="button"
      className={sort === 'recommended' ? 'active' : ''}
      onClick={() => setSort('recommended')}
    >
      <span>✦</span> Recommended
    </button>

    <button
      type="button"
      className={sort === 'price-low' ? 'active' : ''}
      onClick={() => setSort('price-low')}
    >
      ₹ Cheapest
    </button>

    <button
      type="button"
      className={sort === 'duration' ? 'active' : ''}
      onClick={() => setSort('duration')}
    >
      ◷ Fastest
    </button>
  </div>
</div>

                {list.length > 0 ? (
list.map((flight) => (
  <FlightCard
    flight={flight}
    key={flight.id}
    isCheapest={flight.id === cheapestFlightId}
  />
))
                ) : (
                  <p className="result-count">
                    No flights match your selected filters. Try resetting your filters.
                  </p>
                )}
              </>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}
