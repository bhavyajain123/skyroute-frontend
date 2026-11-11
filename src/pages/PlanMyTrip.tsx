
import { useState, type FormEvent } from 'react';
import {
  Sparkles,
  MapPin,
  CalendarDays,
  Users,
  Wallet,
  Compass,
  LoaderCircle,
  Sun,
  CloudSun,
  Moon,
  Utensils,
  Lightbulb,
  Plane,
  AlertCircle,
} from 'lucide-react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './PlanMyTrip.css';

interface ItineraryDay {
  day: number;
  title: string;
  morning: string[];
  afternoon: string[];
  evening: string[];
  foodSuggestions: string[];
  estimatedExpense: number;
}

interface BudgetBreakdown {
  accommodation: number;
  food: number;
  localTransport: number;
  activities: number;
  miscellaneous: number;
  total: number;
}

interface Itinerary {
  destination: string;
  durationDays: number;
  travellers: number;
  overview: string;
  days: ItineraryDay[];
  budgetBreakdown: BudgetBreakdown;
  travelTips: string[];
  assumptions: string[];
}

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

const interestsList = [
  'Beaches',
  'Adventure',
  'Food',
  'Shopping',
  'Nature',
  'History',
  'Sightseeing',
  'Nightlife',
  'Culture',
  'Relaxation',
];

const formatCurrency = (amount: number) =>
  `₹${Number(amount || 0).toLocaleString('en-IN')}`;

export default function PlanMyTrip() {
  const [origin, setOrigin] = useState('Delhi');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [durationDays, setDurationDays] = useState(4);
  const [travellers, setTravellers] = useState(2);
  const [budget, setBudget] = useState('25000');
  const [travelStyle, setTravelStyle] = useState<
    'relaxed' | 'balanced' | 'packed'
  >('balanced');

  const [interests, setInterests] = useState<string[]>([
    'Beaches',
    'Food',
    'Sightseeing',
  ]);

  const [specialRequirements, setSpecialRequirements] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);

  const toggleInterest = (interest: string) => {
    setInterests((previous) =>
      previous.includes(interest)
        ? previous.filter((item) => item !== interest)
        : previous.length < 10
          ? [...previous, interest]
          : previous
    );
  };

  const generateItinerary = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!destination.trim()) {
      setError('Please enter your destination.');
      return;
    }

    if (origin.trim().toLowerCase() === destination.trim().toLowerCase()) {
      setError('Starting city and destination must be different.');
      return;
    }

    setLoading(true);
    setError('');
    setItinerary(null);

    try {
      const payload = {
        origin: origin.trim(),
        destination: destination.trim(),
        ...(startDate ? { startDate } : {}),
        durationDays,
        travellers,
        ...(budget.trim() ? { budget: Number(budget) } : {}),
        travelStyle,
        interests,
        ...(specialRequirements.trim()
          ? { specialRequirements: specialRequirements.trim() }
          : {}),
      };

      const response = await fetch(`${API_URL}/ai/itinerary`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Unable to generate your itinerary.'
        );
      }

      setItinerary(result.data.itinerary as Itinerary);
    } catch (err) {
      console.error('Trip planner error:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="trip-planner-page">
        <section className="trip-planner-hero">
          <div className="trip-planner-eyebrow">
            <Sparkles size={16} />
            SKYROUTE AI TRIP PLANNER
          </div>

          <h1>
            Your journey,
            <span> perfectly planned.</span>
          </h1>

          <p>
            Tell us what you love. Sky AI will create a personalized
            day-by-day travel itinerary just for you.
          </p>
        </section>

        <div className="trip-planner-layout">
          <section className="trip-planner-form-card">
            <div className="trip-section-heading">
              <div>
                <span className="trip-section-number">01</span>
                <h2>Plan your journey</h2>
                <p>Enter your travel details to get started.</p>
              </div>

              <Compass size={27} />
            </div>

            <form onSubmit={generateItinerary}>
              <div className="trip-form-grid">
                <label className="trip-field">
                  <span>
                    <MapPin size={16} /> Starting city
                  </span>

                  <input
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="e.g. Delhi"
                    required
                    maxLength={100}
                  />
                </label>

                <label className="trip-field">
                  <span>
                    <MapPin size={16} /> Destination
                  </span>

                  <input
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="e.g. Goa"
                    required
                    maxLength={100}
                  />
                </label>

                <label className="trip-field">
                  <span>
                    <CalendarDays size={16} /> Travel date
                  </span>

                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    min={new Date().toLocaleDateString('en-CA')}
                  />
                </label>

                <label className="trip-field">
                  <span>
                    <CalendarDays size={16} /> Duration
                  </span>

                  <select
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                  >
                    {Array.from({ length: 30 }, (_, i) => i + 1).map(
                      (days) => (
                        <option value={days} key={days}>
                          {days} {days === 1 ? 'Day' : 'Days'}
                        </option>
                      )
                    )}
                  </select>
                </label>

                <label className="trip-field">
                  <span>
                    <Users size={16} /> Travellers
                  </span>

                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={travellers}
                    onChange={(e) =>
                      setTravellers(Math.min(20, Math.max(1, Number(e.target.value))))
                    }
                    required
                  />
                </label>

                <label className="trip-field">
                  <span>
                    <Wallet size={16} /> Total budget (INR)
                  </span>

                  <input
                    type="number"
                    min="1"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="25000"
                  />
                </label>
              </div>

              <div className="trip-form-section">
                <h3>Choose your travel style</h3>

                <div className="trip-style-options">
                  {(['relaxed', 'balanced', 'packed'] as const).map(
                    (style) => (
                      <button
                        type="button"
                        key={style}
                        className={
                          travelStyle === style ? 'selected' : ''
                        }
                        onClick={() => setTravelStyle(style)}
                      >
                        {style === 'relaxed'
                          ? 'Relaxed'
                          : style === 'balanced'
                            ? 'Balanced'
                            : 'Packed'}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="trip-form-section">
                <h3>What do you enjoy?</h3>
                <p>Select your interests (up to 10).</p>

                <div className="trip-interest-options">
                  {interestsList.map((interest) => (
                    <button
                      type="button"
                      key={interest}
                      className={
                        interests.includes(interest) ? 'selected' : ''
                      }
                      onClick={() => toggleInterest(interest)}
                    >
                      {interest}
                    </button>
                  ))}
                </div>
              </div>

              <label className="trip-field trip-requirements">
                <span>
                  <Sparkles size={16} /> Special requirements (optional)
                </span>

                <textarea
                  value={specialRequirements}
                  onChange={(e) => setSpecialRequirements(e.target.value)}
                  placeholder="e.g. Prefer budget hotels, travelling with children..."
                  rows={3}
                  maxLength={500}
                />
              </label>

              {error && (
                <div className="trip-error">
                  <AlertCircle size={18} />
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="trip-generate-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle className="trip-spinner" size={20} />
                    Creating your itinerary...
                  </>
                ) : (
                  <>
                    <Sparkles size={19} />
                    Generate My AI Itinerary
                  </>
                )}
              </button>
            </form>
          </section>

          {itinerary ? (
            <section className="trip-results">
              <div className="trip-results-heading">
                <div>
                  <span className="trip-section-number">02</span>
                  <h2>Your trip to {itinerary.destination}</h2>
                  <p>{itinerary.overview}</p>
                </div>
              </div>

              <div className="trip-summary-grid">
                <div>
                  <CalendarDays />
                  <strong>{itinerary.durationDays} Days</strong>
                  <span>Duration</span>
                </div>

                <div>
                  <Users />
                  <strong>{itinerary.travellers}</strong>
                  <span>Travellers</span>
                </div>

                <div>
                  <Wallet />
                  <strong>
                    {formatCurrency(itinerary.budgetBreakdown.total)}
                  </strong>
                  <span>Estimated total</span>
                </div>
              </div>

              <h3 className="trip-days-heading">Your day-wise itinerary</h3>

              {itinerary.days.map((day) => (
                <article className="trip-day-card" key={day.day}>
                  <div className="trip-day-header">
                    <span>DAY {day.day}</span>
                    <h3>{day.title}</h3>
                    <strong>
                      {formatCurrency(day.estimatedExpense)}
                    </strong>
                  </div>

                  <div className="trip-activity">
                    <Sun />
                    <div>
                      <h4>Morning</h4>
                      <ul>
                        {day.morning.map((activity, index) => (
                          <li key={index}>{activity}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="trip-activity">
                    <CloudSun />
                    <div>
                      <h4>Afternoon</h4>
                      <ul>
                        {day.afternoon.map((activity, index) => (
                          <li key={index}>{activity}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="trip-activity">
                    <Moon />
                    <div>
                      <h4>Evening</h4>
                      <ul>
                        {day.evening.map((activity, index) => (
                          <li key={index}>{activity}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {day.foodSuggestions?.length > 0 && (
                    <div className="trip-food">
                      <Utensils size={17} />
                      <div>
                        <strong>Food to explore</strong>
                        <p>{day.foodSuggestions.join(' · ')}</p>
                      </div>
                    </div>
                  )}
                </article>
              ))}

              <section className="trip-budget-card">
                <h3>
                  <Wallet /> Budget breakdown
                </h3>

                {(
                  [
                    ['Accommodation', itinerary.budgetBreakdown.accommodation],
                    ['Food', itinerary.budgetBreakdown.food],
                    ['Local transport', itinerary.budgetBreakdown.localTransport],
                    ['Activities', itinerary.budgetBreakdown.activities],
                    ['Miscellaneous', itinerary.budgetBreakdown.miscellaneous],
                  ] as [string, number][]
                ).map(([label, amount]) => (
                  <div className="trip-budget-row" key={label}>
                    <span>{label}</span>
                    <strong>{formatCurrency(amount)}</strong>
                  </div>
                ))}

                <div className="trip-budget-total">
                  <span>Estimated total</span>
                  <strong>
                    {formatCurrency(itinerary.budgetBreakdown.total)}
                  </strong>
                </div>
              </section>

              {itinerary.travelTips?.length > 0 && (
                <section className="trip-tips-card">
                  <h3>
                    <Lightbulb /> Travel tips from Sky
                  </h3>

                  <ul>
                    {itinerary.travelTips.map((tip, index) => (
                      <li key={index}>{tip}</li>
                    ))}
                  </ul>
                </section>
              )}

              {itinerary.assumptions?.length > 0 && (
                <section className="trip-assumptions">
                  <strong>Planning notes</strong>
                  <ul>
                    {itinerary.assumptions.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </section>
              )}

              <p className="trip-disclaimer">
                <Plane size={15} />
                All expenses are AI-generated estimates, not confirmed prices
                or bookings. Verify details before travelling.
              </p>
            </section>
          ) : (
            <aside className="trip-empty-card">
              <div className="trip-empty-icon">
                <Plane size={35} />
                <Sparkles size={19} />
              </div>

              <h2>Your next adventure starts here.</h2>

              <p>
                Fill in your travel details and Sky AI will create a
                personalized itinerary with daily activities and an
                estimated budget.
              </p>

              <div className="trip-empty-feature">
                <CalendarDays />
                <span>Day-wise travel plans</span>
              </div>

              <div className="trip-empty-feature">
                <Wallet />
                <span>Smart expense breakdown</span>
              </div>

              <div className="trip-empty-feature">
                <Compass />
                <span>Personalized experiences</span>
              </div>
            </aside>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
