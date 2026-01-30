import { X, Star, Users, Cog, Fuel, CheckCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Vehicle } from '../types/vehicle';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface VehicleComparisonProps {
  vehicles: Vehicle[];
  onRemove: (vehicleId: string) => void;
  onClear: () => void;
  onBookVehicle: (vehicle: Vehicle) => void;
}

export function VehicleComparison({ vehicles, onRemove, onClear, onBookVehicle }: VehicleComparisonProps) {
  const categoryColors = {
    compact: 'bg-blue-100 text-blue-800',
    sedan: 'bg-green-100 text-green-800',
    suv: 'bg-orange-100 text-orange-800',
    luxury: 'bg-purple-100 text-purple-800',
    electric: 'bg-emerald-100 text-emerald-800'
  };

  if (vehicles.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="text-muted-foreground">
          <div className="text-xl mb-2">No vehicles to compare</div>
          <div>Select vehicles from the search results to compare them side by side.</div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Compare Vehicles ({vehicles.length})</h2>
        <Button variant="outline" onClick={onClear}>
          Clear All
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vehicles.map((vehicle) => (
          <Card key={vehicle.id} className="relative">
            <button
              onClick={() => onRemove(vehicle.id)}
              className="absolute top-4 right-4 z-10 p-1 bg-white/80 backdrop-blur-sm rounded-full hover:bg-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <CardContent className="p-0">
              <div className="relative">
                <ImageWithFallback
                  src={vehicle.image}
                  alt={vehicle.name}
                  className="w-full h-48 object-cover rounded-t-lg"
                />
                <div className="absolute top-4 left-4">
                  <Badge className={categoryColors[vehicle.category]}>
                    {vehicle.category.charAt(0).toUpperCase() + vehicle.category.slice(1)}
                  </Badge>
                </div>
              </div>

              <div className="p-4 space-y-4">
                {/* Basic Info */}
                <div>
                  <h3 className="font-semibold text-lg">{vehicle.name}</h3>
                  <div className="flex items-center justify-between mt-1">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-medium">{vehicle.rating}</span>
                      <span className="text-sm text-muted-foreground">({vehicle.reviews})</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">₹{vehicle.pricePerDay.toLocaleString('en-IN')}/day</div>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Specifications Comparison */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Passengers</span>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span className="text-sm font-medium">{vehicle.seats}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Transmission</span>
                    <div className="flex items-center gap-1">
                      <Cog className="w-4 h-4" />
                      <span className="text-sm font-medium capitalize">{vehicle.transmission}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Fuel Type</span>
                    <div className="flex items-center gap-1">
                      <Fuel className="w-4 h-4" />
                      <span className="text-sm font-medium capitalize">{vehicle.fuelType}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Air Conditioning</span>
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  </div>
                </div>

                <Separator />

                {/* Technical Specs */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-xs text-muted-foreground">Engine</span>
                    <span className="text-xs font-medium">{vehicle.specs.engine}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs text-muted-foreground">Power</span>
                    <span className="text-xs font-medium">{vehicle.specs.power}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs text-muted-foreground">Fuel Consumption</span>
                    <span className="text-xs font-medium">{vehicle.specs.fuelConsumption}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs text-muted-foreground">Luggage</span>
                    <span className="text-xs font-medium">{vehicle.specs.luggage}</span>
                  </div>
                </div>

                <Separator />

                {/* Key Features */}
                <div>
                  <div className="text-sm font-medium mb-2">Key Features</div>
                  <div className="space-y-1">
                    {vehicle.features.slice(0, 4).map((feature, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <CheckCircle className="w-3 h-3 text-green-500" />
                        <span className="text-xs text-muted-foreground">{feature}</span>
                      </div>
                    ))}
                    {vehicle.features.length > 4 && (
                      <div className="text-xs text-muted-foreground">
                        +{vehicle.features.length - 4} more features
                      </div>
                    )}
                  </div>
                </div>

                <Button
                  onClick={() => onBookVehicle(vehicle)}
                  className="w-full"
                  disabled={!vehicle.available}
                >
                  {vehicle.available ? 'Book This Vehicle' : 'Unavailable'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {vehicles.length < 3 && (
        <Card className="p-6 border-dashed">
          <div className="text-center text-muted-foreground">
            <div className="text-sm">Add up to {3 - vehicles.length} more vehicle{vehicles.length < 2 ? 's' : ''} to compare</div>
          </div>
        </Card>
      )}
    </div>
  );
}