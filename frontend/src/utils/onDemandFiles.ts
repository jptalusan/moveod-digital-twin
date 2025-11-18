// Utility functions for managing on-demand JSON files

/**
 * Gets list of available on-demand JSON files from the data/on_demand directory
 * @returns Promise that resolves to array of file names
 */
export async function getOnDemandFiles(): Promise<string[]> {
  try {
    // In a real implementation, this would fetch from an API or file system
    // For now, we'll simulate with known files in the public/data/on_demand directory
    const response = await fetch('/data/on_demand/');
    
    if (!response.ok) {
      // If directory listing isn't available, return known files
      return ['demo.json'];
    }
    
    // Parse directory listing (this would depend on server configuration)
    // For now, return known files
    return ['demo.json'];
  } catch (error) {
    console.error('Error fetching on-demand files:', error);
    return ['demo.json']; // Fallback to known file
  }
}

/**
 * Loads JSON content from a file in the on_demand directory
 * @param fileName Name of the file to load
 * @returns Promise that resolves to JSON content
 */
export async function loadOnDemandJSON(fileName: string): Promise<any> {
  try {
    const response = await fetch(`/data/on_demand/${fileName}`);
    
    if (!response.ok) {
      throw new Error(`Failed to load ${fileName}: ${response.statusText}`);
    }
    
    const jsonData = await response.json();
    return jsonData;
  } catch (error) {
    console.error(`Error loading on-demand file ${fileName}:`, error);
    throw error;
  }
}

export interface OnDemandDepot {
  id: number;
  name: string;
  location: {
    latitude: number;
    longitude: number;
  };
  service_radius_miles: number;
  vehicle_count: number;
  vehicle_capacity: number[];
  vehicle_time_window: [string, string][];
}

export interface OnDemandDepotWithHexagon extends OnDemandDepot {
  h3_index: string;
  hexagon_coordinates: [number, number][];
}

export interface OnDemandData {
  depots: OnDemandDepot[];
}

export interface OnDemandDataWithHexagons {
  depots: OnDemandDepotWithHexagon[];
}