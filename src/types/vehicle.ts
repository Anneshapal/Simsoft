export interface Vehicle {
  id: string;
  name: string;
  category: 'compact' | 'sedan' | 'suv' | 'luxury' | 'electric';
  image: string;
  images: string[];
  pricePerDay: number;
  priceWithDriver: number;
  transmission: 'automatic' | 'manual';
  fuelType: 'petrol' | 'diesel' | 'electric' | 'hybrid';
  variants?: VehicleVariant[];
  seats: number;
  doors: number;
  airConditioning: boolean;
  unlimited: boolean;
  available: boolean;
  rating: number;
  reviews: number;
  features: string[];
  specs: {
    engine: string;
    power: string;
    fuelConsumption: string;
    luggage: string;
    displacement: string; // Engine displacement in CC
    topSpeed: string;
    acceleration: string; // 0-100 kmph
    groundClearance: string;
    wheelbase: string;
    fuelTankCapacity: string;
    kerbWeight: string;
    length: string;
    width: string;
    height: string;
    tyrePressure: string;
    turningRadius: string;
  };
  manufacturingYear: number;
  modelYear: number;
  registrationYear: number;
  insuranceValid: string;
  pollutionValid: string;
  lastServiceDate: string;
  nextServiceDue: string;
  ownershipType: 'first-owner' | 'second-owner' | 'multi-owner';
  registrationState: string;
  optimalFor: 'self-drive' | 'with-driver' | 'both'; // New field to categorize vehicles
  serviceHighlights?: string[]; // Service-specific highlights
}

export interface VehicleVariant {
  id: string;
  name: string;
  fuelType: 'petrol' | 'diesel';
  engine: string;
  power: string;
  fuelConsumption: string;
  priceAdjustment: number; // Additional cost per day
}

export interface SearchFilters {
  category: string[];
  priceRange: [number, number];
  transmission: string[];
  fuelType: string[];
  features: string[];
  rentalType: string[]; // 'self-drive' or 'with-driver'
}

export interface BookingDetails {
  vehicle: Vehicle | null;
  rentalType: 'self-drive' | 'with-driver';
  selectedVariant?: VehicleVariant;
  pickupDate: Date | null;
  dropoffDate: Date | null;
  pickupTime: string;
  dropoffTime: string;
  pickupLocation: string;
  dropoffLocation: string;
}