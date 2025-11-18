import { latLngToCell, cellToBoundary, getResolution } from 'h3-js';
import { OnDemandDepot, OnDemandDepotWithHexagon } from './onDemandFiles';

export interface CSVDemandData {
  origin_geo_id: string;
  origin_centroidLon: number;
  origin_centroidLat: number;
  destination_geo_id: string;
  destination_centroidLon: number;
  destination_centroidLat: number;
  total_count: number;
}

export interface TripData {
  origin_lat: number;
  origin_lon: number;
  destination_lat: number;
  destination_lon: number;
  user_id: string;
}

export interface HexagonData {
  h3Index: string;
  coordinates: [number, number][];
  originCount: number;
  destinationCount: number;
  centroid: [number, number];
}

// Function to parse trip CSV data (moveod_carta format)
export const parseTripData = (csvContent: string): TripData[] => {
  const lines = csvContent.trim().split('\n');
  const headers = lines[0].split(',');
  
  // Find the column indices based on header names
  const originLonIndex = headers.indexOf('origin_lon');
  const originLatIndex = headers.indexOf('origin_lat');
  const destLonIndex = headers.indexOf('destination_lon');
  const destLatIndex = headers.indexOf('destination_lat');
  const userIdIndex = headers.indexOf('user_id');
  
  const data: TripData[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    
    if (values.length >= headers.length && 
        originLonIndex >= 0 && originLatIndex >= 0 &&
        destLonIndex >= 0 && destLatIndex >= 0 && userIdIndex >= 0) {
      
      const originLon = parseFloat(values[originLonIndex]);
      const originLat = parseFloat(values[originLatIndex]);
      const destLon = parseFloat(values[destLonIndex]);
      const destLat = parseFloat(values[destLatIndex]);
      const userId = values[userIdIndex];
      
      // Only add rows with valid coordinates
      if (!isNaN(originLon) && !isNaN(originLat) && !isNaN(destLon) && !isNaN(destLat)) {
        data.push({
          origin_lat: originLat,
          origin_lon: originLon,
          destination_lat: destLat,
          destination_lon: destLon,
          user_id: userId
        });
      }
    }
  }
  
  return data;
};

// Function to parse CSV text content
export const parseCSVData = (csvContent: string): CSVDemandData[] => {
  const lines = csvContent.trim().split('\n');
  const headers = lines[0].split(',');
  
  // Find the column indices based on header names
  const originGeoIdIndex = headers.indexOf('origin_geo_id');
  const originLonIndex = headers.indexOf('origin_centroidLon');
  const originLatIndex = headers.indexOf('origin_centroidLat');
  const destGeoIdIndex = headers.indexOf('destination_geo_id');
  const destLonIndex = headers.indexOf('destination_centroidLon');
  const destLatIndex = headers.indexOf('destination_centroidLat');
  const totalCountIndex = headers.indexOf('total_count');
  
  const data: CSVDemandData[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    
    if (values.length >= headers.length && 
        originGeoIdIndex >= 0 && originLonIndex >= 0 && originLatIndex >= 0 &&
        destGeoIdIndex >= 0 && destLonIndex >= 0 && destLatIndex >= 0 && totalCountIndex >= 0) {
      
      const originLon = parseFloat(values[originLonIndex]);
      const originLat = parseFloat(values[originLatIndex]);
      const destLon = parseFloat(values[destLonIndex]);
      const destLat = parseFloat(values[destLatIndex]);
      const totalCount = parseFloat(values[totalCountIndex]);
      
      // Only add rows with valid coordinates
      if (!isNaN(originLon) && !isNaN(originLat) && !isNaN(destLon) && !isNaN(destLat) && !isNaN(totalCount)) {
        data.push({
          origin_geo_id: values[originGeoIdIndex],
          origin_centroidLon: originLon,
          origin_centroidLat: originLat,
          destination_geo_id: values[destGeoIdIndex],
          destination_centroidLon: destLon,
          destination_centroidLat: destLat,
          total_count: totalCount
        });
      }
    }
  }
  
  return data;
};

// Function to convert radius in miles to H3 resolution
export const getH3ResolutionFromRadius = (radiusMiles: number): number => {
  // H3 resolutions and their approximate edge lengths
  // Resolution 7: ~1.22 km edge length (~0.76 miles)
  // Resolution 8: ~0.46 km edge length (~0.29 miles)
  // Resolution 9: ~0.17 km edge length (~0.11 miles)
  
  if (radiusMiles >= 1.0) return 6;
  if (radiusMiles >= 0.5) return 7;
  if (radiusMiles >= 0.25) return 8;
  return 9;
};

// Function to generate hexagons from coordinates (origin or destination)
export const generateHexagonsFromTrips = (
  csvData: CSVDemandData[], 
  mode: 'origin' | 'destination' = 'origin',
  radiusMiles: number = 0.5
): HexagonData[] => {
  const resolution = getH3ResolutionFromRadius(radiusMiles);
  const hexagonMap = new Map<string, { originCount: number; destinationCount: number; centroid: [number, number] }>();
  
  // First pass: collect all origin trips
  csvData.forEach(row => {
    if (row.origin_centroidLat && row.origin_centroidLon) {
      try {
        const h3Index = latLngToCell(row.origin_centroidLat, row.origin_centroidLon, resolution);
        
        if (hexagonMap.has(h3Index)) {
          const existing = hexagonMap.get(h3Index)!;
          existing.originCount += row.total_count;
        } else {
          hexagonMap.set(h3Index, {
            originCount: row.total_count,
            destinationCount: 0,
            centroid: [row.origin_centroidLat, row.origin_centroidLon]
          });
        }
      } catch (error) {
        console.warn('Invalid origin coordinates:', row.origin_centroidLat, row.origin_centroidLon);
      }
    }
  });
  
  // Second pass: collect all destination trips
  csvData.forEach(row => {
    if (row.destination_centroidLat && row.destination_centroidLon) {
      try {
        const h3Index = latLngToCell(row.destination_centroidLat, row.destination_centroidLon, resolution);
        
        if (hexagonMap.has(h3Index)) {
          const existing = hexagonMap.get(h3Index)!;
          existing.destinationCount += row.total_count;
        } else {
          hexagonMap.set(h3Index, {
            originCount: 0,
            destinationCount: row.total_count,
            centroid: [row.destination_centroidLat, row.destination_centroidLon]
          });
        }
      } catch (error) {
        console.warn('Invalid destination coordinates:', row.destination_centroidLat, row.destination_centroidLon);
      }
    }
  });
  
  // Generate hexagon boundaries
  const hexagons: HexagonData[] = [];
  
  hexagonMap.forEach((data, h3Index) => {
    try {
      const boundary = cellToBoundary(h3Index);
      const coordinates: [number, number][] = boundary.map(coord => [coord[0], coord[1]]);
      
      hexagons.push({
        h3Index,
        coordinates,
        originCount: data.originCount,
        destinationCount: data.destinationCount,
        centroid: data.centroid
      });
    } catch (error) {
      console.warn('Error generating boundary for H3 index:', h3Index);
    }
  });
  
  return hexagons;
};

// Function to load CSV data from file path
export const loadCSVFromPath = async (filePath: string): Promise<string> => {
  try {
    // Fetch from the public directory (served by Vite)
    const response = await fetch(`/data/demand/${filePath}`);
    if (!response.ok) {
      throw new Error(`Failed to load CSV: ${response.statusText}`);
    }
    return await response.text();
  } catch (error) {
    console.error('Error loading CSV:', error);
    throw error;
  }
};

// Function to get unique origin coordinates for visualization
export const getUniqueOrigins = (csvData: CSVDemandData[]): Array<{lat: number, lon: number, count: number}> => {
  const originMap = new Map<string, number>();
  
  csvData.forEach(row => {
    const key = `${row.origin_centroidLat},${row.origin_centroidLon}`;
    const existing = originMap.get(key) || 0;
    originMap.set(key, existing + row.total_count);
  });
  
  return Array.from(originMap.entries()).map(([coords, count]) => {
    const [lat, lon] = coords.split(',').map(Number);
    return { lat, lon, count };
  });
};

// Function to generate hexagons from on-demand depot locations
export const generateHexagonsFromDepots = (depots: OnDemandDepot[]): OnDemandDepotWithHexagon[] => {
  return depots.map(depot => {
    const resolution = getH3ResolutionFromRadius(depot.service_radius_miles);
    
    try {
      // Generate H3 index for the depot location
      const h3Index = latLngToCell(
        depot.location.latitude, 
        depot.location.longitude, 
        resolution
      );
      
      // Get hexagon boundary coordinates
      const boundary = cellToBoundary(h3Index);
      const coordinates: [number, number][] = boundary.map(coord => [coord[0], coord[1]]);
      
      return {
        ...depot,
        h3_index: h3Index,
        hexagon_coordinates: coordinates
      };
    } catch (error) {
      console.warn('Invalid depot coordinates:', depot.location.latitude, depot.location.longitude);
      // Return depot with empty hexagon as fallback
      return {
        ...depot,
        h3_index: '',
        hexagon_coordinates: []
      };
    }
  });
};