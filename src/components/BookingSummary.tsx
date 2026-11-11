import './BookingSummary.css';
import type { Flight } from '../types';
import { money } from '../utils/format';
import { Plane, ShieldCheck } from 'lucide-react';
export default function BookingSummary({ flight }: { flight: Flight }) {
  return (
    <aside className="summary">
      <h3>Trip summary</h3>
      <div className="summary-route">
        <div>
          <small>{flight.from.city}</small>
          <b>{flight.from.code}</b>
          <span>{flight.depart}</span>
        </div>
        <Plane />
        <div>
          <small>{flight.to.city}</small>
          <b>{flight.to.code}</b>
          <span>{flight.arrive}</span>
        </div>
      </div>
      <p>
        <span>
          {flight.airline} · {flight.code}
        </span>
        <b>{money(flight.price)}</b>
      </p>
      <p>
        <span>Taxes & fees</span>
        <b>{money(650)}</b>
      </p>
      <div className="summary-total">
        <span>Total amount</span>
        <b>{money(flight.price + 650)}</b>
      </div>
      <small className="secure">
        <ShieldCheck size={15} /> Secure demo booking
      </small>
    </aside>
  );
}
