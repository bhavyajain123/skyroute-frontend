
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plane, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import RouteMap from '../components/RouteMap';
import {
  getAvailableRoutes,
  type AvailableRoute,
} from '../services/routeService';
import { money } from '../utils/format';
import './Explore.css';

export default function RouteExplorer() {
  const [q, setQ] = useState('');
  const [routes, setRoutes] = useState<AvailableRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function fetchRoutes() {
      try {
        setLoading(true);
        setError('');

        const data = await getAvailableRoutes();

        if (isMounted) {
          setRoutes(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load available routes.',
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchRoutes();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredRoutes = routes.filter((route) => {
    const searchText = [
      route.departureAirport.city,
      route.departureAirport.name,
      route.departureAirport.iataCode,
      route.arrivalAirport.city,
      route.arrivalAirport.name,
      route.arrivalAirport.iataCode,
    ]
      .join(' ')
      .toLowerCase();

    return searchText.includes(q.trim().toLowerCase());
  });

  return (
    <>
      <Navbar />

      <main className="page">
        <div className="explore-hero">
          <div className="eyebrow light">ROUTE DISCOVERY</div>

          <h1>
            Every route has
            <br />
            <span>a story to tell.</span>
          </h1>

          <p>
            Find connections that take you from where you are to where you
            want to be.
          </p>
        </div>

        <RouteMap />

        <div className="explore-search">
          <Search />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search city or airport code..."
          />
        </div>

        {loading && (
          <p className="route-message">Loading available routes...</p>
        )}

        {!loading && error && (
          <p className="route-message">{error}</p>
        )}

        {!loading && !error && filteredRoutes.length === 0 && (
          <p className="route-message">
            No routes found. Try another city or airport code.
          </p>
        )}

        {!loading &&
          !error &&
          filteredRoutes.map((route, index) => (
            <Link
              className="route-row"
              to={`/flights?origin=${route.departureAirport.iataCode}&destination=${route.arrivalAirport.iataCode}`}
              key={`${route.departureAirport._id}-${route.arrivalAirport._id}-${index}`}
            >
              <b>{route.departureAirport.iataCode}</b>

              <span>{route.departureAirport.city}</span>

              <Plane />

              <b>{route.arrivalAirport.iataCode}</b>

              <span>{route.arrivalAirport.city}</span>

              <strong>{money(route.minPrice)}</strong>

              <ArrowRight />
            </Link>
          ))}
      </main>

      <Footer />
    </>
  );
}
