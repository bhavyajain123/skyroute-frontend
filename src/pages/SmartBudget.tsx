
import { useState, type FormEvent } from "react";
import {
  Sparkles,
  MapPin,
  CalendarDays,
  Users,
  Wallet,
  Plane,
  Hotel,
  Utensils,
  Car,
  Activity,
  Lightbulb,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Bot,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./SmartBudget.css";

interface BudgetResult {
  origin: string;
  destination: string;
  durationDays: number;
  travellers: number;
  totalBudget: number;
  currency: string;
  budgetBreakdown: {
    flights: number;
    accommodation: number;
    food: number;
    localTransport: number;
    activities: number;
    miscellaneous: number;
    total: number;
    remaining: number;
  };
  dailyBudget: number;
  dailyExpensePlan: {
    day: number;
    estimatedExpense: number;
    activities: string[];
  }[];
  moneySavingTips: string[];
  recommendations: string[];
  budgetStatus: "within_budget" | "over_budget";
  assumptions: string[];
}

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const formatCurrency = (amount: number) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

export default function SmartBudget() {
  const [origin, setOrigin] = useState("Delhi");
  const [destination, setDestination] = useState("");
  const [durationDays, setDurationDays] = useState(4);
  const [travellers, setTravellers] = useState(2);
  const [totalBudget, setTotalBudget] = useState("30000");
  const [travelStyle, setTravelStyle] = useState<
    "budget" | "balanced" | "luxury"
  >("balanced");

  const [interests, setInterests] = useState<string[]>([
    "Food",
    "Sightseeing",
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<BudgetResult | null>(null);

  const interestOptions = [
    "Beaches",
    "Adventure",
    "Food",
    "Shopping",
    "Nature",
    "History",
    "Sightseeing",
    "Nightlife",
    "Culture",
    "Relaxation",
  ];

  const toggleInterest = (interest: string) => {
    setInterests((previous) =>
      previous.includes(interest)
        ? previous.filter((item) => item !== interest)
        : previous.length < 10
          ? [...previous, interest]
          : previous
    );
  };

  const generateBudget = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (origin.trim().toLowerCase() === destination.trim().toLowerCase()) {
      setError("Starting city and destination must be different.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${API_URL}/ai/budget`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          origin: origin.trim(),
          destination: destination.trim(),
          durationDays,
          travellers,
          totalBudget: Number(totalBudget),
          travelStyle,
          interests,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to generate budget.");
      }

      setResult(data.data.budget as BudgetResult);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const budgetItems = result
    ? [
        {
          label: "Flights",
          amount: result.budgetBreakdown.flights,
          icon: Plane,
        },
        {
          label: "Accommodation",
          amount: result.budgetBreakdown.accommodation,
          icon: Hotel,
        },
        {
          label: "Food",
          amount: result.budgetBreakdown.food,
          icon: Utensils,
        },
        {
          label: "Local transport",
          amount: result.budgetBreakdown.localTransport,
          icon: Car,
        },
        {
          label: "Activities",
          amount: result.budgetBreakdown.activities,
          icon: Activity,
        },
        {
          label: "Miscellaneous",
          amount: result.budgetBreakdown.miscellaneous,
          icon: Wallet,
        },
      ]
    : [];

  return (
    <>
      <Navbar />

      <main className="smart-budget-page">
        <section className="budget-hero">
          <div className="budget-eyebrow">
            <Sparkles size={16} />
            SKYROUTE AI SMART BUDGET
          </div>

          <h1>
            Travel smarter.
            <span> Spend better.</span>
          </h1>

          <p>
            Tell Sky AI your travel budget and preferences. Get a personalized
            expense breakdown and practical money-saving suggestions.
          </p>
        </section>

        <div className="budget-layout">
          <section className="budget-form-card">
            <div className="budget-section-heading">
              <div>
                <span className="budget-section-number">01</span>
                <h2>Plan your travel budget</h2>
                <p>Enter your journey details to get started.</p>
              </div>
              <Wallet size={27} />
            </div>

            <form onSubmit={generateBudget}>
              <div className="budget-form-grid">
                <label className="budget-field">
                  <span><MapPin size={16} /> Starting city</span>
                  <input
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="Delhi"
                    required
                    maxLength={100}
                  />
                </label>

                <label className="budget-field">
                  <span><MapPin size={16} /> Destination</span>
                  <input
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="Goa"
                    required
                    maxLength={100}
                  />
                </label>

                <label className="budget-field">
                  <span><CalendarDays size={16} /> Duration</span>
                  <select
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                  >
                    {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => (
                      <option key={day} value={day}>
                        {day} {day === 1 ? "Day" : "Days"}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="budget-field">
                  <span><Users size={16} /> Travellers</span>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={travellers}
                    onChange={(e) =>
                      setTravellers(
                        Math.min(20, Math.max(1, Number(e.target.value)))
                      )
                    }
                    required
                  />
                </label>

                <label className="budget-field budget-full">
                  <span><Wallet size={16} /> Total budget (INR)</span>
                  <input
                    type="number"
                    min="1"
                    value={totalBudget}
                    onChange={(e) => setTotalBudget(e.target.value)}
                    placeholder="30000"
                    required
                  />
                </label>
              </div>

              <div className="budget-style-section">
                <h3>Choose your travel style</h3>
                <div className="budget-style-options">
                  {(["budget", "balanced", "luxury"] as const).map((style) => (
                    <button
                      type="button"
                      key={style}
                      className={travelStyle === style ? "selected" : ""}
                      onClick={() => setTravelStyle(style)}
                    >
                      {style === "budget"
                        ? "Budget"
                        : style === "balanced"
                          ? "Balanced"
                          : "Luxury"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="budget-style-section">
                <h3>Travel interests</h3>
                <div className="budget-interest-options">
                  {interestOptions.map((interest) => (
                    <button
                      type="button"
                      key={interest}
                      className={interests.includes(interest) ? "selected" : ""}
                      onClick={() => toggleInterest(interest)}
                    >
                      {interest}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="budget-error">
                  <AlertCircle size={18} />
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="budget-generate-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle className="budget-spinner" size={20} />
                    Calculating your budget...
                  </>
                ) : (
                  <>
                    <Sparkles size={19} />
                    Generate My Smart Budget
                  </>
                )}
              </button>
            </form>
          </section>

          {!result ? (
            <aside className="budget-empty-card">
              <div className="budget-empty-icon">
                <Wallet size={35} />
                <Sparkles size={18} />
              </div>

              <h2>Your journey, within your budget.</h2>
              <p>
                Get an intelligent travel expense plan before you start your
                journey.
              </p>

              <div className="budget-feature">
                <Plane size={19} />
                <span>Flight expense estimates</span>
              </div>
              <div className="budget-feature">
                <Hotel size={19} />
                <span>Accommodation planning</span>
              </div>
              <div className="budget-feature">
                <Utensils size={19} />
                <span>Food and activity expenses</span>
              </div>
              <div className="budget-feature">
                <Lightbulb size={19} />
                <span>Smart money-saving tips</span>
              </div>
            </aside>
          ) : (
            <section className="budget-results">
              <div className="budget-results-heading">
                <div>
                  <span className="budget-section-number">02</span>
                  <h2>{result.origin} to {result.destination}</h2>
                  <p>
                    Your AI-generated travel budget for {result.durationDays} days.
                  </p>
                </div>
              </div>

              <div className="budget-total-card">
                <span>Estimated travel expenses</span>
                <strong>{formatCurrency(result.budgetBreakdown.total)}</strong>
                <div className="budget-total-meta">
                  <span>Available budget: {formatCurrency(result.totalBudget)}</span>
                  <span>
                    {result.budgetStatus === "within_budget"
                      ? "Within budget"
                      : "Over budget"}
                  </span>
                </div>
                <div className="budget-progress">
                  <span
                    style={{
                      width: `${Math.min(
                        100,
                        (result.budgetBreakdown.total /
                          result.totalBudget) *
                          100
                      )}%`,
                    }}
                  />
                </div>
                <p>
                  {result.budgetBreakdown.remaining >= 0
                    ? `${formatCurrency(result.budgetBreakdown.remaining)} remaining`
                    : `${formatCurrency(Math.abs(result.budgetBreakdown.remaining))} over budget`}
                </p>
              </div>

              <div className="budget-summary-grid">
                <div>
                  <CalendarDays />
                  <strong>{result.durationDays} Days</strong>
                  <span>Duration</span>
                </div>
                <div>
                  <Users />
                  <strong>{result.travellers}</strong>
                  <span>Travellers</span>
                </div>
                <div>
                  <Wallet />
                  <strong>{formatCurrency(result.dailyBudget)}</strong>
                  <span>Daily average</span>
                </div>
              </div>

              <section className="budget-breakdown-card">
                <h3><Wallet size={19} /> Expense breakdown</h3>

                {budgetItems.map((item) => {
                  const Icon = item.icon;
                  const percentage =
                    result.budgetBreakdown.total > 0
                      ? (item.amount / result.budgetBreakdown.total) * 100
                      : 0;

                  return (
                    <div className="budget-expense-row" key={item.label}>
                      <div className="budget-expense-info">
                        <Icon size={18} />
                        <span>{item.label}</span>
                        <strong>{formatCurrency(item.amount)}</strong>
                      </div>
                      <div className="budget-expense-bar">
                        <span style={{ width: `${percentage}%` }} />
                      </div>
                    </div>
                  );
                })}

                <div className="budget-breakdown-total">
                  <span>Total estimated expenses</span>
                  <strong>{formatCurrency(result.budgetBreakdown.total)}</strong>
                </div>
              </section>

              
<details className="budget-daily-card" open>
  <summary>
    <span>
      <CalendarDays size={19} />
      Daily expense plan
    </span>
    <span className="budget-expand-label">View daily plan</span>
  </summary>

  {result.dailyExpensePlan.map((day) => (
    <article className="budget-day" key={day.day}>
      <div>
        <strong>Day {day.day}</strong>
        <span>{formatCurrency(day.estimatedExpense)}</span>
      </div>
      <ul>
        {day.activities.map((activity, index) => (
          <li key={index}>{activity}</li>
        ))}
      </ul>
    </article>
  ))}
</details>


              <section className="budget-tips-card">
                <h3><Lightbulb size={19} /> Money-saving tips</h3>
                <ul>
                  {result.moneySavingTips.map((tip, index) => (
                    <li key={index}>{tip}</li>
                  ))}
                </ul>
              </section>

              <section className="budget-tips-card">
                <h3><Bot size={19} /> Sky AI recommendations</h3>
                <ul>
                  {result.recommendations.map((tip, index) => (
                    <li key={index}>{tip}</li>
                  ))}
                </ul>
              </section>

              {result.assumptions?.length > 0 && (
                <section className="budget-assumptions">
                  <strong>Planning assumptions</strong>
                  <ul>
                    {result.assumptions.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </section>
              )}

              <p className="budget-disclaimer">
                <AlertCircle size={15} />
                All amounts are AI-generated estimates, not live prices or
                confirmed bookings. Verify costs before travelling.
              </p>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
