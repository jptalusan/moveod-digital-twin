import React, { useState } from 'react';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Settings, HexagonIcon, Plus, Minus } from 'lucide-react';

interface MapControlProps {
  showHexagons: boolean;
  onToggleHexagons: () => void;
  tripMode: 'origin' | 'destination';
  onTripModeChange: (mode: 'origin' | 'destination') => void;
  isLoading?: boolean;
  hexagonCount?: number;
  showDepots?: boolean;
  onToggleDepots?: () => void;
  depotCount?: number;
  showGTFS?: boolean;
  onToggleGTFS?: () => void;
  gtfsRouteCount?: number;
  showGTFSStops?: boolean;
  onToggleGTFSStops?: () => void;
  gtfsStopCount?: number;
}

export function MapControl({ 
  showHexagons, 
  onToggleHexagons,
  tripMode,
  onTripModeChange,
  isLoading = false,
  hexagonCount = 0,
  showDepots = false,
  onToggleDepots,
  depotCount = 0,
  showGTFS = false,
  onToggleGTFS,
  gtfsRouteCount = 0,
  showGTFSStops = false,
  onToggleGTFSStops,
  gtfsStopCount = 0
}: MapControlProps) {
  const [isCollapsed, setIsCollapsed] = useState(true);

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-lg min-w-[200px] transition-all duration-200 ${isCollapsed ? 'p-2' : 'p-3 space-y-3'}`}>
      {/* Main Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="text-base font-semibold text-gray-800 dark:text-gray-200">
          Map Controls
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="h-6 w-6 p-0 hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          {isCollapsed ? (
            <Plus className="h-3 w-3" />
          ) : (
            <Minus className="h-3 w-3" />
          )}
        </Button>
      </div>
      
      {!isCollapsed && (
        <>
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            <span className="text-sm font-medium">User Requests</span>
          </div>
      
          
          <div className="space-y-3">
            {/* Toggle Hexagons */}
      <div className="flex items-center justify-between">
        <Label className="text-xs">Show Hexagons</Label>
        <Button
          variant="outline"
          size="sm"
          onClick={onToggleHexagons}
          className="h-7 px-2"
          disabled={isLoading}
        >
          <HexagonIcon className="h-3 w-3 mr-1" />
          {showHexagons ? 'Hide' : 'Show'}
        </Button>
      </div>

      {/* Trip Mode Control */}
      <div className="space-y-2">
        <Label className="text-xs">Display Mode</Label>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <input
              type="radio"
              id="origin-trips"
              name="tripMode"
              value="origin"
              checked={tripMode === 'origin'}
              onChange={() => onTripModeChange('origin')}
              disabled={isLoading}
              className="h-3 w-3"
            />
            <Label htmlFor="origin-trips" className="text-xs cursor-pointer">
              Departing Trips
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="radio"
              id="destination-trips"
              name="tripMode"
              value="destination"
              checked={tripMode === 'destination'}
              onChange={() => onTripModeChange('destination')}
              disabled={isLoading}
              className="h-3 w-3"
            />
            <Label htmlFor="destination-trips" className="text-xs cursor-pointer">
              Arriving Trips
            </Label>
          </div>
        </div>
      </div>

      {/* Hexagon Count - Always Visible */}
      <div className="text-xs text-muted-foreground border-t pt-2">
        {isLoading ? (
          <span>Generating hexagons...</span>
        ) : (
          <span>{hexagonCount} hexagon{hexagonCount !== 1 ? 's' : ''} {showHexagons ? 'displayed' : 'available'}</span>
        )}
      </div>

      {/* On-Demand Depot Controls */}
      {onToggleDepots && (
        <>
          <div className="flex items-center gap-2 border-t pt-3">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L2 7v10c0 5.55 3.84 9.74 9 11 5.16-1.26 9-5.45 9-11V7l-10-5z"/>
            </svg>
            <span className="text-sm font-medium">On-Demand</span>
          </div>
          
          {/* Toggle Depots */}
          <div className="flex items-center justify-between">
            <Label className="text-xs">Show Depots</Label>
            <Button
              variant="outline"
              size="sm"
              onClick={onToggleDepots}
              className="h-7 px-2"
              disabled={isLoading}
            >
              <svg className="h-3 w-3 mr-1" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L2 7v10c0 5.55 3.84 9.74 9 11 5.16-1.26 9-5.45 9-11V7l-10-5z"/>
              </svg>
              {showDepots ? 'Hide' : 'Show'}
            </Button>
          </div>

            {/* Depot Count - Always Visible */}
            <div className="text-xs text-muted-foreground border-t pt-2">
              {depotCount} depot{depotCount !== 1 ? 's' : ''} {showDepots ? 'displayed' : 'available'}
            </div>
          </>
        )}

        {/* GTFS Transit Controls */}
        {onToggleGTFS && (
          <>
            <div className="flex items-center gap-2 border-t pt-3">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M21 6.5c0-.828-.672-1.5-1.5-1.5h-15C3.672 5 3 5.672 3 6.5V17c0 .828.672 1.5 1.5 1.5H6c0 1.105.895 2 2 2s2-.895 2-2h4c0 1.105.895 2 2 2s2-.895 2-2h1.5c.828 0 1.5-.672 1.5-1.5V6.5z"/>
              </svg>
              <span className="text-sm font-medium">Fixed-Line Transit</span>
            </div>
            
            {/* Toggle GTFS Routes */}
            <div className="flex items-center justify-between">
              <Label className="text-xs">Show Routes</Label>
              <Button
                variant="outline"
                size="sm"
                onClick={onToggleGTFS}
                className="h-7 px-2"
                disabled={isLoading}
              >
                <svg className="h-3 w-3 mr-1" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21 6.5c0-.828-.672-1.5-1.5-1.5h-15C3.672 5 3 5.672 3 6.5V17c0 .828.672 1.5 1.5 1.5H6c0 1.105.895 2 2 2s2-.895 2-2h4c0 1.105.895 2 2 2s2-.895 2-2h1.5c.828 0 1.5-.672 1.5-1.5V6.5z"/>
                </svg>
                {showGTFS ? 'Hide' : 'Show'}
              </Button>
            </div>

            {/* Toggle GTFS Stops */}
            {onToggleGTFSStops && (
              <div className="flex items-center justify-between">
                <Label className="text-xs">Show Stops</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onToggleGTFSStops}
                  className="h-7 px-2"
                  disabled={isLoading}
                >
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-2" />
                  {showGTFSStops ? 'Hide' : 'Show'}
                </Button>
              </div>
            )}

            {/* GTFS Counts - Always Visible */}
            <div className="text-xs text-muted-foreground border-t pt-2 space-y-1">
              <div>{gtfsRouteCount} route{gtfsRouteCount !== 1 ? 's' : ''} {showGTFS ? 'displayed' : 'available'}</div>
              <div>{gtfsStopCount} stop{gtfsStopCount !== 1 ? 's' : ''} {showGTFSStops ? 'displayed' : 'available'}</div>
            </div>
          </>
        )}
          </div>
        </>
      )}
    </div>
  );
}
