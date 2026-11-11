
import { useEffect, useState } from 'react';
import './FlightFilters.css';

type FlightFiltersProps = {
  airlines: string[];
  minPrice: number;
  maxPrice: number;
  onStops: (value: string) => void;
  onSort: (value: string) => void;
  onPriceRange: (min: number, max: number) => void;
  onAirlines: (value: string[]) => void;
  onDepartureTime: (value: string[]) => void;
  onArrivalTime: (value: string[]) => void;
  onMaxDuration: (value: number | null) => void;
    onCabinBaggageMin: (value: number | null) => void;
  onCheckInBaggageMin: (value: number | null) => void;
  onRefundable: (value: boolean) => void;
  onFreeCancellation: (value: boolean) => void;
  onFreeSeatSelection: (value: boolean) => void;
  onMealIncluded: (value: boolean) => void;
};

const timeOptions = [
  { value: 'early-morning', label: 'Early morning', time: '00:00–06:00' },
  { value: 'morning', label: 'Morning', time: '06:00–12:00' },
  { value: 'afternoon', label: 'Afternoon', time: '12:00–18:00' },
  { value: 'night', label: 'Night', time: '18:00–24:00' },
];

export default function FlightFilters({
  airlines,
  minPrice,
  maxPrice,
  onStops,
  onSort,
  onPriceRange,
  onAirlines,
  onDepartureTime,
  onArrivalTime,
  onMaxDuration,
    onCabinBaggageMin,
  onCheckInBaggageMin,
  onRefundable,
  onFreeCancellation,
  onFreeSeatSelection,
  onMealIncluded,
}: FlightFiltersProps) {
  const [stops, setStops] = useState('all');
  const [sort, setSort] = useState('recommended');
  const [priceMin, setPriceMin] = useState(minPrice);
  const [priceMax, setPriceMax] = useState(maxPrice);
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
  const [departureTimes, setDepartureTimes] = useState<string[]>([]);
  const [arrivalTimes, setArrivalTimes] = useState<string[]>([]);
  const [duration, setDuration] = useState('24');
  const [cabinBaggageMin, setCabinBaggageMin] = useState('0');
  const [checkInBaggageMin, setCheckInBaggageMin] = useState('0');

  const [refundable, setRefundable] = useState(false);
  const [freeCancellation, setFreeCancellation] = useState(false);
  const [freeSeatSelection, setFreeSeatSelection] = useState(false);
  const [mealIncluded, setMealIncluded] = useState(false);

  useEffect(() => {
    setPriceMin(minPrice);
    setPriceMax(maxPrice);
  }, [minPrice, maxPrice]);

  const toggleValue = (
    value: string,
    current: string[],
    setter: (values: string[]) => void,
    callback: (values: string[]) => void
  ) => {
    const updated = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];

    setter(updated);
    callback(updated);
  };

  const resetFilters = () => {
    setStops('all');
    setSort('recommended');
    setPriceMin(minPrice);
    setPriceMax(maxPrice);
    setSelectedAirlines([]);
    setDepartureTimes([]);
    setArrivalTimes([]);
    setDuration('24');

    onStops('all');
    onSort('recommended');
    onPriceRange(minPrice, maxPrice);
    onAirlines([]);
    onDepartureTime([]);
    onArrivalTime([]);
    onMaxDuration(null);
        setCabinBaggageMin('0');
    setCheckInBaggageMin('0');

    setRefundable(false);
    setFreeCancellation(false);
    setFreeSeatSelection(false);
    setMealIncluded(false);

    onCabinBaggageMin(null);
    onCheckInBaggageMin(null);
    onRefundable(false);
    onFreeCancellation(false);
    onFreeSeatSelection(false);
    onMealIncluded(false);
  };

  return (
    <aside className="filters">
      <div className="filter-title">
        <b>Filters</b>
        <button type="button" onClick={resetFilters}>Reset all</button>
      </div>

      <div className="filter-group">
        <h4>Stops</h4>
        {[
          ['all', 'Any stops'],
          ['nonstop', 'Non-stop'],
          ['one-stop', '1 stop'],
          ['two-plus', '2+ stops'],
        ].map(([value, label]) => (
          <label key={value}>
            <input
              type="radio"
              name="stops"
              checked={stops === value}
              onChange={() => {
                setStops(value);
                onStops(value);
              }}
            />
            {label}
          </label>
        ))}
      </div>

      <div className="filter-group">
        <h4>Price range</h4>
        <div className="filter-price-inputs">
          <label>
            Min (₹)
            <input
              type="number"
              min={minPrice}
              max={priceMax}
              value={priceMin}
              onChange={(e) => {
                const value = Math.max(minPrice, Math.min(Number(e.target.value), priceMax));
                setPriceMin(value);
                onPriceRange(value, priceMax);
              }}
            />
          </label>
          <label>
            Max (₹)
            <input
              type="number"
              min={priceMin}
              max={maxPrice}
              value={priceMax}
              onChange={(e) => {
                const value = Math.min(maxPrice, Math.max(Number(e.target.value), priceMin));
                setPriceMax(value);
                onPriceRange(priceMin, value);
              }}
            />
          </label>
        </div>
      </div>

      <div className="filter-group">
        <h4>Airlines</h4>
        {airlines.map((airline) => (
          <label key={airline}>
            <input
              type="checkbox"
              checked={selectedAirlines.includes(airline)}
              onChange={() =>
                toggleValue(airline, selectedAirlines, setSelectedAirlines, onAirlines)
              }
            />
            {airline}
          </label>
        ))}
        {airlines.length === 0 && <p>No airlines available</p>}
      </div>

      <div className="filter-group">
        <h4>Departure time</h4>
        {timeOptions.map((option) => (
          <label key={option.value} title={option.time}>
            <input
              type="checkbox"
              checked={departureTimes.includes(option.value)}
              onChange={() =>
                toggleValue(option.value, departureTimes, setDepartureTimes, onDepartureTime)
              }
            />
            {option.label}
            <small>{option.time}</small>
          </label>
        ))}
      </div>

      <div className="filter-group">
        <h4>Arrival time</h4>
        {timeOptions.map((option) => (
          <label key={option.value} title={option.time}>
            <input
              type="checkbox"
              checked={arrivalTimes.includes(option.value)}
              onChange={() =>
                toggleValue(option.value, arrivalTimes, setArrivalTimes, onArrivalTime)
              }
            />
            {option.label}
            <small>{option.time}</small>
          </label>
        ))}
      </div>

      <div className="filter-group">
        <h4>Maximum duration</h4>
        <select
          value={duration}
          onChange={(e) => {
            const value = e.target.value;
            setDuration(value);
            onMaxDuration(value === '24' ? null : Number(value));
          }}
        >
          <option value="24">Any duration</option>
          <option value="4">Under 4 hours</option>
          <option value="6">Under 6 hours</option>
          <option value="10">Under 10 hours</option>
          <option value="15">Under 15 hours</option>
        </select>
      </div>

            <div className="filter-group">
        <h4>Cabin baggage</h4>
        <select
          value={cabinBaggageMin}
          onChange={(e) => {
            const value = e.target.value;
            setCabinBaggageMin(value);
            onCabinBaggageMin(value === '0' ? null : Number(value));
          }}
        >
          <option value="0">Any cabin baggage</option>
          <option value="7">At least 7 kg</option>
          <option value="10">At least 10 kg</option>
        </select>
      </div>

      <div className="filter-group">
        <h4>Check-in baggage</h4>
        <select
          value={checkInBaggageMin}
          onChange={(e) => {
            const value = e.target.value;
            setCheckInBaggageMin(value);
            onCheckInBaggageMin(value === '0' ? null : Number(value));
          }}
        >
          <option value="0">Any check-in baggage</option>
          <option value="15">At least 15 kg</option>
          <option value="20">At least 20 kg</option>
          <option value="30">At least 30 kg</option>
        </select>
      </div>

      <div className="filter-group">
        <h4>Fare benefits</h4>

        <label>
          <input
            type="checkbox"
            checked={refundable}
            onChange={(e) => {
              setRefundable(e.target.checked);
              onRefundable(e.target.checked);
            }}
          />
          Refundable flights
        </label>

        <label>
          <input
            type="checkbox"
            checked={freeCancellation}
            onChange={(e) => {
              setFreeCancellation(e.target.checked);
              onFreeCancellation(e.target.checked);
            }}
          />
          Free cancellation
        </label>

        <label>
          <input
            type="checkbox"
            checked={freeSeatSelection}
            onChange={(e) => {
              setFreeSeatSelection(e.target.checked);
              onFreeSeatSelection(e.target.checked);
            }}
          />
          Free seat selection
        </label>

        <label>
          <input
            type="checkbox"
            checked={mealIncluded}
            onChange={(e) => {
              setMealIncluded(e.target.checked);
              onMealIncluded(e.target.checked);
            }}
          />
          Meal included
        </label>
      </div>

      <div className="filter-group">
        <h4>Sort by</h4>
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            onSort(e.target.value);
          }}
        >
          <option value="recommended">Recommended</option>
          <option value="price-low">Cheapest first</option>
          <option value="price-high">Highest price</option>
          <option value="duration">Fastest first</option>
          <option value="departure-early">Earliest departure</option>
          <option value="departure-late">Latest departure</option>
          <option value="arrival-early">Earliest arrival</option>
          <option value="arrival-late">Latest arrival</option>
        </select>
      </div>

      <div className="filter-tip">
        <b>Smart tip</b>
        <p>Compare price, stops and duration to find the flight that suits your journey.</p>
      </div>
    </aside>
  );
}
