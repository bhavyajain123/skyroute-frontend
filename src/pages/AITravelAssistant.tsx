
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Send,
  Sparkles,
  Compass,
  Wallet,
  MapPin,
  LoaderCircle,
  Plane,
  Clock3,
  Armchair,
  ArrowRight,
} from 'lucide-react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  searchFlightsWithAI,
  type Flight,
} from '../services/aiService';
import './Assistant.css';

type Message = {
  role: 'assistant' | 'user';
  text: string;
  flights?: Flight[];
};

const initialMessage: Message = {
  role: 'assistant',
  text: "Hey, I'm Sky — your personal travel copilot. Tell me what kind of trip you have in mind, and we'll make a plan together.",
};

const suggestions = [
  {
    icon: Compass,
    label: 'Find a weekend escape',
    text: 'Suggest a weekend getaway from Delhi.',
  },
  {
    icon: Wallet,
    label: 'Travel on a budget',
    text: 'How can I find the cheapest flights?',
  },
  {
    icon: MapPin,
    label: 'Explore destinations',
    text: 'Suggest destinations for my next holiday.',
  },
];

type AirportInfo = {
  iataCode?: string;
  city?: string;
  name?: string;
};

type AirlineInfo = {
  name?: string;
  logo?: string;
};

function getAirportLabel(value: unknown, fallback: string) {
  if (typeof value === 'string') return value;

  if (value && typeof value === 'object') {
    const airport = value as AirportInfo;
    return airport.iataCode || airport.city || airport.name || fallback;
  }

  return fallback;
}

function getAirlineName(value: unknown) {
  if (typeof value === 'string') return value;

  if (value && typeof value === 'object') {
    return (value as AirlineInfo).name || 'Airline';
  }

  return 'Airline';
}

function formatFlightTime(value?: string) {
  if (!value) return '--:--';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '--:--';

  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  });
}

function formatFlightDate(value?: string) {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}


type FlightCardData = Flight & {
  departure?: {
    airportCode?: string;
    airportName?: string;
    city?: string;
    time?: string;
  };
  arrival?: {
    airportCode?: string;
    airportName?: string;
    city?: string;
    time?: string;
  };
  durationMinutes?: number;
  stops?: number;
  cabinClasses?: {
    class: string;
    price: number;
    availableSeats: number;
    totalSeats: number;
  }[];
};


function FlightCard({ flight }: { flight: Flight }) {
  const data = flight as FlightCardData;

  const departureAirport = (
    data.departureAirport || data.origin
  ) as AirportInfo | string | undefined;

  const arrivalAirport = (
    data.arrivalAirport || data.destination
  ) as AirportInfo | string | undefined;

  const departureTime =
    data.departure?.time || data.departureTime;

  const arrivalTime =
    data.arrival?.time || data.arrivalTime;

  const departureCode =
    data.departure?.airportCode ||
    (typeof departureAirport === 'object'
      ? departureAirport?.iataCode
      : undefined) ||
    'Origin';

  const arrivalCode =
    data.arrival?.airportCode ||
    (typeof arrivalAirport === 'object'
      ? arrivalAirport?.iataCode
      : undefined) ||
    'Destination';

  const departureCity =
    data.departure?.city ||
    (typeof departureAirport === 'object'
      ? departureAirport?.city || departureAirport?.name
      : undefined);

  const arrivalCity =
    data.arrival?.city ||
    (typeof arrivalAirport === 'object'
      ? arrivalAirport?.city || arrivalAirport?.name
      : undefined);

  const cabin =
    data.cabinClasses?.find(
      (item) => item.class.toLowerCase() === 'economy'
    ) ?? data.cabinClasses?.[0];

  const formatTime = (value?: string) => {
    if (!value) return '--:--';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '--:--';

    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    });
  };

  const duration = data.durationMinutes
    ? `${Math.floor(data.durationMinutes / 60)}h ${
        data.durationMinutes % 60
      }m`
    : 'Duration unavailable';

  return (
    <article className="ai-flight-card">
      <div className="ai-flight-top">
        <div className="ai-flight-airline">
          <div className="ai-flight-icon">
            <Plane size={19} />
          </div>

          <div>
            <strong>{getAirlineName(flight.airline)}</strong>
            <span>{flight.flightNumber || 'Flight'}</span>
          </div>
        </div>

        <span className="ai-flight-status">
          Scheduled
        </span>
      </div>

      <div className="ai-flight-route">
        <div className="ai-flight-location">
          <strong>{formatTime(departureTime)}</strong>
          <b>{departureCode}</b>
          <span>{departureCity || ''}</span>
        </div>

        <div className="ai-flight-duration">
          <span>{duration}</span>

          <div className="ai-flight-line">
            <span />
            <Plane size={17} />
          </div>

          <small>
            {data.stops === 0
              ? 'Non-stop'
              : `${data.stops ?? 0} stop(s)`}
          </small>
        </div>

        <div className="ai-flight-location ai-flight-destination">
          <strong>{formatTime(arrivalTime)}</strong>
          <b>{arrivalCode}</b>
          <span>{arrivalCity || ''}</span>
        </div>
      </div>

      <div className="ai-flight-bottom">
        <div className="ai-flight-price">
          <strong>
            {typeof cabin?.price === 'number'
              ? `₹${cabin.price.toLocaleString('en-IN')}`
              : typeof data.price === 'number'
                ? `₹${data.price.toLocaleString('en-IN')}`
                : 'Price unavailable'}
          </strong>

          <span>{cabin?.class || 'Economy'} · Per passenger</span>
        </div>

        <div className="ai-flight-seats">
          <Armchair size={17} />

          {typeof cabin?.availableSeats === 'number'
            ? `${cabin.availableSeats} seats available`
            : 'Seat details unavailable'}
        </div>
      </div>
      {(flight._id || flight.id) && (
  <div className="ai-flight-action">
    <Link
      to={`/flight/${flight._id || flight.id}`}
      className="button ai-flight-view-button"
    >
      View Flight
      <ArrowRight size={16} />
    </Link>
  </div>
)}

      
    </article>
  );
}



export default function AITravelAssistant() {
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [msgs, setMsgs] = useState<Message[]>([initialMessage]);

  const send = async (value: string = q) => {
    const message = value.trim();

    if (!message || loading) return;

    setMsgs((previous) => [
      ...previous,
      { role: 'user', text: message },
    ]);

    setQ('');
    setLoading(true);

    try {
      const result = await searchFlightsWithAI(
        message,
        msgs.slice(1).map(({ role, text }) => ({ role, text }))
      );

      const flights =
        result.data.status === 'success'
          ? result.data.data?.flights ?? []
          : [];

      const answer =
        result.data.message ||
        (flights.length > 0
          ? `I found ${flights.length} flight(s) for your journey.`
          : 'I could not find matching flights.');

      setMsgs((previous) => [
        ...previous,
        {
          role: 'assistant',
          text: answer,
          flights,
        },
      ]);
    } catch (error) {
      console.error('Sky AI error:', error);

      setMsgs((previous) => [
        ...previous,
        {
          role: 'assistant',
          text:
            error instanceof Error
              ? error.message
              : 'Sorry, I could not process your request. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    if (loading) return;

    setMsgs([
      {
        role: 'assistant',
        text: 'Fresh start! Where would you like to explore?',
      },
    ]);

    setQ('');
  };

  return (
    <>
      <Navbar />

      <main className="assistant-page">
        <div className="assistant-intro">
          <div className="eyebrow">
            <Sparkles />
            YOUR PERSONAL TRAVEL COPILOT
          </div>

          <h1>
            Where to <span>next?</span>
          </h1>

          <p>Dream it. Describe it. Let's plan it.</p>
        </div>

        <div className="assistant-layout">
          <aside className="assistant-sidebar">
            <div className="assistant-profile">
              <Bot />
              <b>Sky AI</b>
              <small>
                {loading ? 'Thinking...' : 'Ready to explore'}
              </small>
            </div>

            <h4>TRY ASKING</h4>

            {suggestions.map(({ icon: Icon, label, text }) => (
              <button
                type="button"
                onClick={() => send(text)}
                key={label}
                disabled={loading}
              >
                <Icon />
                {label}
              </button>
            ))}

            <p>
              Always verify live fares, schedules and entry
              requirements before departure.
            </p>
          </aside>

          <section className="assistant-chat">
            <header>
              Conversation

              <button
                type="button"
                onClick={startNewChat}
                disabled={loading}
              >
                New chat
              </button>
            </header>

            <div className="conversation" aria-live="polite">
              {msgs.map((message, index) => (
                <div className="message-group" key={index}>
                  <p className={message.role} style={{ whiteSpace: 'pre-line' }}>
                    {message.text}
                  </p>

                  {message.flights && message.flights.length > 0 && (
                    <div className="ai-flight-results">
                      <div className="ai-flight-results-heading">
                        <strong>
                          <Plane size={17} />
                          Available flights
                        </strong>
                        <span>
                          {message.flights.length} found
                        </span>
                      </div>

                      {message.flights.map((flight, flightIndex) => (
                        <FlightCard
                          key={flight._id || flight.id || `${flight.flightNumber}-${flightIndex}`}
                          flight={flight}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <p className="assistant">
                  <LoaderCircle className="ai-loading-icon" />
                  Sky is thinking...
                </p>
              )}
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                send();
              }}
            >
              <input
                value={q}
                onChange={(event) => setQ(event.target.value)}
                placeholder="Tell Sky what you're dreaming of..."
                disabled={loading}
              />

              <button
                type="submit"
                disabled={loading || !q.trim()}
                aria-label="Send message"
              >
                {loading ? (
                  <LoaderCircle className="ai-loading-icon" />
                ) : (
                  <Send />
                )}
              </button>
            </form>

            <small>
              Sky AI can make mistakes. Check important travel details.
            </small>
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}
