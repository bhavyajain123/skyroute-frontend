
import './FlightCard.css';
import { Link } from 'react-router-dom';
import {
  Plane,
  ArrowRight,
  Luggage,
  ShieldCheck,
  Utensils,
  Armchair,
  TrendingDown,
} from 'lucide-react';
import type { Flight } from '../types';
import { money } from '../utils/format';

interface FlightCardProps {
  flight: Flight;
  isCheapest?: boolean;
}

export default function FlightCard({
  flight,
  isCheapest = false,
}: FlightCardProps) {
  const baggage = flight.baggage;
  const farePolicy = flight.farePolicy;

  return (
    <article className={`flight-card ${isCheapest ? 'cheapest-flight' : ''}`}>
      {isCheapest && (
        <div className="cheapest-badge">
          <TrendingDown size={14} />
          CHEAPEST FLIGHT
        </div>
      )}

      <div className="flight-main">
        <div className="airline-name">
          <i>{flight.airline[0]}</i>
          <span>
            <b>{flight.airline}</b>
            <small>{flight.code}</small>
          </span>
        </div>

        <div className="flight-time">
          <b>{flight.depart}</b>
          <small>{flight.from.code}</small>
        </div>

        <div className="duration">
          <span>{flight.duration}</span>
          <div>
            <i />
            <Plane size={14} />
            <i />
          </div>
          <small>{flight.stops}</small>
        </div>

        <div className="flight-time">
          <b>{flight.arrive}</b>
          <small>{flight.to.code}</small>
        </div>

        <div className="flight-price">
          <small>Starting from</small>
          <b>{money(flight.price)}</b>
          <small>per traveller</small>
        </div>
      </div>

      <div className="flight-bottom">
        <div className="flight-benefits">
          {baggage && (
            <>
              {baggage.cabinBaggageKg > 0 && (
                <span className="flight-benefit">
                  <Luggage size={14} />
                  Cabin: {baggage.cabinBaggageKg} kg
                </span>
              )}

              {baggage.checkInBaggageKg > 0 && (
                <span className="flight-benefit">
                  <Luggage size={14} />
                  Check-in: {baggage.checkInBaggageKg} kg
                </span>
              )}
            </>
          )}

          {farePolicy && (
            <>
              <span className="flight-benefit">
                <ShieldCheck size={14} />
                {farePolicy.refundable ? 'Refundable' : 'Non-refundable'}
              </span>

              {farePolicy.freeCancellation && (
                <span className="flight-benefit">
                  Free cancellation
                </span>
              )}

              {farePolicy.freeSeatSelection && (
                <span className="flight-benefit">
                  <Armchair size={14} />
                  Free seat selection
                </span>
              )}

              {farePolicy.mealIncluded && (
                <span className="flight-benefit">
                  <Utensils size={14} />
                  Meal included
                </span>
              )}
            </>
          )}

          {flight.tag && <em>{flight.tag}</em>}
        </div>

        <Link className="button small" to={`/flight/${flight.id}`}>
          View flight <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}
