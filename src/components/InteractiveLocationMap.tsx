import { useState } from 'react';
import { motion } from 'motion/react';
import { MapPin, Navigation, Crosshair, Check } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Location {
  id: string;
  name: string;
  displayName: string;
  coordinates: { x: number; y: number }; // Relative position on the map image (0-100%)
  description: string;
  address: string;
}

interface InteractiveLocationMapProps {
  pickupLocation: string;
  dropoffLocation: string;
  onPickupChange: (locationId: string) => void;
  onDropoffChange: (locationId: string) => void;
  className?: string;
}

const locations: Location[] = [
  {
    id: 'airport',
    name: 'airport',
    displayName: 'Indira Gandhi Airport',
    coordinates: { x: 75, y: 30 },
    description: 'Terminal 3, Departure Level',
    address: 'Indira Gandhi International Airport, New Delhi'
  },
  {
    id: 'downtown',
    name: 'downtown',
    displayName: 'Connaught Place',
    coordinates: { x: 45, y: 50 },
    description: 'Central Business District',
    address: 'Connaught Place, Block A, Central Delhi'
  },
  {
    id: 'train-station',
    name: 'train-station',
    displayName: 'New Delhi Railway Station',
    coordinates: { x: 35, y: 45 },
    description: 'Main Entrance Gate',
    address: 'New Delhi Railway Station, Paharganj'
  },
  {
    id: 'hotel',
    name: 'hotel',
    displayName: 'Hotel Delivery',
    coordinates: { x: 60, y: 60 },
    description: 'Your Hotel Location',
    address: 'We deliver to your hotel'
  }
];

export function InteractiveLocationMap({ 
  pickupLocation, 
  dropoffLocation, 
  onPickupChange, 
  onDropoffChange,
  className = ""
}: InteractiveLocationMapProps) {
  const [mapMode, setMapMode] = useState<'pickup' | 'dropoff' | null>(null);
  const [hoveredLocation, setHoveredLocation] = useState<string | null>(null);

  const handleLocationClick = (locationId: string) => {
    if (mapMode === 'pickup') {
      onPickupChange(locationId);
      setMapMode('dropoff');
    } else if (mapMode === 'dropoff') {
      onDropoffChange(locationId);
      setMapMode(null);
    } else {
      // If no mode is selected, default to pickup
      onPickupChange(locationId);
      setMapMode('dropoff');
    }
  };

  const getMarkerColor = (locationId: string) => {
    if (pickupLocation === locationId && dropoffLocation === locationId) {
      return 'bg-gradient-to-r from-green-500 to-blue-500'; // Both pickup and dropoff
    } else if (pickupLocation === locationId) {
      return 'bg-green-500'; // Pickup location
    } else if (dropoffLocation === locationId) {
      return 'bg-blue-500'; // Dropoff location
    } else if (mapMode === 'pickup') {
      return 'bg-green-300 hover:bg-green-400'; // Available for pickup selection
    } else if (mapMode === 'dropoff') {
      return 'bg-blue-300 hover:bg-blue-400'; // Available for dropoff selection
    } else {
      return 'bg-gray-400 hover:bg-gray-500'; // Default state
    }
  };

  const getMarkerIcon = (locationId: string) => {
    if (pickupLocation === locationId && dropoffLocation === locationId) {
      return <div className="w-4 h-4 bg-white rounded-full flex items-center justify-center">
        <div className="w-2 h-2 bg-black rounded-full"></div>
      </div>;
    } else if (pickupLocation === locationId) {
      return <div className="text-white text-sm font-bold">P</div>;
    } else if (dropoffLocation === locationId) {
      return <div className="text-white text-sm font-bold">D</div>;
    } else {
      return <MapPin className="w-5 h-5 text-white" />;
    }
  };

  const selectedPickupLocation = locations.find(loc => loc.id === pickupLocation);
  const selectedDropoffLocation = locations.find(loc => loc.id === dropoffLocation);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Map Mode Selection */}
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium text-muted-foreground">
          Select locations by clicking on the map
        </div>
        <div className="flex gap-2">
          <Button
            variant={mapMode === 'pickup' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setMapMode(mapMode === 'pickup' ? null : 'pickup')}
            className="gap-2 h-8 text-xs"
          >
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            Pickup
          </Button>
          <Button
            variant={mapMode === 'dropoff' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setMapMode(mapMode === 'dropoff' ? null : 'dropoff')}
            className="gap-2 h-8 text-xs"
          >
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            Drop-off
          </Button>
        </div>
      </div>

      {/* Interactive Map */}
      <div className="relative rounded-lg overflow-hidden border-2 border-border bg-muted">
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1708614757732-b6e9db87c36d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkZWxoaSUyMGNpdHklMjBtYXAlMjB0b3AlMjB2aWV3fGVufDF8fHx8MTc1NzAxMjgyMHww&ixlib=rb-4.1.0&q=80&w=1080"
          alt="Delhi city map"
          className="w-full h-64 md:h-80 object-cover"
        />
        
        {/* Map Overlay */}
        <div className="absolute inset-0 bg-primary/5"></div>
        
        {/* Location Markers */}
        {locations.map((location) => (
          <motion.button
            key={location.id}
            className={`absolute transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 touch-target rounded-full flex items-center justify-center shadow-lg border-2 border-white transition-all duration-200 z-10 hover:scale-110 active:scale-95 ${getMarkerColor(location.id)}`}
            style={{
              left: `${location.coordinates.x}%`,
              top: `${location.coordinates.y}%`,
            }}
            onClick={() => handleLocationClick(location.id)}
            onMouseEnter={() => setHoveredLocation(location.id)}
            onMouseLeave={() => setHoveredLocation(null)}
            onTouchStart={() => setHoveredLocation(location.id)}
            onTouchEnd={() => setTimeout(() => setHoveredLocation(null), 2000)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            {getMarkerIcon(location.id)}
          </motion.button>
        ))}

        {/* Location Tooltips */}
        {hoveredLocation && locations.map((location) => (
          location.id === hoveredLocation && (
            <motion.div
              key={`tooltip-${location.id}`}
              className="absolute bg-white/95 backdrop-blur-sm border border-border rounded-lg p-3 shadow-lg min-w-48 z-20"
              style={{
                left: `${location.coordinates.x}%`,
                top: `${location.coordinates.y - 15}%`,
                transform: 'translateX(-50%) translateY(-100%)',
              }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
            >
              <div className="font-medium text-sm">{location.displayName}</div>
              <div className="text-xs text-muted-foreground">{location.description}</div>
              <div className="text-xs text-muted-foreground mt-1">{location.address}</div>
              
              {/* Selection status */}
              <div className="flex gap-1 mt-2">
                {pickupLocation === location.id && (
                  <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">
                    Pickup
                  </Badge>
                )}
                {dropoffLocation === location.id && (
                  <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800">
                    Drop-off
                  </Badge>
                )}
              </div>
            </motion.div>
          )
        ))}

        {/* Mode Indicator */}
        {mapMode && (
          <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm rounded-lg p-2 shadow-lg">
            <div className="flex items-center gap-2 text-sm">
              {mapMode === 'pickup' ? (
                <>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="font-medium">Select Pickup Location</span>
                  <Crosshair className="w-4 h-4 text-green-500" />
                </>
              ) : (
                <>
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="font-medium">Select Drop-off Location</span>
                  <Crosshair className="w-4 h-4 text-blue-500" />
                </>
              )}
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm rounded-lg p-3 shadow-lg">
          <div className="text-xs font-medium mb-2">Legend</div>
          <div className="space-y-1 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Pickup Location</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Drop-off Location</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-gradient-to-r from-green-500 to-blue-500 rounded-full"></div>
              <span>Same Location</span>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Locations Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Pickup Summary */}
        <div className={`p-3 rounded-lg border-2 transition-all ${
          pickupLocation 
            ? 'border-green-200 bg-green-50' 
            : 'border-dashed border-muted-foreground/30 bg-muted/20'
        }`}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
              {pickupLocation ? (
                <Check className="w-2 h-2 text-white" />
              ) : (
                <div className="w-1 h-1 bg-white rounded-full"></div>
              )}
            </div>
            <span className="font-medium text-sm">Pickup Location</span>
          </div>
          {selectedPickupLocation ? (
            <div>
              <div className="font-medium text-sm">{selectedPickupLocation.displayName}</div>
              <div className="text-xs text-muted-foreground">{selectedPickupLocation.description}</div>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">Click on a map marker to select</div>
          )}
        </div>

        {/* Dropoff Summary */}
        <div className={`p-3 rounded-lg border-2 transition-all ${
          dropoffLocation 
            ? 'border-blue-200 bg-blue-50' 
            : 'border-dashed border-muted-foreground/30 bg-muted/20'
        }`}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
              {dropoffLocation ? (
                <Check className="w-2 h-2 text-white" />
              ) : (
                <div className="w-1 h-1 bg-white rounded-full"></div>
              )}
            </div>
            <span className="font-medium text-sm">Drop-off Location</span>
          </div>
          {selectedDropoffLocation ? (
            <div>
              <div className="font-medium text-sm">{selectedDropoffLocation.displayName}</div>
              <div className="text-xs text-muted-foreground">{selectedDropoffLocation.description}</div>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">Click on a map marker to select</div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      {pickupLocation && dropoffLocation && (
        <motion.div
          className="flex justify-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg">
            <Check className="w-4 h-4" />
            <span>Locations selected successfully</span>
          </div>
        </motion.div>
      )}
    </div>
  );
}