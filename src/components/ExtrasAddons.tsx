import { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Switch } from './ui/switch';
import { ArrowLeft, Navigation, Baby, UserPlus, Shield, Fuel, Wifi, Smartphone, Wrench, Sparkles, Check } from 'lucide-react';
import { BookingDetails as BookingDetailsType } from '../types/vehicle';

interface AddOn {
  id: string;
  name: string;
  description: string;
  price: number;
  priceUnit: 'day' | 'trip';
  icon: React.ComponentType<any>;
  popular?: boolean;
  recommended?: boolean;
}

interface ExtrasAddonsProps {
  bookingDetails: BookingDetailsType;
  onBack: () => void;
  onContinue: (selectedAddons: string[]) => void;
  onSkip: () => void;
}

const addOns: AddOn[] = [
  {
    id: 'gps',
    name: 'GPS Navigation',
    description: 'Built-in GPS with real-time traffic updates',
    price: 250,
    priceUnit: 'day',
    icon: Navigation,
    popular: true
  },
  {
    id: 'baby-seat',
    name: 'Baby/Child Seat',
    description: 'Safe and comfortable seating for children',
    price: 300,
    priceUnit: 'day',
    icon: Baby,
    recommended: true
  },
  {
    id: 'additional-driver',
    name: 'Additional Driver',
    description: 'Add another authorized driver to your rental',
    price: 500,
    priceUnit: 'trip',
    icon: UserPlus
  },
  {
    id: 'insurance-plus',
    name: 'Premium Insurance',
    description: 'Enhanced coverage with zero deductible',
    price: 800,
    priceUnit: 'day',
    icon: Shield,
    recommended: true
  },
  {
    id: 'fuel-package',
    name: 'Fuel Package',
    description: 'Pre-paid fuel - return with any fuel level',
    price: 2000,
    priceUnit: 'trip',
    icon: Fuel,
    popular: true
  },
  {
    id: 'wifi-hotspot',
    name: 'WiFi Hotspot',
    description: 'High-speed internet access on the go',
    price: 400,
    priceUnit: 'day',
    icon: Wifi
  },
  {
    id: 'phone-charger',
    name: 'Phone Charger Kit',
    description: 'Universal charging cables and power bank',
    price: 150,
    priceUnit: 'trip',
    icon: Smartphone
  },
  {
    id: 'roadside-assistance',
    name: 'Roadside Assistance',
    description: '24/7 emergency support and towing',
    price: 600,
    priceUnit: 'trip',
    icon: Wrench
  },
  {
    id: 'car-wash',
    name: 'Car Wash Service',
    description: 'Professional cleaning before pickup',
    price: 800,
    priceUnit: 'trip',
    icon: Sparkles
  }
];

export function ExtrasAddons({ bookingDetails, onBack, onContinue, onSkip }: ExtrasAddonsProps) {
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  const toggleAddon = (addonId: string) => {
    setSelectedAddons(prev => 
      prev.includes(addonId) 
        ? prev.filter(id => id !== addonId)
        : [...prev, addonId]
    );
  };

  const calculateAddonTotal = () => {
    if (!bookingDetails.pickupDate || !bookingDetails.dropoffDate) return 0;
    
    const days = Math.max(1, Math.ceil(
      (new Date(bookingDetails.dropoffDate).getTime() - new Date(bookingDetails.pickupDate).getTime()) 
      / (1000 * 60 * 60 * 24)
    ));

    return selectedAddons.reduce((total, addonId) => {
      const addon = addOns.find(a => a.id === addonId);
      if (!addon) return total;
      
      return total + (addon.priceUnit === 'day' ? addon.price * days : addon.price);
    }, 0);
  };

  const calculateTotal = () => {
    const carPrice = bookingDetails.vehicle?.pricePerDay || 0;
    const days = bookingDetails.pickupDate && bookingDetails.dropoffDate 
      ? Math.max(1, Math.ceil(
          (new Date(bookingDetails.dropoffDate).getTime() - new Date(bookingDetails.pickupDate).getTime()) 
          / (1000 * 60 * 60 * 24)
        ))
      : 1;
    
    return (carPrice * days) + calculateAddonTotal();
  };

  const days = bookingDetails.pickupDate && bookingDetails.dropoffDate 
    ? Math.max(1, Math.ceil(
        (new Date(bookingDetails.dropoffDate).getTime() - new Date(bookingDetails.pickupDate).getTime()) 
        / (1000 * 60 * 60 * 24)
      ))
    : 1;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={onBack}
            className="gap-2 mb-4 p-2 h-auto hover:bg-secondary/80"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Booking Details
          </Button>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="text-3xl font-bold mb-3 text-foreground">Extras & Add-ons</h1>
            <p className="text-muted-foreground text-lg">
              Customize your ride with optional services.
            </p>
          </motion.div>
        </div>

        {/* Selected Vehicle Summary */}
        {bookingDetails.vehicle && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <Card className="p-4 mb-8 border border-border bg-card">
              <div className="flex items-center gap-4">
                <div className="w-16 h-12 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                  <img
                    src={bookingDetails.vehicle.image}
                    alt={bookingDetails.vehicle.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{bookingDetails.vehicle.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    ₹{bookingDetails.vehicle.pricePerDay.toLocaleString('en-IN')}/day × {days} day{days !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-foreground">
                    ₹{(bookingDetails.vehicle.pricePerDay * days).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Add-ons Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8"
        >
          {addOns.map((addon, index) => {
            const IconComponent = addon.icon;
            const isSelected = selectedAddons.includes(addon.id);
            const addonPrice = addon.priceUnit === 'day' ? addon.price * days : addon.price;
            
            return (
              <motion.div
                key={addon.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 + (index * 0.05) }}
              >
                <Card 
                  className={`p-4 cursor-pointer transition-all duration-200 hover:shadow-md border ${
                    isSelected 
                      ? 'border-primary bg-primary/5 shadow-sm' 
                      : 'border-border hover:border-primary/30'
                  }`}
                  onClick={() => toggleAddon(addon.id)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted'
                      }`}>
                        <IconComponent className="w-5 h-5" />
                      </div>
                      {(addon.popular || addon.recommended) && (
                        <Badge 
                          variant={addon.popular ? "default" : "secondary"}
                          className="text-xs px-2 py-1"
                        >
                          {addon.popular ? 'Popular' : 'Recommended'}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {isSelected && (
                        <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                          <Check className="w-3 h-3 text-primary-foreground" />
                        </div>
                      )}
                      <Switch
                        checked={isSelected}
                        onCheckedChange={() => toggleAddon(addon.id)}
                        className="data-[state=checked]:bg-primary"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="font-semibold text-foreground">{addon.name}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {addon.description}
                    </p>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-lg font-semibold text-primary">
                        ₹{addonPrice.toLocaleString('en-IN')}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {addon.priceUnit === 'day' 
                          ? `per day ${days > 1 ? `(₹${addon.price}/day)` : ''}`
                          : 'per trip'
                        }
                      </span>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Cost Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <Card className="p-6 mb-6 border border-border bg-card">
            <h3 className="font-semibold mb-4 text-foreground">Booking Summary</h3>
            
            <div className="space-y-3 mb-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">
                  Car Rental ({days} day{days !== 1 ? 's' : ''})
                </span>
                <span className="font-medium text-foreground">
                  ₹{bookingDetails.vehicle 
                    ? (bookingDetails.vehicle.pricePerDay * days).toLocaleString('en-IN')
                    : '0'
                  }
                </span>
              </div>
              
              {selectedAddons.length > 0 && (
                <div className="space-y-2">
                  {selectedAddons.map(addonId => {
                    const addon = addOns.find(a => a.id === addonId);
                    if (!addon) return null;
                    
                    const addonPrice = addon.priceUnit === 'day' ? addon.price * days : addon.price;
                    
                    return (
                      <div key={addonId} className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">
                          {addon.name}
                          {addon.priceUnit === 'day' && days > 1 && (
                            <span className="ml-1">({days} days)</span>
                          )}
                        </span>
                        <span className="text-foreground">
                          ₹{addonPrice.toLocaleString('en-IN')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
              
              {selectedAddons.length > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Add-ons Total</span>
                  <span className="font-medium text-primary">
                    ₹{calculateAddonTotal().toLocaleString('en-IN')}
                  </span>
                </div>
              )}
            </div>
            
            <div className="border-t border-border pt-4">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-foreground">Total Amount</span>
                <span className="text-2xl font-bold text-primary">
                  ₹{calculateTotal().toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <Button
            onClick={() => onContinue(selectedAddons)}
            className="flex-1 h-12 bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
            size="lg"
          >
            Continue to Payment
            <span className="text-sm opacity-90">
              (₹{calculateTotal().toLocaleString('en-IN')})
            </span>
          </Button>
          
          <Button
            variant="outline"
            onClick={onSkip}
            className="sm:w-auto w-full h-12 border-border hover:bg-secondary/80"
            size="lg"
          >
            Skip & Continue
          </Button>
        </motion.div>

        {/* Help Text */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.5 }}
          className="mt-6 text-center"
        >
          <p className="text-sm text-muted-foreground">
            Add-ons can be modified up to 24 hours before your rental pickup time.
          </p>
        </motion.div>
      </div>
    </div>
  );
}