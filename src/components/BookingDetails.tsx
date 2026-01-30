import { useState } from 'react';
import { ArrowLeft, Calendar, Clock, MapPin, CreditCard, CheckCircle, Map } from 'lucide-react';
import { InteractiveLocationMap } from './InteractiveLocationMap';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { Vehicle, BookingDetails as BookingDetailsType } from '../types/vehicle';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface BookingDetailsProps {
  bookingDetails: BookingDetailsType;
  onBack: () => void;
  onBookingChange: (details: BookingDetailsType) => void;
  onConfirmBooking: () => void;
}

export function BookingDetails({ bookingDetails, onBack, onBookingChange, onConfirmBooking }: BookingDetailsProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const vehicle = bookingDetails.vehicle;

  if (!vehicle) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="text-center">
          <div className="text-xl font-semibold mb-2">No vehicle selected</div>
          <Button onClick={onBack}>Go back to select a vehicle</Button>
        </div>
      </div>
    );
  }

  const handleDateChange = (field: 'pickupDate' | 'dropoffDate', value: string) => {
    const date = value ? new Date(value) : null;
    onBookingChange({
      ...bookingDetails,
      [field]: date
    });
  };

  const handleFieldChange = (field: keyof BookingDetailsType, value: string) => {
    onBookingChange({
      ...bookingDetails,
      [field]: value
    });
  };

  const calculateDays = () => {
    if (!bookingDetails.pickupDate || !bookingDetails.dropoffDate) return 0;
    const diffTime = bookingDetails.dropoffDate.getTime() - bookingDetails.pickupDate.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const calculateTotal = () => {
    const days = calculateDays();
    // Calculate base price based on rental type
    const dailyRate = bookingDetails.rentalType === 'with-driver' ? vehicle.priceWithDriver : vehicle.pricePerDay;
    // Add variant adjustment if applicable
    const variantAdjustment = bookingDetails.selectedVariant?.priceAdjustment || 0;
    const adjustedDailyRate = dailyRate + variantAdjustment;
    
    const basePrice = days * adjustedDailyRate;
    const insurance = basePrice * 0.15; // 15% insurance
    const taxes = basePrice * 0.08; // 8% taxes
    return {
      days,
      dailyRate: adjustedDailyRate,
      basePrice,
      insurance,
      taxes,
      total: basePrice + insurance + taxes
    };
  };

  const pricing = calculateTotal();

  const formatDate = (date: Date | null) => {
    if (!date) return '';
    return date.toISOString().split('T')[0];
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!bookingDetails.pickupDate) newErrors.pickupDate = 'Pickup date is required';
    if (!bookingDetails.dropoffDate) newErrors.dropoffDate = 'Drop-off date is required';
    if (!bookingDetails.pickupLocation) newErrors.pickupLocation = 'Pickup location is required';
    if (!bookingDetails.dropoffLocation) newErrors.dropoffLocation = 'Drop-off location is required';
    
    if (bookingDetails.pickupDate && bookingDetails.dropoffDate) {
      if (bookingDetails.dropoffDate <= bookingDetails.pickupDate) {
        newErrors.dropoffDate = 'Drop-off date must be after pickup date';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleConfirm = () => {
    if (validateForm()) {
      onConfirmBooking();
    }
  };

  const categoryColors = {
    compact: 'bg-blue-100 text-blue-800',
    sedan: 'bg-green-100 text-green-800',
    suv: 'bg-orange-100 text-orange-800',
    luxury: 'bg-purple-100 text-purple-800',
    electric: 'bg-emerald-100 text-emerald-800'
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" onClick={onBack} className="gap-2 touch-target">
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Back</span>
        </Button>
        <h1 className="text-xl sm:text-2xl font-bold">Booking Details</h1>
        <div className="w-16"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {/* Booking Form */}
        <div className="space-y-6">
          {/* Rental Dates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Rental Dates
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="pickup-date">Pickup Date</Label>
                  <Input
                    id="pickup-date"
                    type="date"
                    value={formatDate(bookingDetails.pickupDate)}
                    onChange={(e) => handleDateChange('pickupDate', e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className={errors.pickupDate ? 'border-red-500' : ''}
                  />
                  {errors.pickupDate && (
                    <div className="text-sm text-red-500 mt-1">{errors.pickupDate}</div>
                  )}
                </div>
                <div>
                  <Label htmlFor="dropoff-date">Drop-off Date</Label>
                  <Input
                    id="dropoff-date"
                    type="date"
                    value={formatDate(bookingDetails.dropoffDate)}
                    onChange={(e) => handleDateChange('dropoffDate', e.target.value)}
                    min={formatDate(bookingDetails.pickupDate) || new Date().toISOString().split('T')[0]}
                    className={errors.dropoffDate ? 'border-red-500' : ''}
                  />
                  {errors.dropoffDate && (
                    <div className="text-sm text-red-500 mt-1">{errors.dropoffDate}</div>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="pickup-time">Pickup Time</Label>
                  <Select value={bookingDetails.pickupTime} onValueChange={(value) => handleFieldChange('pickupTime', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select time" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 24 }, (_, i) => {
                        const hour = i.toString().padStart(2, '0');
                        return (
                          <SelectItem key={i} value={`${hour}:00`}>
                            {hour}:00
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="dropoff-time">Drop-off Time</Label>
                  <Select value={bookingDetails.dropoffTime} onValueChange={(value) => handleFieldChange('dropoffTime', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select time" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 24 }, (_, i) => {
                        const hour = i.toString().padStart(2, '0');
                        return (
                          <SelectItem key={i} value={`${hour}:00`}>
                            {hour}:00
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Pickup & Drop-off Locations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Locations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Interactive Map */}
              <InteractiveLocationMap
                pickupLocation={bookingDetails.pickupLocation}
                dropoffLocation={bookingDetails.dropoffLocation}
                onPickupChange={(locationId) => handleFieldChange('pickupLocation', locationId)}
                onDropoffChange={(locationId) => handleFieldChange('dropoffLocation', locationId)}
              />

              {/* Dropdown Selectors (for backup/accessibility) */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                <div>
                  <Label htmlFor="pickup-location">Pickup Location</Label>
                  <Select value={bookingDetails.pickupLocation} onValueChange={(value) => handleFieldChange('pickupLocation', value)}>
                    <SelectTrigger className={errors.pickupLocation ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select pickup location" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="airport">Indira Gandhi Airport</SelectItem>
                      <SelectItem value="downtown">Connaught Place</SelectItem>
                      <SelectItem value="train-station">New Delhi Railway Station</SelectItem>
                      <SelectItem value="hotel">Hotel Delivery</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.pickupLocation && (
                    <div className="text-sm text-red-500 mt-1">{errors.pickupLocation}</div>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="dropoff-location">Drop-off Location</Label>
                  <Select value={bookingDetails.dropoffLocation} onValueChange={(value) => handleFieldChange('dropoffLocation', value)}>
                    <SelectTrigger className={errors.dropoffLocation ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select drop-off location" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="airport">Indira Gandhi Airport</SelectItem>
                      <SelectItem value="downtown">Connaught Place</SelectItem>
                      <SelectItem value="train-station">New Delhi Railway Station</SelectItem>
                      <SelectItem value="hotel">Hotel Pickup</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.dropoffLocation && (
                    <div className="text-sm text-red-500 mt-1">{errors.dropoffLocation}</div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Location Details Summary */}
          {(bookingDetails.pickupLocation || bookingDetails.dropoffLocation) && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Map className="w-5 h-5" />
                  Selected Locations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {bookingDetails.pickupLocation && (
                    <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="font-medium text-sm">Pickup Location</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        📍 {bookingDetails.pickupLocation === 'airport' && 'Indira Gandhi International Airport, Terminal 3'}
                        {bookingDetails.pickupLocation === 'downtown' && 'Connaught Place, Block A, Central Delhi'}
                        {bookingDetails.pickupLocation === 'train-station' && 'New Delhi Railway Station, Main Entrance'}
                        {bookingDetails.pickupLocation === 'hotel' && 'Your hotel address (specified during booking)'}
                      </div>
                    </div>
                  )}
                  
                  {bookingDetails.dropoffLocation && (
                    <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                        <span className="font-medium text-sm">Drop-off Location</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        📍 {bookingDetails.dropoffLocation === 'airport' && 'Indira Gandhi International Airport, Terminal 3'}
                        {bookingDetails.dropoffLocation === 'downtown' && 'Connaught Place, Block A, Central Delhi'}
                        {bookingDetails.dropoffLocation === 'train-station' && 'New Delhi Railway Station, Main Entrance'}
                        {bookingDetails.dropoffLocation === 'hotel' && 'Your hotel address (specified during booking)'}
                      </div>
                    </div>
                  )}
                  
                  <div className="text-xs text-primary bg-primary/10 p-2 rounded">
                    💡 Our representative will contact you 30 minutes before pickup with exact location details and directions
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Booking Summary */}
        <div className="space-y-6">
          {/* Selected Vehicle */}
          <Card>
            <CardHeader>
              <CardTitle>Selected Vehicle</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <ImageWithFallback
                  src={vehicle.image}
                  alt={vehicle.name}
                  className="w-24 h-16 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <Badge className={`mb-1 ${categoryColors[vehicle.category]}`}>
                        {vehicle.category.charAt(0).toUpperCase() + vehicle.category.slice(1)}
                      </Badge>
                      <h4 className="font-semibold">{vehicle.name}</h4>
                      <div className="text-sm text-muted-foreground">
                        {vehicle.seats} passengers • {vehicle.transmission} • {bookingDetails.selectedVariant?.fuelType || vehicle.fuelType}
                      </div>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="outline" className="text-xs">
                          {bookingDetails.rentalType === 'with-driver' ? 'With Driver' : 'Self Drive'}
                        </Badge>
                        {bookingDetails.selectedVariant && (
                          <Badge variant="secondary" className="text-xs">
                            {bookingDetails.selectedVariant.name}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">₹{pricing.dailyRate.toLocaleString('en-IN')}</div>
                      <div className="text-sm text-muted-foreground">per day</div>
                      {bookingDetails.selectedVariant?.priceAdjustment > 0 && (
                        <div className="text-xs text-green-600">+₹{bookingDetails.selectedVariant.priceAdjustment} variant</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Price Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Price Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span>Rental ({pricing.days} day{pricing.days !== 1 ? 's' : ''})</span>
                <span>₹{pricing.basePrice.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Insurance & Protection</span>
                <span>₹{Math.round(pricing.insurance).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Taxes & Fees</span>
                <span>₹{Math.round(pricing.taxes).toLocaleString('en-IN')}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>₹{Math.round(pricing.total).toLocaleString('en-IN')}</span>
              </div>
              
              <div className="mt-4 p-3 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2 text-green-700">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Free Cancellation</span>
                </div>
                <div className="text-xs text-green-600 mt-1">
                  Cancel up to 24 hours before pickup for a full refund
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Proceed to Payment */}
          <Button 
            onClick={handleConfirm}
            size="lg"
            className="w-full h-12 text-base font-semibold touch-target transition-all duration-200 hover:shadow-lg active:scale-98"
            disabled={pricing.days === 0}
          >
            Proceed to Payment - ₹{Math.round(pricing.total).toLocaleString('en-IN')}
          </Button>
        </div>
      </div>
    </div>
  );
}