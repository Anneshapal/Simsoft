import { useState } from 'react';
import { ChevronDown, Fuel, Zap, Info } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { VehicleVariant } from '../types/vehicle';

interface FuelVariantSelectorProps {
  variants: VehicleVariant[];
  selectedVariant: VehicleVariant;
  onVariantChange: (variant: VehicleVariant) => void;
  className?: string;
}

export function FuelVariantSelector({ 
  variants, 
  selectedVariant, 
  onVariantChange, 
  className = '' 
}: FuelVariantSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const getFuelIcon = (fuelType: string) => {
    switch (fuelType) {
      case 'electric':
        return <Zap className="w-4 h-4" />;
      default:
        return <Fuel className="w-4 h-4" />;
    }
  };

  const getFuelColor = (fuelType: string) => {
    switch (fuelType) {
      case 'petrol':
        return 'bg-red-50 border-red-200 text-red-700';
      case 'diesel':
        return 'bg-blue-50 border-blue-200 text-blue-700';
      case 'electric':
        return 'bg-green-50 border-green-200 text-green-700';
      case 'hybrid':
        return 'bg-purple-50 border-purple-200 text-purple-700';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-700';
    }
  };

  if (variants.length <= 1) {
    return null;
  }

  return (
    <Card className={className}>
      <CardContent className="p-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Fuel className="w-5 h-5 text-primary" />
              <span className="font-semibold">Choose Fuel Variant</span>
            </div>
            <Badge variant="secondary" className="text-xs">
              {variants.length} options
            </Badge>
          </div>

          {/* Selected Variant Display */}
          <Button
            variant="outline"
            onClick={() => setIsOpen(!isOpen)}
            className="w-full justify-between p-4 h-auto"
          >
            <div className="flex items-center gap-3">
              {getFuelIcon(selectedVariant.fuelType)}
              <div className="text-left">
                <div className="font-medium">{selectedVariant.name}</div>
                <div className="text-sm text-muted-foreground">
                  {selectedVariant.engine} • {selectedVariant.power} • {selectedVariant.fuelConsumption}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {selectedVariant.priceAdjustment > 0 && (
                <Badge variant="secondary" className="text-xs">
                  +₹{selectedVariant.priceAdjustment}/day
                </Badge>
              )}
              <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </div>
          </Button>

          {/* Variant Options */}
          {isOpen && (
            <div className="space-y-2 border-t pt-4">
              {variants.map((variant) => (
                <Card
                  key={variant.id}
                  className={`cursor-pointer transition-all duration-200 ${
                    variant.id === selectedVariant.id
                      ? 'border-primary bg-primary/5'
                      : 'hover:border-primary/50 hover:bg-muted/50'
                  }`}
                  onClick={() => {
                    onVariantChange(variant);
                    setIsOpen(false);
                  }}
                >
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {getFuelIcon(variant.fuelType)}
                        <div className="flex items-center gap-2">
                          <Badge 
                            className={`text-xs ${getFuelColor(variant.fuelType)}`}
                            variant="outline"
                          >
                            {variant.fuelType.toUpperCase()}
                          </Badge>
                        </div>
                        <div>
                          <div className="font-medium">{variant.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {variant.engine}
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="flex items-center gap-2">
                          <div>
                            <div className="text-sm font-medium">{variant.power}</div>
                            <div className="text-xs text-muted-foreground">{variant.fuelConsumption}</div>
                          </div>
                          {variant.priceAdjustment > 0 && (
                            <Badge variant="secondary" className="text-xs">
                              +₹{variant.priceAdjustment}
                            </Badge>
                          )}
                          {variant.priceAdjustment === 0 && (
                            <Badge variant="secondary" className="text-xs bg-green-50 text-green-700">
                              Included
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              <div className="flex items-start gap-2 p-2 bg-blue-50/50 rounded-lg border border-blue-200/50">
                <Info className="w-4 h-4 text-blue-600 mt-0.5" />
                <div className="text-xs text-blue-700">
                  <div className="font-medium">About Fuel Variants:</div>
                  <div>Petrol variants offer smooth performance, while diesel variants provide better fuel economy for long trips.</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}