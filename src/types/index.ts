export type Airport = {
  code: string;
  city: string;
  name: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
};

export type Flight = {
  id: string;
  airline: string;
  code: string;
  from: Airport;
  to: Airport;
  depart: string;
  arrive: string;
  duration: string;
  stops: string;
  price: number;
  tag?: string;

  baggage?: {
    cabinBaggageKg: number;
    checkInBaggageKg: number;
  };

  farePolicy?: {
    refundable: boolean;
    freeCancellation: boolean;
    cancellationFee: number;
    freeSeatSelection: boolean;
    mealIncluded: boolean;
  };
};