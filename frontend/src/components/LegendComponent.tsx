import React, { useState } from 'react';
import { Button } from './ui/button';
import { Map, Plus, Minus } from 'lucide-react';

interface LegendComponentProps {
  hexagonCount?: number;
  depotCount?: number;
  showHexagons?: boolean;
  showDepots?: boolean;
  gtfsRouteCount?: number;
  showGTFS?: boolean;
  gtfsStopCount?: number;
  showGTFSStops?: boolean;
}

export function LegendComponent({ 
  hexagonCount = 0,
  depotCount = 0,
  showHexagons = false,
  showDepots = false,
  gtfsRouteCount = 0,
  showGTFS = false,
  gtfsStopCount = 0,
  showGTFSStops = false
}: LegendComponentProps) {
  const [isCollapsed, setIsCollapsed] = useState(true);



  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-lg min-w-[150px] max-w-[200px] border-2 border-gray-300 transition-all duration-200 ${isCollapsed ? 'p-2' : 'p-3 space-y-3'}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Map className="h-4 w-4" />
          <span className="text-sm font-medium">Legend</span>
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
        <div className="space-y-2 text-xs">
          {/* Always show basic legend items */}
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full border-2 border-white shadow-sm" />
            <span className="text-gray-700 dark:text-gray-300">Bus Stop</span>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded flex items-center justify-center">
              <svg width="10" height="10" fill="white" viewBox="0 0 24 24">
                <path d="M21 6.5c0-.828-.672-1.5-1.5-1.5h-15C3.672 5 3 5.672 3 6.5V17c0 .828.672 1.5 1.5 1.5H6c0 1.105.895 2 2 2s2-.895 2-2h4c0 1.105.895 2 2 2s2-.895 2-2h1.5c.828 0 1.5-.672 1.5-1.5V6.5z"/>
              </svg>
            </div>
            <span className="text-gray-700 dark:text-gray-300">Active Bus</span>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="w-6 h-0.5 bg-blue-500" style={{ borderTop: '2px dashed #3b82f6', backgroundColor: 'transparent' }} />
            <span className="text-gray-700 dark:text-gray-300">Bus Route</span>
          </div>

          {/* Conditional items */}
          {hexagonCount > 0 && showHexagons && (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-blue-500 bg-blue-500 bg-opacity-30" style={{ clipPath: 'polygon(50% 0%, 93.3% 25%, 93.3% 75%, 50% 100%, 6.7% 75%, 6.7% 25%)' }} />
              <span className="text-gray-700 dark:text-gray-300">Trip Demand</span>
            </div>
          )}
          
          {depotCount > 0 && showDepots && (
            <>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-orange-500 rounded flex items-center justify-center p-1 shadow-sm">
                  <svg width="16" height="16" fill="orange" viewBox="0 0 24 24">
                    <path d="M12 2L2 7v10c0 5.55 3.84 9.74 9 11 5.16-1.26 9-5.45 9-11V7l-10-5z"/>
                  </svg>
                </div>
                <span className="text-gray-700 dark:text-gray-300">Depot</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-orange-500 bg-orange-500 bg-opacity-15" style={{ clipPath: 'polygon(50% 0%, 93.3% 25%, 93.3% 75%, 50% 100%, 6.7% 75%, 6.7% 25%)' }} />
                <span className="text-gray-700 dark:text-gray-300">Service Zone</span>
              </div>
            </>
          )}

          {/* GTFS Transit Routes */}
          {gtfsRouteCount > 0 && showGTFS && (
            <div className="flex items-center gap-2">
              <div className="w-6 h-1 bg-blue-600 rounded" />
              <span className="text-gray-700 dark:text-gray-300">GTFS Routes</span>
            </div>
          )}
          
          {/* GTFS Transit Stops */}
          {gtfsStopCount > 0 && showGTFSStops && (
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full border-2 border-white shadow-sm" />
              <span className="text-gray-700 dark:text-gray-300">GTFS Stops</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}