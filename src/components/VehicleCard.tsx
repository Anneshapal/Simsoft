import { Heart, Star, Users, Cog, Fuel, CheckCircle, XCircle, ShoppingCart } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import { Vehicle } from '../types/vehicle';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface VehicleCardProps {
  vehicle: Vehicle;
  onSelect: (vehicle: Vehicle) => void;
  onCompare?: (vehicle: Vehicle) => void;
  onAddToCart?: (vehicle: Vehicle) => void;
  isComparing?: boolean;
  isInCart?: boolean;
  layout?: 'grid' | 'list';
  selectedRentalType?: string[]; // For highlighting specific rental type
}

export function VehicleCard({ vehicle, onSelect, onCompare, onAddToCart, isComparing, isInCart, layout = 'grid', selectedRentalType = [] }: VehicleCardProps) {
  const categoryColors = {
    compact: 'bg-secondary text-secondary-foreground',
    sedan: 'bg-white text-success border border-success/30 shadow-sm',
    suv: 'bg-white text-warning border border-warning/30 shadow-sm',
    luxury: 'bg-white text-accent border border-accent/30 shadow-sm',
    electric: 'bg-white text-info border border-info/30 shadow-sm'
  };

  if (layout === 'list') {
    return (
      <Card className="group hover:shadow-lg transition-shadow duration-200">
        <CardContent className="p-0">
          <div className="flex flex-col sm:flex-row">
            {/* Image Section */}
            <div className="relative sm:w-80 flex-shrink-0">
              <ImageWithFallback
                src={vehicle.image}
                alt={vehicle.name}
                className="w-full h-48 sm:h-full object-cover sm:rounded-l-lg rounded-t-lg sm:rounded-t-none"
              />
              <button className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur-sm rounded-full hover:bg-white transition-colors">
                <Heart className="w-4 h-4" />
              </button>
              <div className="absolute top-3 left-3">
                <Badge className={categoryColors[vehicle.category]}>
                  {vehicle.category.charAt(0).toUpperCase() + vehicle.category.slice(1)}
                </Badge>
              </div>
              {!vehicle.available && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <div className="bg-white rounded-lg px-4 py-2 flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-red-500" />
                    <span className="font-medium">Unavailable</span>
                  </div>
                </div>
              )}
            </div>
            
            {/* Content Section */}
            <div className="flex-1 p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-4">
                <div className="mb-3 sm:mb-0">
                  <h3 className="font-semibold text-xl mb-2">{vehicle.name}</h3>
                  <div className="flex items-center gap-1 mb-3">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">{vehicle.rating}</span>
                    <span className="text-sm text-muted-foreground">({vehicle.reviews} reviews)</span>
                  </div>
                  
                  {/* Features List */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {vehicle.features.slice(0, 4).map((feature, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                    {vehicle.features.length > 4 && (
                      <Badge variant="outline" className="text-xs">
                        +{vehicle.features.length - 4} more
                      </Badge>
                    )}
                  </div>
                </div>
                
                <div className="text-right ml-4">
                  {/* Rental Type Pricing Options */}
                  <div className="space-y-2">
                    <div className={`text-center p-2 rounded border transition-all ${
                      selectedRentalType.includes('self-drive') || selectedRentalType.length === 0
                        ? 'bg-primary/5 border-primary/20 ring-2 ring-primary/30'
                        : 'bg-muted/30 border-muted/50'
                    }`}>
                      <div className="text-xs text-muted-foreground mb-1">Self Drive</div>
                      <div className={`text-xl font-bold ${
                        selectedRentalType.includes('self-drive') || selectedRentalType.length === 0
                          ? 'text-primary'
                          : 'text-muted-foreground'
                      }`}>₹{vehicle.pricePerDay.toLocaleString('en-IN')}</div>
                    </div>
                    <div className={`text-center p-2 rounded border transition-all ${
                      selectedRentalType.includes('with-driver') || selectedRentalType.length === 0
                        ? 'bg-success/10 border-success/30 ring-2 ring-success/30'
                        : 'bg-muted/30 border-muted/50'
                    }`}>
                      <div className="text-xs text-muted-foreground mb-1">With Driver</div>
                      <div className={`text-xl font-bold ${
                        selectedRentalType.includes('with-driver') || selectedRentalType.length === 0
                          ? 'text-success'
                          : 'text-muted-foreground'
                      }`}>₹{vehicle.priceWithDriver.toLocaleString('en-IN')}</div>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground text-center mt-2">per day</div>
                  {vehicle.variants && vehicle.variants.length > 1 && (
                    <Badge variant="secondary" className="text-xs mt-1 bg-white text-muted-foreground border border-muted/30 shadow-sm">
                      {vehicle.variants.length} fuel options
                    </Badge>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>{vehicle.seats} passengers</span>
                </div>
                <div className="flex items-center gap-2">
                  <Cog className="w-4 h-4" />
                  <span>{vehicle.transmission === 'automatic' ? 'Automatic' : 'Manual'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Fuel className="w-4 h-4" />
                  <span className="capitalize">{vehicle.fuelType}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Air Conditioning</span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() => onSelect(vehicle)}
                  className="flex-1 sm:flex-initial sm:min-w-[120px]"
                  disabled={!vehicle.available}
                >
                  {vehicle.available ? 'View Details' : 'Unavailable'}
                </Button>
                {onAddToCart && (
                  <Button
                    variant={isInCart ? "default" : "outline"}
                    onClick={() => onAddToCart(vehicle)}
                    className="px-4 gap-2"
                    disabled={!vehicle.available}
                  >
                    <ShoppingCart className="w-4 h-4" />
                    {isInCart ? 'In Cart' : 'Add to Cart'}
                  </Button>
                )}
                {onCompare && (
                  <Button
                    variant={isComparing ? "default" : "outline"}
                    onClick={() => onCompare(vehicle)}
                    className="px-4"
                  >
                    {isComparing ? 'Added' : 'Compare'}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Grid layout (default)
  return (
    <motion.div
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="group hover:shadow-lg transition-all duration-300 overflow-hidden">
      <CardContent className="p-0">
        <div className="relative">
          <ImageWithFallback
            src={vehicle.image}
            alt={vehicle.name}
            className="w-full h-48 object-cover rounded-t-lg"
          />
          <button className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur-sm rounded-full hover:bg-white transition-colors">
            <Heart className="w-4 h-4" />
          </button>
          <div className="absolute top-3 left-3 flex flex-col gap-1">
            <Badge className={categoryColors[vehicle.category]}>
              {vehicle.category.charAt(0).toUpperCase() + vehicle.category.slice(1)}
            </Badge>
            {vehicle.optimalFor !== 'both' && (
              <Badge variant="secondary" className="text-xs bg-white text-primary border border-primary/30 shadow-sm">
                {vehicle.optimalFor === 'self-drive' ? '🚗 Self-Drive' : '🤵 With Driver'}
              </Badge>
            )}
          </div>
          {!vehicle.available && (
            <div className="absolute inset-0 bg-black/50 rounded-t-lg flex items-center justify-center">
              <div className="bg-white rounded-lg px-4 py-2 flex items-center gap-2">
                <XCircle className="w-5 h-5 text-red-500" />
                <span className="font-medium">Unavailable</span>
              </div>
            </div>
          )}
        </div>
        
        <div className="p-4">
          <div className="mb-3">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <h3 className="font-semibold text-lg">{vehicle.name}</h3>
                <div className="flex items-center gap-1 mt-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-medium">{vehicle.rating}</span>
                  <span className="text-sm text-muted-foreground">({vehicle.reviews})</span>
                </div>
                {vehicle.variants && vehicle.variants.length > 1 && (
                  <Badge variant="secondary" className="text-xs mt-1 bg-white text-muted-foreground border border-muted/30 shadow-sm">
                    {vehicle.variants.length} fuel options
                  </Badge>
                )}
              </div>
            </div>
            
            {/* Rental Type Pricing Options */}
            <div className="grid grid-cols-2 gap-2 mb-2">
              <div className={`text-center p-2 rounded border transition-all ${
                selectedRentalType.includes('self-drive') || selectedRentalType.length === 0
                  ? 'bg-primary/5 border-primary/20 ring-2 ring-primary/30'
                  : 'bg-muted/30 border-muted/50'
              }`}>
                <div className="text-xs text-muted-foreground mb-1">Self Drive</div>
                <div className={`text-base font-bold ${
                  selectedRentalType.includes('self-drive') || selectedRentalType.length === 0
                    ? 'text-primary'
                    : 'text-muted-foreground'
                }`}>₹{vehicle.pricePerDay.toLocaleString('en-IN')}</div>
              </div>
              <div className={`text-center p-2 rounded border transition-all ${
                selectedRentalType.includes('with-driver') || selectedRentalType.length === 0
                  ? 'bg-success/10 border-success/30 ring-2 ring-success/30'
                  : 'bg-muted/30 border-muted/50'
              }`}>
                <div className="text-xs text-muted-foreground mb-1">With Driver</div>
                <div className={`text-base font-bold ${
                  selectedRentalType.includes('with-driver') || selectedRentalType.length === 0
                    ? 'text-success'
                    : 'text-muted-foreground'
                }`}>₹{vehicle.priceWithDriver.toLocaleString('en-IN')}</div>
              </div>
            </div>
            <div className="text-xs text-muted-foreground text-center">per day</div>
            
            {/* Service Highlights for filtered rental types */}
            {selectedRentalType.length > 0 && vehicle.serviceHighlights && (
              <div className="mt-2">
                <div className="text-xs font-medium text-primary mb-1">
                  {selectedRentalType.includes('self-drive') ? 'Perfect for Self-Drive' : 'Ideal with Chauffeur'}
                </div>
                <div className="flex flex-wrap gap-1">
                  {vehicle.serviceHighlights.slice(0, 2).map((highlight, index) => (
                    <Badge key={index} variant="secondary" className="text-xs bg-white text-primary border border-primary/30 shadow-sm">
                      {highlight}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-4 gap-2 mb-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{vehicle.seats}</span>
            </div>
            <div className="flex items-center gap-1">
              <Cog className="w-4 h-4" />
              <span>{vehicle.transmission === 'automatic' ? 'Auto' : 'Manual'}</span>
            </div>
            <div className="flex items-center gap-1">
              <Fuel className="w-4 h-4" />
              <span className="capitalize">{vehicle.fuelType}</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>A/C</span>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={() => onSelect(vehicle)}
              className="flex-1 transition-all duration-200 hover:shadow-md active:scale-95"
              disabled={!vehicle.available}
            >
              {vehicle.available ? 'View Details' : 'Unavailable'}
            </Button>
            {onAddToCart && (
              <Button
                variant={isInCart ? "default" : "outline"}
                size="sm"
                onClick={() => onAddToCart(vehicle)}
                className="px-3 gap-1"
                disabled={!vehicle.available}
              >
                <ShoppingCart className="w-3 h-3" />
                {isInCart ? 'In Cart' : 'Cart'}
              </Button>
            )}
            {onCompare && (
              <Button
                variant={isComparing ? "default" : "outline"}
                size="sm"
                onClick={() => onCompare(vehicle)}
                className="px-3"
              >
                {isComparing ? 'Added' : 'Compare'}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
    </motion.div>
  );
}