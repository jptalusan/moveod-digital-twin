import React, { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, Polygon, CircleMarker, useMap, LayerGroup } from "react-leaflet";
import { Bus, LocateFixed } from "lucide-react";
import { MapControl } from "./MapControl";
import { LegendComponent } from "./LegendComponent";
import { CSVDemandData, TripData, generateHexagonsFromTrips, HexagonData, generateHexagonsFromDepots } from "../utils/dataProcessing";
import { OnDemandData, OnDemandDepotWithHexagon } from "../utils/onDemandFiles";
import { ProcessedGTFSData, getRoutesForService, getRouteShapesForService, getStopsForService } from "../utils/gtfsFiles";
import L from "leaflet";

// Fix for default markers in React Leaflet - use CDN links
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface MapViewProps {
  isDarkMode: boolean;
  csvData?: CSVDemandData[];
  tripData?: TripData[];
  onDemandData?: OnDemandData | null;
  gtfsData?: ProcessedGTFSData | null;
}

// University of Tennessee at Chattanooga coordinates
const UTC_CENTER = [35.0456, -85.3097] as [number, number];

// Custom icons for buses

const createBusIcon = (active: boolean) =>
  L.divIcon({
    className: 'custom-marker',
    html: `<div style="background: ${active ? '#10b981' : '#6b7280'}; padding: 4px; border-radius: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.3); ${active ? 'animation: pulse 2s infinite;' : ''}"><svg width="16" height="16" fill="white" viewBox="0 0 24 24"><path d="M21 6.5c0-.828-.672-1.5-1.5-1.5h-15C3.672 5 3 5.672 3 6.5V17c0 .828.672 1.5 1.5 1.5H6c0 1.105.895 2 2 2s2-.895 2-2h4c0 1.105.895 2 2 2s2-.895 2-2h1.5c.828 0 1.5-.672 1.5-1.5V6.5zM8 17.5c-.276 0-.5-.224-.5-.5s.224-.5.5-.5.5.224.5.5-.224.5-.5.5zm8 0c-.276 0-.5-.224-.5-.5s.224-.5.5-.5.5.224.5.5-.224.5-.5.5zM19 15H5V7h14v8z"/></svg></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

const createDepotIcon = () =>
  L.divIcon({
    className: 'custom-marker',
    html: '<div style="background: #f97316; padding: 4px; border-radius: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"><svg width="16" height="16" fill="white" viewBox="0 0 24 24"><path d="M12 2L2 7v10c0 5.55 3.84 9.74 9 11 5.16-1.26 9-5.45 9-11V7l-10-5z"/></svg></div>',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

// Component to efficiently render trip data using Canvas
function TripLayer({ tripData }: { tripData: TripData[] }) {
  const map = useMap();
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!map || tripData.length === 0) return;

    // Remove existing layer
    if (layerRef.current) {
      map.removeLayer(layerRef.current);
    }

    // Create a single canvas renderer for all elements
    const canvasRenderer = L.canvas({ padding: 0.5 });
    const layerGroup = L.layerGroup();

    // Add all lines
    tripData.forEach((trip) => {
      const line = L.polyline(
        [[trip.origin_lat, trip.origin_lon], [trip.destination_lat, trip.destination_lon]],
        {
          color: '#64748b',
          weight: 2.5,
          opacity: 0.5,
          renderer: canvasRenderer,
          interactive: false
        }
      );
      layerGroup.addLayer(line);
    });

    // Add all origin markers
    tripData.forEach((trip) => {
      const originMarker = L.circleMarker(
        [trip.origin_lat, trip.origin_lon],
        {
          radius: 10,
          color: '#ffffff',
          weight: 2,
          fillColor: '#22c55e',
          fillOpacity: 0.9,
          renderer: canvasRenderer,
          interactive: false
        }
      );
      layerGroup.addLayer(originMarker);
    });

    // Add all destination markers
    tripData.forEach((trip) => {
      const destMarker = L.circleMarker(
        [trip.destination_lat, trip.destination_lon],
        {
          radius: 10,
          color: '#ffffff',
          weight: 2,
          fillColor: '#ef4444',
          fillOpacity: 0.9,
          renderer: canvasRenderer,
          interactive: false
        }
      );
      layerGroup.addLayer(destMarker);
    });

    layerGroup.addTo(map);
    layerRef.current = layerGroup;

    return () => {
      if (layerRef.current) {
        map.removeLayer(layerRef.current);
      }
    };
  }, [map, tripData]);

  return null;
}

// Helper component to handle map fly-to on geolocation
function LocateButton() {
  const map = useMap();
  const [locating, setLocating] = useState(false);

  const handleLocate = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        map.flyTo([latitude, longitude], 17, { animate: true });
        setLocating(false);
      },
      (err) => {
        alert("Unable to retrieve your location.");
        setLocating(false);
      }
    );
  };

  return (
    <div className="leaflet-top leaflet-right" style={{ marginTop: '10px', marginRight: '10px' }}>
      <div className="leaflet-control leaflet-bar">
        <button
          className="bg-white dark:bg-gray-800 border-0 rounded shadow hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors w-8 h-8 flex items-center justify-center"
          onClick={handleLocate}
          title="Go to my location"
          disabled={locating}
          aria-label="Locate me"
          style={{ cursor: locating ? 'wait' : 'pointer' }}
        >
          <LocateFixed className="h-4 w-4 text-blue-600" />
        </button>
      </div>
    </div>
  );
}

export function MapView({ isDarkMode, csvData = [], tripData = [], onDemandData, gtfsData }: MapViewProps) {
  const [tileLayer, setTileLayer] = useState("");
  const [hexagons, setHexagons] = useState<HexagonData[]>([]);
  const [showHexagons, setShowHexagons] = useState(true);
  const [tripMode, setTripMode] = useState<'origin' | 'destination'>('origin');
  const [isGeneratingHexagons, setIsGeneratingHexagons] = useState(false);
  const [showOnDemandLayers, setShowOnDemandLayers] = useState(true);
  const [depotHexagons, setDepotHexagons] = useState<OnDemandDepotWithHexagon[]>([]);
  const [showGTFSLayers, setShowGTFSLayers] = useState(true);
  const [showGTFSStops, setShowGTFSStops] = useState(true); // Default to true - service filtering improves performance

  useEffect(() => {
    if (isDarkMode) {
      // Dark theme - using CartoDB Dark Matter
      setTileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png");
    } else {
      // Light theme - using CartoDB Positron
      setTileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png");
    }
  }, [isDarkMode]);

  useEffect(() => {
    if (csvData.length > 0) {
      setIsGeneratingHexagons(true);
      try {
        const generatedHexagons = generateHexagonsFromTrips(csvData, tripMode, 0.5);
        setHexagons(generatedHexagons);
      } catch (error) {
        console.error('Error generating hexagons:', error);
      } finally {
        setIsGeneratingHexagons(false);
      }
    } else {
      setHexagons([]);
    }
  }, [csvData, tripMode]);

  useEffect(() => {
    if (onDemandData?.depots) {
      try {
        const generatedDepotHexagons = generateHexagonsFromDepots(onDemandData.depots);
        setDepotHexagons(generatedDepotHexagons);
      } catch (error) {
        console.error('Error generating depot hexagons:', error);
        setDepotHexagons([]);
      }
    } else {
      setDepotHexagons([]);
    }
  }, [onDemandData]);

  return (
    <div className="relative w-full h-full rounded-lg overflow-hidden">
      <MapContainer
        center={UTC_CENTER}
        zoom={12}
        style={{ height: "100%", width: "100%" }}
        className="z-0"
      >
        <TileLayer
          url={tileLayer}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
        
        {/* Layer 1: On-Demand Service Zones (Dynamic Hexagons) - Bottom Layer */}
        {depotHexagons.map((depot) => (
          depot.hexagon_coordinates.length > 0 && (
            <Polygon
              key={`service-zone-${depot.id}`}
              positions={depot.hexagon_coordinates}
              pathOptions={{
                color: "#f97316",
                fillColor: "#f97316",
                weight: 2,
                opacity: showOnDemandLayers ? 0.8 : 0,
                fillOpacity: showOnDemandLayers ? 0.15 : 0
              }}
            >
              <Popup>
                <div className="text-sm">
                  <strong>{depot.name} Service Zone</strong>
                  <br />
                  H3 Index: {depot.h3_index}
                  <br />
                  Service Radius: {depot.service_radius_miles} miles
                </div>
              </Popup>
            </Polygon>
          )
        ))}

        {/* Layer 2: Trip Demand Hexagons */}
        {hexagons.map((hexagon) => (
          <Polygon
            key={hexagon.h3Index}
            positions={hexagon.coordinates}
            pathOptions={{
              color: "#3b82f6",
              fillColor: "#3b82f6",
              weight: 1,
              opacity: showHexagons ? 0.8 : 0,
              fillOpacity: showHexagons ? Math.min(0.1 + ((tripMode === 'origin' ? hexagon.originCount : hexagon.destinationCount) / 1000) * 0.4, 0.6) : 0
            }}
          >
            <Popup>
              <div className="text-sm">
                <strong>Trip Hexagon</strong>
                <br />
                Departing Trips: {hexagon.originCount}
                <br />
                Arriving Trips: {hexagon.destinationCount}
                <br />
                <em>Colored by: {tripMode === 'origin' ? 'Departing' : 'Arriving'} trips</em>
              </div>
            </Popup>
          </Polygon>
        ))}

        {/* Layer 2.5: Individual Trip Lines and Markers - Optimized Canvas Rendering */}
        <TripLayer tripData={tripData} />

        {/* Layer 3: GTFS Transit Routes */}
        {gtfsData && (() => {
          const filteredRouteShapes = getRouteShapesForService(gtfsData, gtfsData.selectedServiceId || '');
          const activeRoutes = getRoutesForService(gtfsData, gtfsData.selectedServiceId || '');
          
          return Array.from(filteredRouteShapes.entries()).map(([routeId, coordinates]) => {
            const route = activeRoutes.find(r => r.route_id === routeId);
            const routeColor = route?.route_color ? `#${route.route_color}` : '#0066CC';
            
            return (
              <Polyline
                key={`route-${routeId}`}
                positions={coordinates}
                pathOptions={{
                  color: routeColor,
                  weight: 4,
                  opacity: showGTFSLayers ? 0.8 : 0
                }}
              >
                <Popup>
                  <div className="text-sm">
                    <strong>{route?.route_short_name || route?.route_long_name || routeId}</strong>
                    <br />
                    Route ID: {routeId}
                    {gtfsData.selectedServiceId && (
                      <>
                        <br />
                        Service ID: {gtfsData.selectedServiceId}
                      </>
                    )}
                    <br />
                    Type: {route?.route_type === 0 ? 'Tram/Light Rail' : 
                           route?.route_type === 1 ? 'Subway/Metro' :
                           route?.route_type === 2 ? 'Rail' :
                           route?.route_type === 3 ? 'Bus' : 'Transit'}
                  </div>
                </Popup>
              </Polyline>
            );
          });
        })()}

        {/* Layer 4: GTFS Bus Stops */}
        {gtfsData && getStopsForService(gtfsData, gtfsData.selectedServiceId || '').map((stop) => (
          <CircleMarker
            key={`stop-${stop.stop_id}`}
            center={[stop.stop_lat, stop.stop_lon]}
            radius={5}
            pathOptions={{
              color: '#ffffff',
              weight: 1.5,
              fillColor: '#3b82f6',
              fillOpacity: showGTFSStops ? 0.9 : 0,
              opacity: showGTFSStops ? 1 : 0
            }}
            eventHandlers={{
              mouseover: (e) => {
                if (showGTFSStops) {
                  e.target.setRadius(7);
                  e.target.setStyle({ weight: 2 });
                }
              },
              mouseout: (e) => {
                if (showGTFSStops) {
                  e.target.setRadius(5);
                  e.target.setStyle({ weight: 1.5 });
                }
              }
            }}
          >
            <Popup>
              <div className="text-sm">
                <strong>{stop.stop_name}</strong>
                <br />
                Stop ID: {stop.stop_id}
                <br />
                Coordinates: {stop.stop_lat.toFixed(6)}, {stop.stop_lon.toFixed(6)}
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {/* Layer 5: On-Demand Depot Markers - Top Layer */}
        {depotHexagons.map((depot) => (
          <Marker
            key={`depot-${depot.id}`}
            position={[depot.location.latitude, depot.location.longitude]}
            icon={createDepotIcon()}
            opacity={showOnDemandLayers ? 1 : 0}
          >
            <Popup>
              <div className="text-sm">
                <strong>{depot.name}</strong>
                <br />
                Service Radius: {depot.service_radius_miles} miles
                <br />
                Vehicle Count: {depot.vehicle_count}
                <br />
                Vehicle Capacities: {depot.vehicle_capacity.join(', ')}
                <br />
                Time Windows:
                <ul className="mt-1 ml-2">
                  {depot.vehicle_time_window.map((window, idx) => (
                    <li key={idx} className="text-xs">
                      Vehicle {idx + 1}: {window[0]} - {window[1]}
                    </li>
                  ))}
                </ul>
              </div>
            </Popup>
          </Marker>
        ))}







        {/* Locate Me Button */}
        <LocateButton />
      </MapContainer>

      {/* Controls and Legend - positioned in lower left */}
      <div className="absolute bottom-4 left-4 flex gap-2" style={{ zIndex: 2000 }}>
        {/* Consolidated Map Controls */}
        <MapControl
          showHexagons={showHexagons}
          onToggleHexagons={() => setShowHexagons(!showHexagons)}
          tripMode={tripMode}
          onTripModeChange={setTripMode}
          isLoading={isGeneratingHexagons}
          hexagonCount={hexagons.length}
          showDepots={showOnDemandLayers}
          onToggleDepots={() => setShowOnDemandLayers(!showOnDemandLayers)}
          depotCount={depotHexagons.length}
          showGTFS={showGTFSLayers}
          onToggleGTFS={() => setShowGTFSLayers(!showGTFSLayers)}
          gtfsRouteCount={gtfsData ? getRoutesForService(gtfsData, gtfsData.selectedServiceId || '').length : 0}
          showGTFSStops={showGTFSStops}
          onToggleGTFSStops={() => setShowGTFSStops(!showGTFSStops)}
          gtfsStopCount={gtfsData ? getStopsForService(gtfsData, gtfsData.selectedServiceId || '').length : 0}
        />
        
        {/* Legend Component */}
        <LegendComponent
          hexagonCount={hexagons.length}
          depotCount={depotHexagons.length}
          showHexagons={showHexagons}
          showDepots={showOnDemandLayers}
          gtfsRouteCount={gtfsData ? getRoutesForService(gtfsData, gtfsData.selectedServiceId || '').length : 0}
          showGTFS={showGTFSLayers}
          gtfsStopCount={gtfsData ? getStopsForService(gtfsData, gtfsData.selectedServiceId || '').length : 0}
          showGTFSStops={showGTFSStops}
        />
      </div>
    </div>
  );
}