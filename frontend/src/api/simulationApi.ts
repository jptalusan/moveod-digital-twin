// API utilities for simulation requests and payload management

export interface SimulationPayload {
  // File selections
  demandFile?: string;
  gtfsFile?: string;
  onDemandFile?: string;
  
  // Demand configuration
  demandMode: 'upload' | 'random';
  demandConfig?: {
    numDemand?: number;
    serviceZones?: number;
    timeWindow?: number;
  };
  
  // Transit configuration
  transitMode: 'select' | 'greedy';
  transitConfig?: {
    headways?: number;
    numBuses?: number;
    stopsCount?: number;
    capacity?: number;
    selectedServiceId?: string;
  };
  
  // On-demand configuration
  onDemandMode: 'select' | 'random';
  onDemandConfig?: {
    fleetSize?: number;
    vehicleCapacity?: number;
    maxResponseTime?: number;
  };
  
  // Events configuration
  eventsMode: 'random' | 'upload';
  eventsConfig?: {
    numEvents?: number;
    eventSeverity?: string;
    eventsFile?: string;
  };
  
  // General configuration
  simulationDate?: string;
  simulationSpeed?: number;
  outputName?: string;
  simulationLabel?: string;
  
  // Metadata
  timestamp: string;
  sessionId: string;
}

export interface SimulationResponse {
  success: boolean;
  data?: {
    simulationId: string;
    timestamp: string;
    results: {
      vehicleMilesTraveled: number;
      passengerMilesTraveled: number;
      vmtPmtRatio: number;
      driverManHours: number;
      totalOnDemandVehicles: number;
      totalBuses: number;
      totalDemandRequests: number;
      totalPassengersServed: number;
      serviceRate: number;
      averageOccupancy: number;
      averageWaitTime: number;
      onTimePerformance: number;
      estimatedCost: number;
    };
  };
  error?: string;
}

// Function to collect form data from the control panel
export function collectSimulationPayload(
  selectedDemandFile: string,
  selectedGTFSFile: string,
  selectedOnDemandFile: string,
  selectedServiceId: string,
  modes?: {
    demandMode?: 'upload' | 'random';
    transitMode?: 'select' | 'greedy';
    onDemandMode?: 'select' | 'random';
    eventsMode?: 'random' | 'upload';
  }
): SimulationPayload {
  
  // Helper function to safely get input value
  const getInputValue = (id: string, defaultValue: string = '') => {
    const element = document.getElementById(id) as HTMLInputElement;
    return element?.value || defaultValue;
  };
  
  // Helper function to safely get number input value
  const getNumberValue = (id: string, defaultValue?: number) => {
    const element = document.getElementById(id) as HTMLInputElement;
    const value = parseFloat(element?.value || '');
    return isNaN(value) ? defaultValue : value;
  };
  
  const payload: SimulationPayload = {
    // File selections
    demandFile: selectedDemandFile || undefined,
    gtfsFile: selectedGTFSFile || undefined,
    onDemandFile: selectedOnDemandFile || undefined,
    
    // Mode selections (with fallbacks)
    demandMode: modes?.demandMode || 'upload',
    transitMode: modes?.transitMode || 'select',
    onDemandMode: modes?.onDemandMode || 'select',
    eventsMode: modes?.eventsMode || 'random',
    
    // Configuration based on modes
    demandConfig: {
      numDemand: getNumberValue('num-demand'),
      serviceZones: getNumberValue('service-zones'),
      timeWindow: getNumberValue('time-window'),
    },
    
    transitConfig: {
      headways: getNumberValue('headways'),
      numBuses: getNumberValue('num-buses'),
      stopsCount: getNumberValue('stops-count'),
      capacity: getNumberValue('capacity'),
      selectedServiceId: selectedServiceId || undefined,
    },
    
    onDemandConfig: {
      fleetSize: getNumberValue('od-fleet-size'),
      vehicleCapacity: getNumberValue('od-capacity'),
      maxResponseTime: getNumberValue('od-response-time'),
    },
    
    eventsConfig: {
      numEvents: getNumberValue('num-events'),
      eventSeverity: getInputValue('event-severity'),
    },
    
    // General configuration
    simulationDate: getInputValue('sim-date', '2025-10-01'),
    simulationSpeed: getNumberValue('sim-speed', 1),
    outputName: getInputValue('output-name', 'sim_results_001'),
    simulationLabel: getInputValue('sim-label', 'Baseline Scenario'),
    
    // Metadata
    timestamp: new Date().toISOString(),
    sessionId: 'session_' + Date.now(),
  };
  
  return payload;
}

// Function to send POST request to simulation endpoint
export async function runSimulationRequest(payload: SimulationPayload): Promise<SimulationResponse> {
  const endpoint = 'http://localhost:9090/api/simulation/run';
  
  // Log the payload for debugging
  console.log('🚀 Sending simulation payload:', JSON.stringify(payload, null, 2));
  
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('✅ Simulation API response:', data);
    
    return {
      success: true,
      data: data,
    };
  } catch (error) {
    console.error('❌ Simulation API error:', error);
    
    // For development, fall back to stub data if the endpoint is not available
    if (error instanceof TypeError && error.message.includes('fetch')) {
      console.log('🔄 Falling back to stub data (endpoint not available)');
      return await runSimulationStub(payload);
    }
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

// Stubbed simulation function (fallback)
async function runSimulationStub(payload: SimulationPayload): Promise<SimulationResponse> {
  return new Promise((resolve) => {
    // Simulate API delay
    setTimeout(() => {
      // Generate mock results based on payload
      const mockResults = {
        vehicleMilesTraveled: Math.floor(Math.random() * 20000) + 10000,
        passengerMilesTraveled: Math.floor(Math.random() * 100000) + 50000,
        vmtPmtRatio: parseFloat((Math.random() * 0.2 + 0.1).toFixed(3)),
        driverManHours: Math.floor(Math.random() * 500) + 200,
        totalOnDemandVehicles: payload.onDemandConfig?.fleetSize || Math.floor(Math.random() * 30) + 20,
        totalBuses: payload.transitConfig?.numBuses || Math.floor(Math.random() * 40) + 20,
        totalDemandRequests: payload.demandConfig?.numDemand || Math.floor(Math.random() * 2000) + 1000,
        totalPassengersServed: Math.floor(Math.random() * 1500) + 800,
        serviceRate: parseFloat((Math.random() * 20 + 80).toFixed(1)),
        averageOccupancy: parseFloat((Math.random() * 5 + 5).toFixed(1)),
        averageWaitTime: parseFloat((Math.random() * 10 + 5).toFixed(1)),
        onTimePerformance: parseFloat((Math.random() * 15 + 85).toFixed(0)),
        estimatedCost: Math.floor(Math.random() * 200000) + 200000,
      };
      
      resolve({
        success: true,
        data: {
          simulationId: "sim_" + Date.now(),
          timestamp: new Date().toISOString(),
          results: mockResults,
        }
      });
    }, 2000); // 2 second delay
  });
}

// Types are already exported above with the interface declarations