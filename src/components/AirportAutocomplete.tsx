
import { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import type { Airport } from '../types';
import { searchAirports } from '../services/airportService';

interface AirportAutocompleteProps {
  label: string;
  value: Airport;
  onChange: (airport: Airport) => void;
}

export default function AirportAutocomplete({
  label,
  value,
  onChange,
}: AirportAutocompleteProps) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;

    let active = true;

    async function loadAirports() {
      try {
        setLoading(true);
        setError('');

        const result = await searchAirports({
          search: q.trim() || undefined,
          page: 1,
          limit: 10,
        });

        if (active) {
          const mappedAirports: Airport[] = result.airports.map((airport) => ({
            code: airport.iataCode,
            city: airport.city,
            name: airport.name,
          }));

          setAirports(mappedAirports);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load airports.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAirports();

    return () => {
      active = false;
    };
  }, [q, open]);

  return (
    <div className="airport-field">
      <label>{label}</label>

      <div className="airport-input">
        <MapPin size={17} />

        <input
          value={open ? q : `${value.city} (${value.code})`}
          onFocus={() => {
            setQ('');
            setOpen(true);
          }}
          onChange={(e) => setQ(e.target.value)}
          placeholder="City or airport"
        />
      </div>

      {open && (
        <div className="airport-menu">
          {loading && (
            <p className="airport-message">Searching airports...</p>
          )}

          {!loading && error && (
            <p className="airport-message airport-error">{error}</p>
          )}

          {!loading && !error && airports.length === 0 && (
            <p className="airport-message">No airports found.</p>
          )}

          {!loading &&
            !error &&
            airports.map((airport) => (
              <button
                type="button"
                key={airport.code}
                onClick={() => {
                  onChange(airport);
                  setQ('');
                  setOpen(false);
                }}
              >
                <span>
                  <b>{airport.city}</b>
                  <small>{airport.name}</small>
                </span>

                <strong>{airport.code}</strong>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
