import { useState } from 'react';
import { Filter, SlidersHorizontal, X, Grid, List, Map } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { Slider } from './ui/slider';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { SearchFilters as SearchFiltersType } from '../types/vehicle';

interface SearchFiltersProps {
  filters: SearchFiltersType;
  onFiltersChange: (filters: SearchFiltersType) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  showMap: boolean;
  onMapToggle: () => void;
}

export function SearchFilters({
  filters,
  onFiltersChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  showMap,
  onMapToggle
}: SearchFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);

  const categories = [
    { id: 'compact', label: 'Compact' },
    { id: 'sedan', label: 'Sedan' },
    { id: 'suv', label: 'SUV' },
    { id: 'luxury', label: 'Luxury' },
    { id: 'electric', label: 'Electric' }
  ];

  const transmissions = [
    { id: 'automatic', label: 'Automatic' },
    { id: 'manual', label: 'Manual' }
  ];

  const fuelTypes = [
    { id: 'petrol', label: 'Petrol' },
    { id: 'diesel', label: 'Diesel' },
    { id: 'electric', label: 'Electric' },
    { id: 'hybrid', label: 'Hybrid' }
  ];

  const features = [
    { id: 'gps', label: 'GPS Navigation' },
    { id: 'bluetooth', label: 'Bluetooth' },
    { id: 'usb', label: 'USB Charging' },
    { id: 'premium-audio', label: 'Premium Audio' },
    { id: 'heated-seats', label: 'Heated Seats' },
    { id: 'sunroof', label: 'Sunroof' },
    { id: 'leather', label: 'Leather Seats' }
  ];

  const rentalTypes = [
    { id: 'self-drive', label: 'Self Drive' },
    { id: 'with-driver', label: 'With Driver' }
  ];

  const handleCategoryChange = (category: string, checked: boolean) => {
    const newCategories = checked
      ? [...filters.category, category]
      : filters.category.filter(c => c !== category);
    
    onFiltersChange({
      ...filters,
      category: newCategories
    });
  };

  const handleTransmissionChange = (transmission: string, checked: boolean) => {
    const newTransmissions = checked
      ? [...filters.transmission, transmission]
      : filters.transmission.filter(t => t !== transmission);
    
    onFiltersChange({
      ...filters,
      transmission: newTransmissions
    });
  };

  const handleFuelTypeChange = (fuelType: string, checked: boolean) => {
    const newFuelTypes = checked
      ? [...filters.fuelType, fuelType]
      : filters.fuelType.filter(f => f !== fuelType);
    
    onFiltersChange({
      ...filters,
      fuelType: newFuelTypes
    });
  };

  const handleFeatureChange = (feature: string, checked: boolean) => {
    const newFeatures = checked
      ? [...filters.features, feature]
      : filters.features.filter(f => f !== feature);
    
    onFiltersChange({
      ...filters,
      features: newFeatures
    });
  };

  const handleRentalTypeChange = (rentalType: string, checked: boolean) => {
    const newRentalTypes = checked
      ? [...filters.rentalType, rentalType]
      : filters.rentalType.filter(r => r !== rentalType);
    
    onFiltersChange({
      ...filters,
      rentalType: newRentalTypes
    });
  };

  const handlePriceRangeChange = (value: number[]) => {
    onFiltersChange({
      ...filters,
      priceRange: [value[0], value[1]]
    });
  };

  const clearFilters = () => {
    onFiltersChange({
      category: [],
      priceRange: [0, 15000],
      transmission: [],
      fuelType: [],
      features: [],
      rentalType: []
    });
  };

  const activeFiltersCount = filters.category.length + filters.transmission.length + filters.fuelType.length + filters.features.length + filters.rentalType.length;

  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-4">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" className="gap-2">
              <Filter className="w-4 h-4" />
              Filters
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent className="w-80 overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>
            
            <div className="space-y-6 mt-6">
              {/* Rental Type */}
              <div>
                <Label className="text-sm font-medium">Rental Type</Label>
                <div className="space-y-3 mt-3">
                  {rentalTypes.map(rentalType => (
                    <div key={rentalType.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`rental-${rentalType.id}`}
                        checked={filters.rentalType.includes(rentalType.id)}
                        onCheckedChange={(checked) => handleRentalTypeChange(rentalType.id, !!checked)}
                      />
                      <Label htmlFor={`rental-${rentalType.id}`} className="text-sm">
                        {rentalType.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Price Range */}
              <div>
                <Label className="text-sm font-medium">Price Range (per day)</Label>
                <div className="mt-3 px-3">
                  <Slider
                    value={filters.priceRange}
                    onValueChange={handlePriceRangeChange}
                    max={15000}
                    min={0}
                    step={500}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground mt-2">
                    <span>₹{filters.priceRange[0].toLocaleString('en-IN')}</span>
                    <span>₹{filters.priceRange[1].toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Vehicle Category */}
              <div>
                <Label className="text-sm font-medium">Vehicle Category</Label>
                <div className="space-y-3 mt-3">
                  {categories.map(category => (
                    <div key={category.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`category-${category.id}`}
                        checked={filters.category.includes(category.id)}
                        onCheckedChange={(checked) => handleCategoryChange(category.id, !!checked)}
                      />
                      <Label htmlFor={`category-${category.id}`} className="text-sm">
                        {category.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Transmission */}
              <div>
                <Label className="text-sm font-medium">Transmission</Label>
                <div className="space-y-3 mt-3">
                  {transmissions.map(transmission => (
                    <div key={transmission.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`transmission-${transmission.id}`}
                        checked={filters.transmission.includes(transmission.id)}
                        onCheckedChange={(checked) => handleTransmissionChange(transmission.id, !!checked)}
                      />
                      <Label htmlFor={`transmission-${transmission.id}`} className="text-sm">
                        {transmission.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Fuel Type */}
              <div>
                <Label className="text-sm font-medium">Fuel Type</Label>
                <div className="space-y-3 mt-3">
                  {fuelTypes.map(fuelType => (
                    <div key={fuelType.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`fuel-${fuelType.id}`}
                        checked={filters.fuelType.includes(fuelType.id)}
                        onCheckedChange={(checked) => handleFuelTypeChange(fuelType.id, !!checked)}
                      />
                      <Label htmlFor={`fuel-${fuelType.id}`} className="text-sm">
                        {fuelType.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Features */}
              <div>
                <Label className="text-sm font-medium">Features</Label>
                <div className="space-y-3 mt-3">
                  {features.map(feature => (
                    <div key={feature.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`feature-${feature.id}`}
                        checked={filters.features.includes(feature.id)}
                        onCheckedChange={(checked) => handleFeatureChange(feature.id, !!checked)}
                      />
                      <Label htmlFor={`feature-${feature.id}`} className="text-sm">
                        {feature.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              <Button onClick={clearFilters} variant="outline" className="w-full">
                Clear All Filters
              </Button>
            </div>
          </SheetContent>
        </Sheet>

        {/* Active Filters */}
        {activeFiltersCount > 0 && (
          <div className="flex items-center gap-2">
            {filters.category.map(category => (
              <Badge key={category} variant="secondary" className="gap-1">
                {category}
                <X
                  className="w-3 h-3 cursor-pointer"
                  onClick={() => handleCategoryChange(category, false)}
                />
              </Badge>
            ))}
            {filters.transmission.map(transmission => (
              <Badge key={transmission} variant="secondary" className="gap-1">
                {transmission}
                <X
                  className="w-3 h-3 cursor-pointer"
                  onClick={() => handleTransmissionChange(transmission, false)}
                />
              </Badge>
            ))}
            {filters.fuelType.map(fuelType => (
              <Badge key={fuelType} variant="secondary" className="gap-1">
                {fuelType}
                <X
                  className="w-3 h-3 cursor-pointer"
                  onClick={() => handleFuelTypeChange(fuelType, false)}
                />
              </Badge>
            ))}
            {filters.rentalType.map(rentalType => (
              <Badge key={rentalType} variant="secondary" className="gap-1">
                {rentalType === 'self-drive' ? 'Self Drive' : 'With Driver'}
                <X
                  className="w-3 h-3 cursor-pointer"
                  onClick={() => handleRentalTypeChange(rentalType, false)}
                />
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Select value={sortBy} onValueChange={onSortChange}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="price-low">Price: Low to High</SelectItem>
            <SelectItem value="price-high">Price: High to Low</SelectItem>
            <SelectItem value="rating">Highest Rated</SelectItem>
            <SelectItem value="popular">Most Popular</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex items-center border rounded-md">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onViewModeChange('grid')}
            className="rounded-r-none"
          >
            <Grid className="w-4 h-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onViewModeChange('list')}
            className="rounded-l-none rounded-r-none border-x"
          >
            <List className="w-4 h-4" />
          </Button>
          <Button
            variant={showMap ? 'default' : 'ghost'}
            size="sm"
            onClick={onMapToggle}
            className="rounded-l-none"
          >
            <Map className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}