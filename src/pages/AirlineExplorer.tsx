
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowUpRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getAirlines, type Airline } from '../services/airlineService';
import './Explore.css';

export default function AirlineExplorer() {
  const [q, setQ] = useState('');
  const [airlines, setAirlines] = useState<Airline[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadAirlines() {
      try {
        setLoading(true);
        setError('');

        const result = await getAirlines('', 1, 100);

        if (active) {
          setAirlines(result.airlines);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load airlines.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAirlines();

    return () => {
      active = false;
    };
  }, []);

  const filteredAirlines = useMemo(() => {
    const query = q.trim().toLowerCase();

    if (!query) return airlines;

    return airlines.filter((airline) =>
      [
        airline.name,
        airline.iataCode,
        airline.icaoCode || '',
        airline.country,
      ].some((value) => value.toLowerCase().includes(query))
    );
  }, [airlines, q]);

  return (
    <>
      <Navbar />

      <main className="page">
        <div className="explore-hero">
          <div className="eyebrow light">AIRLINE DIRECTORY</div>

          <h1>
            Meet the airlines
            <br />
            <span>taking you places.</span>
          </h1>

          <p>
            Explore carriers, discover new connections and find the right
            fit for your journey.
          </p>
        </div>

        <div className="explore-search">
          <Search />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search airlines by name, code or country..."
          />
        </div>

        {loading && (
          <p className="explore-status">Loading airlines...</p>
        )}

        {!loading && error && (
          <p className="explore-error">{error}</p>
        )}

        {!loading && !error && filteredAirlines.length === 0 && (
          <p className="explore-status">
            {airlines.length === 0
              ? 'No airlines available right now.'
              : 'No airlines found. Try another search.'}
          </p>
        )}

        {!loading && !error && filteredAirlines.length > 0 && (
          <div className="explore-grid">
            {filteredAirlines.map((airline) => (
              <article className="explore-card" key={airline._id}>
                {airline.logo ? (
                  <img
                    src={airline.logo}
                    alt={`${airline.name} logo`}
                    className="airline-logo"
                  />
                ) : (
                  <i>{airline.name.charAt(0).toUpperCase()}</i>
                )}

                <small>
                  {airline.country} · {airline.iataCode}
                </small>

                <h3>{airline.name}</h3>

                <p>
                  {airline.icaoCode
                    ? `ICAO: ${airline.icaoCode}`
                    : 'Airline partner'}
                </p>

                <Link to="/search">
                  Explore flights <ArrowUpRight />
                </Link>
              </article>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
