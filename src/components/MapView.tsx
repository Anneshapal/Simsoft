import { useState } from 'react';
import { MapPin, Navigation, Layers, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Vehicle } from '../types/vehicle';

interface MapViewProps {
  vehicles: Vehicle[];
  onVehicleSelect: (vehicle: Vehicle) => void;
  selectedVehicle?: Vehicle | null;
}

export function MapView({ vehicles, onVehicleSelect, selectedVehicle }: MapViewProps) {
  const [mapStyle, setMapStyle] = useState<'standard' | 'satellite'>('standard');
  const [zoomLevel, setZoomLevel] = useState(12);

  // Mock locations for demonstration
  const locations = [
    { id: '1', name: 'Indira Gandhi Airport', lat: 28.5562, lng: 77.1000, vehicles: vehicles.slice(0, 2) },
    { id: '2', name: 'Connaught Place', lat: 28.6315, lng: 77.2167, vehicles: vehicles.slice(2, 4) },
    { id: '3', name: 'New Delhi Railway Station', lat: 28.6435, lng: 77.2197, vehicles: vehicles.slice(4, 6) },
    { id: '4', name: 'Gurgaon Cyber City', lat: 28.4595, lng: 77.0266, vehicles: [vehicles[0]] },
  ];

  const categoryColors = {
    compact: 'bg-blue-500',
    sedan: 'bg-green-500',
    suv: 'bg-orange-500',
    luxury: 'bg-purple-500',
    electric: 'bg-emerald-500'
  };

  return (
    <div className="relative w-full h-[600px] bg-slate-100 rounded-lg overflow-hidden border">
      {/* Map Background */}
      <div 
        className={`w-full h-full relative ${
          mapStyle === 'satellite' 
            ? 'bg-gradient-to-br from-green-900 via-green-700 to-blue-900' 
            : 'bg-gradient-to-br from-slate-200 via-slate-300 to-slate-400'
        }`}
      >
        {/* Grid Pattern */}
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: mapStyle === 'standard' 
              ? 'linear-gradient(rgba(0,0,0,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,.1) 1px, transparent 1px)'
              : 'none',
            backgroundSize: '50px 50px'
          }}
        />

        {/* Location Pins */}
        {locations.map((location, index) => (
          <div
            key={location.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
            style={{
              left: `${25 + (index * 15)}%`,
              top: `${30 + (index * 10)}%`
            }}
          >
            {/* Pin */}
            <div className="relative">
              <div className="w-8 h-8 bg-primary rounded-full shadow-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <MapPin className="w-4 h-4 text-white" />
              </div>
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2 w-2 h-2 bg-primary rounded-full"></div>
              
              {/* Vehicle Count Badge */}
              <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-1.5 py-0.5">
                {location.vehicles.length}
              </Badge>
            </div>

            {/* Location Card - Appears on Hover */}
            <Card className="absolute top-10 left-1/2 transform -translate-x-1/2 w-72 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10 shadow-xl">
              <CardContent className="p-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  {location.name}
                </h4>
                <div className="space-y-2">
                  {location.vehicles.slice(0, 3).map((vehicle) => (
                    <div
                      key={vehicle.id}
                      className="flex items-center justify-between p-2 bg-slate-50 rounded cursor-pointer hover:bg-slate-100 transition-colors"
                      onClick={() => onVehicleSelect(vehicle)}
                    >
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${categoryColors[vehicle.category]}`}></div>
                        <div>
                          <div className="font-medium text-sm">{vehicle.name}</div>
                          <div className="text-xs text-muted-foreground capitalize">{vehicle.category}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-sm">₹{vehicle.pricePerDay.toLocaleString('en-IN')}</div>
                        <div className="text-xs text-muted-foreground">per day</div>
                      </div>
                    </div>
                  ))}
                  {location.vehicles.length > 3 && (
                    <div className="text-center text-sm text-muted-foreground py-1">
                      +{location.vehicles.length - 3} more vehicles
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        ))}

        {/* Mock Roads */}
        <div className="absolute inset-0 pointer-events-none">
          <svg className="w-full h-full">
            {/* Main Roads */}
            <path
              d="M 100 300 Q 300 200 500 350 Q 700 400 900 300"
              stroke={mapStyle === 'standard' ? '#666' : '#444'}
              strokeWidth="4"
              fill="none"
              opacity="0.6"
            />
            <path
              d="M 50 150 Q 200 250 400 200 Q 600 150 800 250"
              stroke={mapStyle === 'standard' ? '#666' : '#444'}
              strokeWidth="3"
              fill="none"
              opacity="0.4"
            />
            <path
              d="M 200 100 L 200 500"
              stroke={mapStyle === 'standard' ? '#666' : '#444'}
              strokeWidth="3"
              fill="none"
              opacity="0.4"
            />
            <path
              d="M 600 80 L 600 520"
              stroke={mapStyle === 'standard' ? '#666' : '#444'}
              strokeWidth="3"
              fill="none"
              opacity="0.4"
            />
          </svg>
        </div>

        {/* Mock Water/Parks */}
        <div className="absolute top-10 right-16 w-24 h-16 bg-blue-400/60 rounded-lg"></div>
        <div className="absolute bottom-20 left-16 w-32 h-20 bg-green-400/60 rounded-lg"></div>
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setMapStyle(mapStyle === 'standard' ? 'satellite' : 'standard')}
          className="shadow-md"
        >
          <Layers className="w-4 h-4 mr-1" />
          {mapStyle === 'standard' ? 'Satellite' : 'Standard'}
        </Button>
        
        <div className="flex flex-col bg-white rounded-md shadow-md">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setZoomLevel(Math.min(18, zoomLevel + 1))}
            className="rounded-b-none border-b"
          >
            <ZoomIn className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setZoomLevel(Math.max(8, zoomLevel - 1))}
            className="rounded-t-none"
          >
            <ZoomOut className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Map Legend */}
      <Card className="absolute bottom-4 left-4 shadow-lg">
        <CardContent className="p-3">
          <div className="text-sm font-medium mb-2">Vehicle Categories</div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {Object.entries(categoryColors).map(([category, color]) => (
              <div key={category} className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${color}`}></div>
                <span className="capitalize">{category}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Current Location Button */}
      <Button
        variant="secondary"
        size="sm"
        className="absolute bottom-4 right-4 shadow-md"
      >
        <Navigation className="w-4 h-4 mr-1" />
        My Location
      </Button>

      {/* Zoom Level Indicator */}
      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded px-2 py-1 text-xs font-medium">
        Zoom: {zoomLevel}x
      </div>
    </div>
  );
}