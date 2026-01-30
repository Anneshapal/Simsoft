import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Vehicle } from '../types/vehicle';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  ShoppingCart, 
  Trash2, 
  ArrowLeft, 
  Star, 
  Users, 
  Cog, 
  Fuel, 
  Calendar,
  MapPin,
  CreditCard,
  CheckCircle
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface CartViewProps {
  vehicles: Vehicle[];
  onBack: () => void;
  onRemove: (vehicleId: string) => void;
  onClear: () => void;
  onCheckout: () => void;
  onViewDetails: (vehicle: Vehicle) => void;
}

export function CartView({ vehicles, onBack, onRemove, onClear, onCheckout, onViewDetails }: CartViewProps) {
  const [selectedRentalTypes, setSelectedRentalTypes] = useState<Record<string, 'self-drive' | 'with-driver'>>({});
  
  // Calculate totals
  const calculateTotals = () => {
    const subtotal = vehicles.reduce((total, vehicle) => {
      const rentalType = selectedRentalTypes[vehicle.id] || 'self-drive';
      const price = rentalType === 'with-driver' ? vehicle.priceWithDriver : vehicle.pricePerDay;
      return total + price;
    }, 0);
    
    const taxes = subtotal * 0.18; // 18% GST
    const serviceFee = vehicles.length * 99; // ₹99 per vehicle
    const total = subtotal + taxes + serviceFee;
    
    return { subtotal, taxes, serviceFee, total };
  };

  const totals = calculateTotals();

  const handleRentalTypeChange = (vehicleId: string, rentalType: 'self-drive' | 'with-driver') => {
    setSelectedRentalTypes(prev => ({
      ...prev,
      [vehicleId]: rentalType
    }));
  };

  if (vehicles.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6 pb-24">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            onClick={onBack}
            className="gap-2"
            size="sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back</span>
          </Button>
          <h1 className="text-xl sm:text-2xl font-bold">Shopping Cart</h1>
        </div>

        <Card className="text-center py-16">
          <CardContent>
            <ShoppingCart className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">Your cart is empty</h3>
            <p className="text-muted-foreground mb-6">
              Add some vehicles to your cart to get started with your rental booking.
            </p>
            <Button onClick={onBack} className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Continue Shopping
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={onBack}
            className="gap-2"
            size="sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back</span>
          </Button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Shopping Cart</h1>
            <p className="text-muted-foreground">
              {vehicles.length} vehicle{vehicles.length !== 1 ? 's' : ''} in your cart
            </p>
          </div>
        </div>
        
        {vehicles.length > 0 && (
          <Button
            variant="outline"
            onClick={onClear}
            className="gap-2 text-destructive hover:text-destructive"
            size="sm"
          >
            <Trash2 className="w-4 h-4" />
            Clear Cart
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence mode="popLayout">
            {vehicles.map((vehicle) => {
              const selectedRentalType = selectedRentalTypes[vehicle.id] || 'self-drive';
              const price = selectedRentalType === 'with-driver' ? vehicle.priceWithDriver : vehicle.pricePerDay;
              
              return (
                <motion.div
                  key={vehicle.id}
                  layout
                  initial={{ opacity: 1, height: 'auto', scale: 1 }}
                  exit={{ opacity: 0, height: 0, scale: 0.8 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                >
                  <Card className="overflow-hidden">
                    <CardContent className="p-0">
                      <div className="flex flex-col sm:flex-row">
                        {/* Vehicle Image */}
                        <div className="relative sm:w-64 flex-shrink-0">
                          <ImageWithFallback
                            src={vehicle.image}
                            alt={vehicle.name}
                            className="w-full h-48 sm:h-full object-cover"
                          />
                          <div className="absolute top-3 left-3">
                            <Badge variant="secondary" className="bg-background/90 text-foreground">
                              {vehicle.category.charAt(0).toUpperCase() + vehicle.category.slice(1)}
                            </Badge>
                          </div>
                        </div>

                        {/* Vehicle Details */}
                        <div className="flex-1 p-6">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-4">
                            <div className="mb-4 sm:mb-0">
                              <h3 className="text-xl font-semibold mb-2">{vehicle.name}</h3>
                              <div className="flex items-center gap-1 mb-3">
                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                <span className="text-sm font-medium">{vehicle.rating}</span>
                                <span className="text-sm text-muted-foreground">({vehicle.reviews} reviews)</span>
                              </div>

                              {/* Vehicle Features */}
                              <div className="grid grid-cols-3 gap-4 mb-4 text-sm text-muted-foreground">
                                <div className="flex items-center gap-2">
                                  <Users className="w-4 h-4" />
                                  <span>{vehicle.seats} seats</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Cog className="w-4 h-4" />
                                  <span>{vehicle.transmission === 'automatic' ? 'Auto' : 'Manual'}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Fuel className="w-4 h-4" />
                                  <span className="capitalize">{vehicle.fuelType}</span>
                                </div>
                              </div>
                            </div>

                            {/* Pricing and Actions */}
                            <div className="text-right sm:ml-6">
                              <div className="text-2xl font-bold text-primary mb-2">
                                ₹{price.toLocaleString('en-IN')}
                              </div>
                              <div className="text-sm text-muted-foreground mb-4">per day</div>
                              
                              <div className="flex gap-2 mb-4">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => onViewDetails(vehicle)}
                                  className="flex-1"
                                >
                                  View Details
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    console.log('Removing vehicle:', vehicle.id);
                                    onRemove(vehicle.id);
                                  }}
                                  className="text-destructive hover:text-destructive p-2"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </div>

                          {/* Rental Type Selection */}
                          <div className="border-t pt-4">
                            <div className="text-sm font-medium mb-3">Rental Type:</div>
                            <div className="grid grid-cols-2 gap-3">
                              <Button
                                variant={selectedRentalType === 'self-drive' ? 'default' : 'outline'}
                                onClick={() => handleRentalTypeChange(vehicle.id, 'self-drive')}
                                className="justify-start gap-2 h-12"
                              >
                                <div className="text-left">
                                  <div className="font-medium">Self Drive</div>
                                  <div className="text-xs opacity-80">
                                    ₹{vehicle.pricePerDay.toLocaleString('en-IN')}/day
                                  </div>
                                </div>
                              </Button>
                              <Button
                                variant={selectedRentalType === 'with-driver' ? 'default' : 'outline'}
                                onClick={() => handleRentalTypeChange(vehicle.id, 'with-driver')}
                                className="justify-start gap-2 h-12"
                              >
                                <div className="text-left">
                                  <div className="font-medium">With Driver</div>
                                  <div className="text-xs opacity-80">
                                    ₹{vehicle.priceWithDriver.toLocaleString('en-IN')}/day
                                  </div>
                                </div>
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Items Breakdown */}
              <div className="space-y-3">
                {vehicles.map((vehicle) => {
                  const selectedRentalType = selectedRentalTypes[vehicle.id] || 'self-drive';
                  const price = selectedRentalType === 'with-driver' ? vehicle.priceWithDriver : vehicle.pricePerDay;
                  
                  return (
                    <div key={vehicle.id} className="flex justify-between text-sm">
                      <div className="flex-1 truncate">
                        <div className="font-medium truncate">{vehicle.name}</div>
                        <div className="text-muted-foreground text-xs">
                          {selectedRentalType === 'with-driver' ? 'With Driver' : 'Self Drive'}
                        </div>
                      </div>
                      <div className="font-medium">
                        ₹{price.toLocaleString('en-IN')}
                      </div>
                    </div>
                  );
                })}
              </div>

              <Separator />

              {/* Totals */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal ({vehicles.length} items)</span>
                  <span>₹{totals.subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Service Fee</span>
                  <span>₹{totals.serviceFee.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes & Fees (18% GST)</span>
                  <span>₹{totals.taxes.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <Separator />

              <div className="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span className="text-primary">₹{totals.total.toLocaleString('en-IN')}</span>
              </div>

              <div className="text-xs text-muted-foreground">
                *Final amount may vary based on booking duration and additional services
              </div>

              {/* Checkout Button */}
              <Button 
                onClick={onCheckout}
                className="w-full h-12 gap-2"
                size="lg"
              >
                <CheckCircle className="w-5 h-5" />
                Proceed to Checkout
              </Button>

              {/* Additional Info */}
              <div className="space-y-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Calendar className="w-3 h-3" />
                  <span>Flexible date changes</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3 h-3" />
                  <span>Multiple pickup locations</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3 h-3" />
                  <span>24/7 customer support</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}