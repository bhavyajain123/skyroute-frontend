import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles, Clock3, Globe2, Plane, TrendingUp, Map, ArrowLeftRight, Wallet, Bot, CalendarDays, Compass, } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SearchForm from '../components/SearchForm';
import RouteMap from '../components/RouteMap';
import { flights } from '../data';
import { money } from '../utils/format';
import './Home.css';
export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow light">
              <Sparkles size={14} /> THE FUTURE OF FLIGHT SEARCH
            </div>
            <h1>
              Go further.
              <br />
              <span>Travel smarter.</span>
            </h1>
            <p>
              Discover better flights, smarter routes and journeys made around you — powered by AI.
            </p>
            <div className="hero-points">
              <span>
                <ShieldCheck /> Clear pricing
              </span>
              <span>
                <Clock3 /> Save time
              </span>
              <span>
                <Globe2 /> Global discovery
              </span>
            </div>
          </div>
          <div className="hero-art">
            <div className="orbit" />
            <div className="plane-glow">
              <Plane size={105} />
            </div>
            <div className="float-card route-float">
              DEL <ArrowRight /> BOM<small>2h 10m · Non-stop</small>
            </div>
            <div className="float-card fare-float">
              <small>Smart fare found</small>
              <b>₹5,299</b>
              <span>
                <TrendingUp size={13} /> Great value today
              </span>
            </div>
          </div>
        </section>
        <section className="search-section">
          <div className="section-kicker">YOUR NEXT JOURNEY STARTS HERE</div>
          <SearchForm />
        </section>
        <section className="trust-row">

          


          <div>
            <ShieldCheck />
            <b>Transparent fares</b>
            <small>No surprise pricing</small>
          </div>
          <div>
            <Sparkles />
            <b>AI-powered insights</b>
            <small>Smarter travel choices</small>
          </div>
          <div>
            <Clock3 />
            <b>Less searching</b>
            <small>More time exploring</small>
          </div>
          <div>
            <Globe2 />
            <b>Routes worldwide</b>
            <small>Explore more places</small>
          </div>
        </section>
        <section className="section ai-features-section">
  <div className="section-head">
    <div>
      <div className="eyebrow">INTELLIGENT TRAVEL EXPERIENCE</div>
      <h2>Explore SkyRoute AI</h2>
      <p>
        Everything you need to plan, compare and manage your next journey.
        Let AI make travel simpler.
      </p>
    </div>
  </div>

  <div className="ai-features-grid">

    <Link to="/plan-trip" className="ai-feature-card">
      <div className="ai-feature-icon blue">
        <Map size={25} />
      </div>

      <span className="ai-feature-tag">AI TRIP PLANNER</span>

      <h3>Plan My Trip</h3>

      <p>
        Create personalized day-wise itineraries with activities,
        food suggestions and estimated expenses.
      </p>

      <div className="ai-feature-footer">
        Plan your journey <ArrowRight size={17} />
      </div>
    </Link>

    <Link to="/compare-flights" className="ai-feature-card">
      <div className="ai-feature-icon purple">
        <ArrowLeftRight size={25} />
      </div>

      <span className="ai-feature-tag">SMART COMPARISON</span>

      <h3>Compare Flights</h3>

      <p>
        Compare available flights and discover the cheapest,
        fastest and best-value options with Gemini AI.
      </p>

      <div className="ai-feature-footer">
        Compare flights <ArrowRight size={17} />
      </div>
    </Link>

    <Link to="/smart-budget" className="ai-feature-card">
      <div className="ai-feature-icon green">
        <Wallet size={25} />
      </div>

      <span className="ai-feature-tag">BUDGET INTELLIGENCE</span>

      <h3>Smart Budget</h3>

      <p>
        Generate personalized travel budgets with expense
        breakdowns and money-saving recommendations.
      </p>

      <div className="ai-feature-footer">
        Manage budget <ArrowRight size={17} />
      </div>
    </Link>

    <Link to="/assistant" className="ai-feature-card">
      <div className="ai-feature-icon orange">
        <Bot size={25} />
      </div>

      <span className="ai-feature-tag">YOUR AI COPILOT</span>

      <h3>AI Travel Assistant</h3>

      <p>
        Ask travel questions, explore destinations and get
        intelligent assistance throughout your journey.
      </p>

      <div className="ai-feature-footer">
        Ask Sky AI <ArrowRight size={17} />
      </div>
    </Link>

  </div>
</section>
        <section className="section">
          <div className="section-head">
            <div>
              <div className="eyebrow">HANDPICKED FOR YOU</div>
              <h2>Popular flights</h2>
              <p>Great routes to get your plans moving.</p>
            </div>
            <Link to="/search">
              Explore all flights <ArrowRight />
            </Link>
          </div>
          <div className="popular-grid">
            {flights.slice(0, 3).map((f) => (
              <Link className="popular-card" to={`/search?from=${f.from.code}&to=${f.to.code}`} key={f.id}>
                <div className="popular-top">
                  <i>
                    <Plane />
                  </i>
                  <span>Popular</span>
                </div>
                <div className="popular-route">
                  <div>
                    <b>{f.from.code}</b>
                    <small>{f.from.city}</small>
                  </div>
                  <span>{f.duration}</span>
                  <div>
                    <b>{f.to.code}</b>
                    <small>{f.to.city}</small>
                  </div>
                </div>
                <div className="popular-bottom">
                  Starting at <b>{money(f.price)}</b>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <section className="ai-banner">
          <div>
            <div className="eyebrow light">
              <Sparkles /> MEET YOUR TRAVEL COPILOT
            </div>
            <h2>
              Big trip energy.
              <br />
              Small planning effort.
            </h2>
            <p>Tell Sky AI what you love, where you want to go and what you want to spend.</p>
            <Link to="/assistant" className="button white">
              Plan with Sky AI <ArrowRight />
            </Link>
          </div>
          <div className="ai-orb">
            <Sparkles size={54} />
          </div>
        </section>
        <section className="section map-section">
          <div className="section-head">
            <div>
              <div className="eyebrow">CONNECTED BY SKYROUTE</div>
              <h2>Where will you go next?</h2>
              <p>Explore connections that bring the world closer.</p>
            </div>
            <Link to="/routes">
              Explore routes <ArrowRight />
            </Link>
          </div>
          <RouteMap />
        </section>
      </main>
      <Footer />
    </>
  );
}
