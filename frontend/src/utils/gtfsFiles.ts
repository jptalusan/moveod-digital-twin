import JSZip from 'jszip';

// GTFS Data Interfaces
export interface GTFSRoute {
  route_id: string;
  route_short_name: string;
  route_long_name: string;
  route_type: number;
  route_color?: string;
  route_text_color?: string;
}

export interface GTFSStop {
  stop_id: string;
  stop_name: string;
  stop_lat: number;
  stop_lon: number;
}

export interface GTFSShape {
  shape_id: string;
  shape_pt_lat: number;
  shape_pt_lon: number;
  shape_pt_sequence: number;
}

export interface GTFSTrip {
  trip_id: string;
  route_id: string;
  service_id: string;
  shape_id?: string;
}

export interface GTFSCalendar {
  service_id: string;
  monday: number;
  tuesday: number;
  wednesday: number;
  thursday: number;
  friday: number;
  saturday: number;
  sunday: number;
  start_date: string;
  end_date: string;
}

export interface GTFSStopTime {
  trip_id: string;
  arrival_time: string;
  departure_time: string;
  stop_id: string;
  stop_sequence: number;
}

export interface ProcessedGTFSData {
  routes: GTFSRoute[];
  stops: GTFSStop[];
  shapes: Map<string, GTFSShape[]>;
  trips: GTFSTrip[];
  calendar: GTFSCalendar[];
  serviceIds: string[];
  routeShapes: Map<string, [number, number][]>; // route_id -> coordinates array
  stopTimes: GTFSStopTime[];
  selectedServiceId?: string;
}

// List of available GTFS zip files
export const gtfsFiles = [
  'carta.zip',
  // Add more GTFS files as needed
];

export const getGTFSFiles = (): Promise<string[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(gtfsFiles), 100);
  });
};

export const loadGTFSFromPath = async (fileName: string): Promise<ArrayBuffer> => {
  try {
    const response = await fetch(`/data/gtfs/${fileName}`);
    if (!response.ok) {
      throw new Error(`Failed to load GTFS file: ${response.statusText}`);
    }
    return await response.arrayBuffer();
  } catch (error) {
    console.error('Error loading GTFS file:', error);
    throw error;
  }
};

// Parse CSV data from GTFS files
const parseCSV = (csvText: string): any[] => {
  const lines = csvText.split('\n').filter(line => line.trim());
  if (lines.length === 0) return [];
  
  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
  const data = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
    const row: any = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    data.push(row);
  }
  
  return data;
};

// Process GTFS zip file and extract all relevant data
export const processGTFSData = async (arrayBuffer: ArrayBuffer): Promise<ProcessedGTFSData> => {
  const zip = new JSZip();
  const zipContents = await zip.loadAsync(arrayBuffer);
  
  const result: ProcessedGTFSData = {
    routes: [],
    stops: [],
    shapes: new Map(),
    trips: [],
    calendar: [],
    serviceIds: [],
    routeShapes: new Map(),
    stopTimes: []
  };

  try {
    // Parse routes.txt
    const routesFile = zipContents.file('routes.txt');
    if (routesFile) {
      const routesText = await routesFile.async('text');
      const routesData = parseCSV(routesText);
      result.routes = routesData.map((row: any) => ({
        route_id: row.route_id,
        route_short_name: row.route_short_name || '',
        route_long_name: row.route_long_name || '',
        route_type: parseInt(row.route_type) || 0,
        route_color: row.route_color || '#0000FF',
        route_text_color: row.route_text_color || '#FFFFFF'
      }));
    }

    // Parse stops.txt
    const stopsFile = zipContents.file('stops.txt');
    if (stopsFile) {
      const stopsText = await stopsFile.async('text');
      const stopsData = parseCSV(stopsText);
      result.stops = stopsData.map((row: any) => ({
        stop_id: row.stop_id,
        stop_name: row.stop_name || '',
        stop_lat: parseFloat(row.stop_lat) || 0,
        stop_lon: parseFloat(row.stop_lon) || 0
      }));
    }

    // Parse shapes.txt
    const shapesFile = zipContents.file('shapes.txt');
    if (shapesFile) {
      const shapesText = await shapesFile.async('text');
      const shapesData = parseCSV(shapesText);
      
      shapesData.forEach((row: any) => {
        const shapeId = row.shape_id;
        if (!result.shapes.has(shapeId)) {
          result.shapes.set(shapeId, []);
        }
        result.shapes.get(shapeId)!.push({
          shape_id: shapeId,
          shape_pt_lat: parseFloat(row.shape_pt_lat),
          shape_pt_lon: parseFloat(row.shape_pt_lon),
          shape_pt_sequence: parseInt(row.shape_pt_sequence)
        });
      });

      // Sort shapes by sequence
      result.shapes.forEach((shapes, shapeId) => {
        shapes.sort((a, b) => a.shape_pt_sequence - b.shape_pt_sequence);
      });
    }

    // Parse trips.txt
    const tripsFile = zipContents.file('trips.txt');
    if (tripsFile) {
      const tripsText = await tripsFile.async('text');
      const tripsData = parseCSV(tripsText);
      result.trips = tripsData.map((row: any) => ({
        trip_id: row.trip_id,
        route_id: row.route_id,
        service_id: row.service_id,
        shape_id: row.shape_id
      }));
    }

    // Parse calendar.txt
    const calendarFile = zipContents.file('calendar.txt');
    if (calendarFile) {
      const calendarText = await calendarFile.async('text');
      const calendarData = parseCSV(calendarText);
      result.calendar = calendarData.map((row: any) => ({
        service_id: row.service_id,
        monday: parseInt(row.monday) || 0,
        tuesday: parseInt(row.tuesday) || 0,
        wednesday: parseInt(row.wednesday) || 0,
        thursday: parseInt(row.thursday) || 0,
        friday: parseInt(row.friday) || 0,
        saturday: parseInt(row.saturday) || 0,
        sunday: parseInt(row.sunday) || 0,
        start_date: row.start_date,
        end_date: row.end_date
      }));

      // Extract unique service IDs
      result.serviceIds = [...new Set(result.calendar.map(cal => cal.service_id))];
    }

    // Parse stop_times.txt
    const stopTimesFile = zipContents.file('stop_times.txt');
    if (stopTimesFile) {
      const stopTimesText = await stopTimesFile.async('text');
      const stopTimesData = parseCSV(stopTimesText);
      result.stopTimes = stopTimesData.map((row: any) => ({
        trip_id: row.trip_id,
        arrival_time: row.arrival_time,
        departure_time: row.departure_time,
        stop_id: row.stop_id,
        stop_sequence: parseInt(row.stop_sequence) || 0
      }));
    }

    // Create route shapes by linking routes -> trips -> shapes
    result.routes.forEach(route => {
      const routeTrips = result.trips.filter(trip => trip.route_id === route.route_id);
      if (routeTrips.length > 0) {
        // Use the first trip's shape for the route
        const firstTrip = routeTrips[0];
        if (firstTrip.shape_id && result.shapes.has(firstTrip.shape_id)) {
          const shapePoints = result.shapes.get(firstTrip.shape_id)!;
          const coordinates: [number, number][] = shapePoints.map(point => [
            point.shape_pt_lat,
            point.shape_pt_lon
          ]);
          result.routeShapes.set(route.route_id, coordinates);
        }
      }
    });

  } catch (error) {
    console.error('Error processing GTFS data:', error);
    throw new Error(`Failed to process GTFS data: ${error}`);
  }

  return result;
};

export const getRoutesForService = (gtfsData: ProcessedGTFSData, serviceId: string): GTFSRoute[] => {
  if (!serviceId) {
    return gtfsData.routes;
  }
  
  // Get trips for the selected service
  const serviceTrips = gtfsData.trips.filter(trip => trip.service_id === serviceId);
  const serviceRouteIds = new Set(serviceTrips.map(trip => trip.route_id));
  
  // Return routes that have trips in this service
  return gtfsData.routes.filter(route => serviceRouteIds.has(route.route_id));
};

export const getRouteShapesForService = (gtfsData: ProcessedGTFSData, serviceId: string): Map<string, [number, number][]> => {
  if (!serviceId) {
    return gtfsData.routeShapes;
  }
  
  const activeRoutes = getRoutesForService(gtfsData, serviceId);
  const activeRouteIds = new Set(activeRoutes.map(route => route.route_id));
  
  const filteredShapes = new Map<string, [number, number][]>();
  for (const [routeId, coordinates] of gtfsData.routeShapes.entries()) {
    if (activeRouteIds.has(routeId)) {
      filteredShapes.set(routeId, coordinates);
    }
  }
  
  return filteredShapes;
};

export const getStopsForService = (gtfsData: ProcessedGTFSData, serviceId: string): GTFSStop[] => {
  if (!serviceId) {
    return gtfsData.stops;
  }
  
  // Get active routes for the service
  const activeRoutes = getRoutesForService(gtfsData, serviceId);
  const activeRouteIds = new Set(activeRoutes.map(route => route.route_id));
  
  // Get trips for active routes that belong to the service
  const activeTrips = gtfsData.trips.filter(trip => 
    trip.service_id === serviceId && activeRouteIds.has(trip.route_id)
  );
  const activeTripIds = new Set(activeTrips.map(trip => trip.trip_id));
  
  // Get stop IDs from stop_times for active trips
  const activeStopIds = new Set<string>();
  gtfsData.stopTimes.forEach(stopTime => {
    if (activeTripIds.has(stopTime.trip_id)) {
      activeStopIds.add(stopTime.stop_id);
    }
  });
  
  // Filter stops to only include those on active routes
  return gtfsData.stops.filter(stop => activeStopIds.has(stop.stop_id));
};