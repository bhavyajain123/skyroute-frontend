
import { useState, type FormEvent,type ReactNode} from "react";
import {
  Sparkles,
  Plane,
  MapPin,
  CalendarDays,
  Users,
  Wallet,
  Clock,
  Zap,
  Trophy,
  Bot,
  LoaderCircle,
  AlertCircle,
  ArrowRight,
  ArrowDownUp,
  Armchair,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  compareFlightsWithAI,
  type AICompareFlightsResponse,
  type AICompareFlight,
} from "../services/aiService";

import "./CompareFlights.css";

type TravelClass =
  | "economy"
  | "premium_economy"
  | "business"
  | "first";

const formatCurrency = (amount: unknown) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const getObject = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};

const getFlightName = (flight: AICompareFlight | null) => {
  if (!flight) return "No flight available";

  const airline = flight.airline;

  if (typeof airline === "string") return airline;

  const airlineObject = getObject(airline);
  return String(airlineObject.name || "Airline");
};

const getFlightPrice = (flight: AICompareFlight | null) => {
  if (!flight) return 0;

  const cabin = getObject(flight.cabinClass);
  return Number(flight.price ?? cabin.price ?? 0);
};

const getFlightDuration = (flight: AICompareFlight | null) => {
  if (!flight) return "N/A";

  const minutes = Number(flight.durationMinutes);

  if (!Number.isFinite(minutes) || minutes <= 0) {
    return "Not available";
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${hours}h ${remainingMinutes}m`;
};

const getFlightNumber = (flight: AICompareFlight | null) =>
  String(flight?.flightNumber || "Flight details");

const getAirportCode = (value: unknown) => {
  if (typeof value === "string") return value;

  const object = getObject(value);

  return String(
    object.airportCode ||
      object.code ||
      object.iataCode ||
      object.city ||
      "—"
  );
};

const getFlightRoute = (flight: AICompareFlight | null) => {
  if (!flight) return { from: "—", to: "—" };

  return {
    from: getAirportCode(flight.departure),
    to: getAirportCode(flight.arrival),
  };
};

const getFlightTime = (value: unknown) => {
  const object = getObject(value);
  const rawTime =
    typeof value === "string"
      ? value
      : String(object.time || object.departureTime || "");

  if (!rawTime) return "Time unavailable";

  const date = new Date(rawTime);

  if (Number.isNaN(date.getTime())) return rawTime;

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
};

function renderAIRecommendation(content: string): ReactNode {
  const lines = content.split(/\r?\n/);
  const elements: ReactNode[] = [];

  const renderBold = (text: string): ReactNode[] => {
    return text.split(/(\*\*.*?\*\*)/g).filter(Boolean).map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={index}>
            {part.slice(2, -2)}
          </strong>
        );
      }

      return <span key={index}>{part}</span>;
    });
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();

    if (!line) return;

   
    if (line.startsWith("#")) {
      const heading = line.replace(/^#{1,6}\s*/, "").replace(/\*\*/g, "");

      elements.push(
        <h4 className="compare-ai-subheading" key={index}>
          {heading}
        </h4>
      );
      return;
    }

    
    if (/^[-*]\s+/.test(line)) {
      const text = line.replace(/^[-*]\s+/, "");

      elements.push(
        <div className="compare-ai-bullet" key={index}>
          <span className="compare-ai-bullet-dot" />
          <span>{renderBold(text)}</span>
        </div>
      );
      return;
    }

    
    elements.push(
      <p className="compare-ai-paragraph" key={index}>
        {renderBold(line)}
      </p>
    );
  });

  return elements;
}

function FlightHighlight({
  title,
  description,
  flight,
  icon,
  type,
}: {
  title: string;
  description: string;
  flight: AICompareFlight | null;
  icon: ReactNode;
  type: string;
}) {
  const route = getFlightRoute(flight);

  return (
    <article className={`compare-highlight ${type}`}>
      <div className="compare-highlight-top">
        <div className="compare-highlight-icon">{icon}</div>
        <span>{title}</span>
      </div>

      {flight ? (
        <>
          <h3>{getFlightName(flight)}</h3>
          <p className="compare-flight-number">
            {getFlightNumber(flight)}
          </p>

          <div className="compare-highlight-route">
            <strong>{route.from}</strong>
            <ArrowRight size={17} />
            <strong>{route.to}</strong>
          </div>

          <div className="compare-highlight-bottom">
            <div>
              <span>Price</span>
              <strong>{formatCurrency(getFlightPrice(flight))}</strong>
            </div>
            <div>
              <span>Duration</span>
              <strong>{getFlightDuration(flight)}</strong>
            </div>
          </div>
        </>
      ) : (
        <p className="compare-no-flight">No matching flight found.</p>
      )}

      <p className="compare-highlight-description">{description}</p>
    </article>
  );
}

function FlightCard({ flight }: { flight: AICompareFlight }) {
  const route = getFlightRoute(flight);
  const departure = getObject(flight.departure);
  const arrival = getObject(flight.arrival);

  const departureTime = getFlightTime(
    departure.time || flight.departureTime
  );

  const arrivalTime = getFlightTime(
    arrival.time || flight.arrivalTime
  );

  const airlineObject = getObject(flight.airline);
  const logo = airlineObject.logo;

  return (
    <article className="compare-flight-card">
      <div className="compare-flight-main">
        <div className="compare-airline">
          {typeof logo === "string" && logo ? (
            <img src={logo} alt="Airline logo" />
          ) : (
            <div className="compare-airline-placeholder">
              <Plane size={20} />
            </div>
          )}

          <div>
            <h3>{getFlightName(flight)}</h3>
            <span>{getFlightNumber(flight)}</span>
          </div>
        </div>

        <div className="compare-flight-timing">
          <div>
            <strong>{departureTime}</strong>
            <span>{route.from}</span>
          </div>

          <div className="compare-flight-duration">
            <span>{getFlightDuration(flight)}</span>
            <div className="compare-flight-line">
              <span />
            </div>
            <small>
              {Number(flight.stops ?? 0) === 0
                ? "Non-stop"
                : `${flight.stops} stop(s)`}
            </small>
          </div>

          <div>
            <strong>{arrivalTime}</strong>
            <span>{route.to}</span>
          </div>
        </div>

        <div className="compare-flight-price">
          <strong>{formatCurrency(getFlightPrice(flight))}</strong>
          <span>Per passenger</span>
        </div>
      </div>
    </article>
  );
}

export default function CompareFlights() {
  const [origin, setOrigin] = useState("DEL");
  const [destination, setDestination] = useState("BOM");
  const [departureDate, setDepartureDate] = useState("");
  const [passengers, setPassengers] = useState(1);
  const [travelClass, setTravelClass] =
    useState<TravelClass>("economy");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] =
    useState<AICompareFlightsResponse["data"] | null>(null);

  const handleCompare = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (origin.trim().toUpperCase() === destination.trim().toUpperCase()) {
      setError("Origin and destination must be different.");
      return;
    }

    if (!departureDate) {
      setError("Please select your departure date.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await compareFlightsWithAI({
        origin: origin.trim().toUpperCase(),
        destination: destination.trim().toUpperCase(),
        departureDate,
        passengers,
        travelClass,
      });

      setResult(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to compare flights. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toLocaleDateString("en-CA");

  return (
    <>
      <Navbar />

      <main className="compare-page">
        <section className="compare-hero">
          <div className="compare-eyebrow">
            <Sparkles size={16} />
            SKYROUTE AI SMART COMPARISON
          </div>

          <h1>
            Find your perfect
            <span> flight.</span>
          </h1>

          <p>
            Compare flight prices, travel duration and value.
            Let Sky AI help you choose the right flight for your journey.
          </p>
        </section>

        <div className="compare-layout">
          <section className="compare-form-card">
            <div className="compare-section-heading">
              <div>
                <span className="compare-section-number">01</span>
                <h2>Search your journey</h2>
                <p>Enter your details to compare available flights.</p>
              </div>
              <Plane size={27} />
            </div>

            <form onSubmit={handleCompare}>
              <div className="compare-form-grid">
                <label className="compare-field">
                  <span>
                    <MapPin size={16} />
                    From (IATA code)
                  </span>
                  <input
                    value={origin}
                    onChange={(event) =>
                      setOrigin(event.target.value.toUpperCase())
                    }
                    placeholder="DEL"
                    minLength={3}
                    maxLength={3}
                    required
                  />
                </label>

                <label className="compare-field">
                  <span>
                    <MapPin size={16} />
                    To (IATA code)
                  </span>
                  <input
                    value={destination}
                    onChange={(event) =>
                      setDestination(event.target.value.toUpperCase())
                    }
                    placeholder="BOM"
                    minLength={3}
                    maxLength={3}
                    required
                  />
                </label>
              </div>

              <div className="compare-swap-note">
                <ArrowDownUp size={14} />
                Use 3-letter airport codes, for example DEL, BOM or BLR.
              </div>

              <div className="compare-form-grid compare-form-extra">
                <label className="compare-field">
                  <span>
                    <CalendarDays size={16} />
                    Departure date
                  </span>
                  <input
                    type="date"
                    value={departureDate}
                    min={today}
                    onChange={(event) =>
                      setDepartureDate(event.target.value)
                    }
                    required
                  />
                </label>

                <label className="compare-field">
                  <span>
                    <Users size={16} />
                    Passengers
                  </span>
                  <input
                    type="number"
                    min="1"
                    max="9"
                    value={passengers}
                    onChange={(event) =>
                      setPassengers(
                        Math.min(9, Math.max(1, Number(event.target.value)))
                      )
                    }
                    required
                  />
                </label>
              </div>

              <div className="compare-class-section">
                <h3>
                  <Armchair size={16} />
                  Travel class
                </h3>

                <select
                  value={travelClass}
                  onChange={(event) =>
                    setTravelClass(event.target.value as TravelClass)
                  }
                >
                  <option value="economy">Economy</option>
                  <option value="premium_economy">Premium Economy</option>
                  <option value="business">Business</option>
                  <option value="first">First Class</option>
                </select>
              </div>

              {error && (
                <div className="compare-error">
                  <AlertCircle size={18} />
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="compare-submit-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle className="compare-spinner" size={19} />
                    Comparing flights...
                  </>
                ) : (
                  <>
                    <Sparkles size={19} />
                    Compare Flights with AI
                  </>
                )}
              </button>
            </form>
          </section>

          {!result ? (
            <aside className="compare-empty-card">
              <div className="compare-empty-icon">
                <ArrowDownUp size={34} />
                <Sparkles size={18} />
              </div>

              <h2>Make a smarter flight choice.</h2>

              <p>
                Search your route and Sky AI will compare available flights
                to help you find the cheapest, fastest and best-value option.
              </p>

              <div className="compare-empty-feature">
                <Wallet size={19} />
                <span>Find the cheapest flight</span>
              </div>

              <div className="compare-empty-feature">
                <Zap size={19} />
                <span>Discover the fastest journey</span>
              </div>

              <div className="compare-empty-feature">
                <Trophy size={19} />
                <span>Get the best-value recommendation</span>
              </div>
            </aside>
          ) : (
            <section className="compare-results">
              <div className="compare-results-heading">
                <div>
                  <span className="compare-section-number">02</span>
                  <h2>Your flight comparison</h2>
                  <p>
                    {result.totalFlights} flight(s) found for {origin} to{" "}
                    {destination}.
                  </p>
                </div>
              </div>

              <div className="compare-highlights">
                <FlightHighlight
                  title="Cheapest flight"
                  description="Lowest available ticket price."
                  flight={result.comparisons.cheapest}
                  icon={<Wallet size={20} />}
                  type="cheapest"
                />

                <FlightHighlight
                  title="Fastest flight"
                  description="Shortest journey duration."
                  flight={result.comparisons.fastest}
                  icon={<Zap size={20} />}
                  type="fastest"
                />

                <FlightHighlight
                  title="Best value"
                  description="A balance of price and journey time."
                  flight={result.comparisons.bestValue}
                  icon={<Trophy size={20} />}
                  type="best"
                />
              </div>

              <section className="compare-ai-card">
                <div className="compare-ai-heading">
                  <div className="compare-ai-icon">
                    <Bot size={21} />
                  </div>
                  <div>
                    <h3>Sky AI recommendation</h3>
                    <span>Powered by Gemini AI</span>
                  </div>
                </div>

<div className="compare-ai-content">
  {renderAIRecommendation(
    result.aiRecommendation ||
      "No AI recommendation is available for this search."
  )}
</div>
              </section>

              <div className="compare-all-heading">
                <h3>All available flights</h3>
                <span>{result.flights.length} options</span>
              </div>

              {result.flights.length > 0 ? (
                <div className="compare-flight-list">
                  {result.flights.map((flight, index) => (
                    <FlightCard
                      key={flight.id || flight.flightNumber || index}
                      flight={flight}
                    />
                  ))}
                </div>
              ) : (
                <div className="compare-no-results">
                  No flights found for the selected journey.
                </div>
              )}

              <p className="compare-disclaimer">
                <AlertCircle size={15} />
                Prices and availability are based on the flight data returned
                by SkyRoute. Verify details before booking.
              </p>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
