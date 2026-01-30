import { useState } from 'react';
import { Search, MapPin, Calendar, Car, ChevronDown } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { SearchFilters as SearchFiltersType } from '../types/vehicle';

interface HeroSearchProps {
  onSearch: (searchParams: {
    pickupLocation: string;
    dropoffLocation: string;
    pickupDate: string;
    dropoffDate: string;
    vehicleType: string;
  }) => void;
  onFiltersChange: (filters: SearchFiltersType) => void;
}

export function HeroSearch({ onSearch, onFiltersChange }: HeroSearchProps) {
  const [searchParams, setSearchParams] = useState({
    pickupLocation: '',
    dropoffLocation: '',
    pickupDate: '',
    dropoffDate: '',
    vehicleType: '',
    rentalType: 'self-drive'
  });

  const handleInputChange = (field: string, value: string) => {
    setSearchParams(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSearch = () => {
    onSearch(searchParams);
    
    // Update filters based on vehicle type selection
    if (searchParams.vehicleType) {
      onFiltersChange({
        category: searchParams.vehicleType === 'any' ? [] : [searchParams.vehicleType],
        priceRange: [0, 15000],
        transmission: [],
        fuelType: [],
        features: []
      });
    }
  };

  const locations = [
    'Indira Gandhi Airport',
    'Connaught Place',
    'New Delhi Railway Station',
    'Gurgaon Cyber City',
    'Noida Sector 18',
    'Khan Market',
    'Saket Select City Mall',
    'Dwarka Sector 21'
  ];

  const vehicleTypes = [
    { value: 'any', label: 'Any Vehicle Type' },
    { value: 'compact', label: 'Compact' },
    { value: 'sedan', label: 'Sedan' },
    { value: 'suv', label: 'SUV' },
    { value: 'luxury', label: 'Luxury' },
    { value: 'electric', label: 'Electric' }
  ];

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  return (
    <div className="relative">
      {/* Hero Background */}
      <div className="relative bg-gradient-to-r from-primary/90 to-primary/70 text-primary-foreground">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-20"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 py-16 sm:py-24">
          <div className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
              Find Your Perfect
              <span className="block bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                Rental Car
              </span>
            </h1>
            <p className="text-xl sm:text-2xl text-primary-foreground/90 max-w-3xl mx-auto">
              Choose from our premium fleet of vehicles for your next adventure. 
              Easy booking, competitive prices, and exceptional service.
            </p>
          </div>

          {/* Search Card */}
          <Card className="max-w-6xl mx-auto shadow-2xl">
            <CardContent className="p-6 sm:p-8">
              {/* Rental Type Selection */}
              <div className="mb-6">
                <Label className="flex items-center gap-2 mb-3 text-lg font-semibold">
                  <Car className="w-5 h-5 text-muted-foreground" />
                  Choose Your Rental Option
                </Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Card 
                    className={`cursor-pointer transition-all duration-200 border-2 ${
                      searchParams.rentalType === 'self-drive' 
                        ? 'border-primary bg-primary/5 shadow-md' 
                        : 'border-border hover:border-primary/50 hover:shadow-sm'
                    }`}
                    onClick={() => handleInputChange('rentalType', 'self-drive')}
                  >
                    <CardContent className="p-4 text-center">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Car className="w-6 h-6 text-primary" />
                      </div>
                      <h3 className="font-semibold mb-2">Self Drive</h3>
                      <p className="text-sm text-muted-foreground">Drive yourself with complete freedom</p>
                    </CardContent>
                  </Card>
                  
                  <Card 
                    className={`cursor-pointer transition-all duration-200 border-2 ${
                      searchParams.rentalType === 'with-driver' 
                        ? 'border-primary bg-primary/5 shadow-md' 
                        : 'border-border hover:border-primary/50 hover:shadow-sm'
                    }`}
                    onClick={() => handleInputChange('rentalType', 'with-driver')}
                  >
                    <CardContent className="p-4 text-center">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Car className="w-6 h-6 text-primary" />
                      </div>
                      <h3 className="font-semibold mb-2">With Driver</h3>
                      <p className="text-sm text-muted-foreground">Professional chauffeur included</p>
                    </CardContent>
                  </Card>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-5 gap-4 sm:gap-6">
                {/* Pickup Location */}
                <div className="xl:col-span-1">
                  <Label htmlFor="pickup-location" className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    Pickup Location
                  </Label>
                  <Select value={searchParams.pickupLocation} onValueChange={(value) => handleInputChange('pickupLocation', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map(location => (
                        <SelectItem key={location} value={location.toLowerCase().replace(/\s+/g, '-')}>
                          {location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Dropoff Location */}
                <div className="xl:col-span-1">
                  <Label htmlFor="dropoff-location" className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    Drop-off Location
                  </Label>
                  <Select value={searchParams.dropoffLocation} onValueChange={(value) => handleInputChange('dropoffLocation', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map(location => (
                        <SelectItem key={location} value={location.toLowerCase().replace(/\s+/g, '-')}>
                          {location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Pickup Date */}
                <div className="xl:col-span-1">
                  <Label htmlFor="pickup-date" className="flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    Pickup Date
                  </Label>
                  <Input
                    id="pickup-date"
                    type="date"
                    value={searchParams.pickupDate}
                    onChange={(e) => handleInputChange('pickupDate', e.target.value)}
                    min={today}
                    className="w-full"
                  />
                </div>

                {/* Dropoff Date */}
                <div className="xl:col-span-1">
                  <Label htmlFor="dropoff-date" className="flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    Drop-off Date
                  </Label>
                  <Input
                    id="dropoff-date"
                    type="date"
                    value={searchParams.dropoffDate}
                    onChange={(e) => handleInputChange('dropoffDate', e.target.value)}
                    min={searchParams.pickupDate || today}
                    className="w-full"
                  />
                </div>

                {/* Vehicle Type */}
                <div className="xl:col-span-1">
                  <Label htmlFor="vehicle-type" className="flex items-center gap-2 mb-2">
                    <Car className="w-4 h-4 text-muted-foreground" />
                    Vehicle Type
                  </Label>
                  <Select value={searchParams.vehicleType} onValueChange={(value) => handleInputChange('vehicleType', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Any type" />
                    </SelectTrigger>
                    <SelectContent>
                      {vehicleTypes.map(type => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Search Button */}
              <div className="flex justify-center mt-6">
                <Button 
                  onClick={handleSearch}
                  size="lg"
                  className="px-8 py-3 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                >
                  <Search className="w-5 h-5 mr-2" />
                  Search Available Cars
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8 mt-16 text-center">
            <div>
              <div className="text-3xl sm:text-4xl font-bold mb-2">500+</div>
              <div className="text-primary-foreground/80">Vehicles Available</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-bold mb-2">50+</div>
              <div className="text-primary-foreground/80">Pickup Locations</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-bold mb-2">24/7</div>
              <div className="text-primary-foreground/80">Customer Support</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-bold mb-2">4.8★</div>
              <div className="text-primary-foreground/80">Customer Rating</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}