import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { Play, ChevronLeft, ChevronRight, Save, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { saveSimulationResults, generateSimulationData, validateSimulationData } from "../utils/simulationProcessing";
import { getDemandFiles } from "../utils/demandFiles";
import { loadCSVFromPath, parseCSVData, CSVDemandData, parseTripData, TripData } from "../utils/dataProcessing";
import { getOnDemandFiles, loadOnDemandJSON, OnDemandData } from "../utils/onDemandFiles";
import { getGTFSFiles, loadGTFSFromPath, processGTFSData, ProcessedGTFSData, getRoutesForService } from "../utils/gtfsFiles";

import { Notification } from "./NotificationDropdown";

interface SidebarPanelProps {
  onRunSimulation: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isSimulationDisabled?: boolean;
  simulationRunning?: boolean;
  onCSVDataChange?: (data: CSVDemandData[]) => void;
  onTripDataChange?: (data: TripData[]) => void;
  onOnDemandDataChange?: (data: OnDemandData | null) => void;
  onGTFSDataChange?: (data: ProcessedGTFSData | null) => void;
  onDemandFileChange?: (fileName: string) => void;
  onGTFSFileChange?: (fileName: string) => void;
  onOnDemandFileChange?: (fileName: string) => void;
  onServiceIdChange?: (serviceId: string) => void;
  // Mode change handlers
  onDemandModeChange?: (mode: 'upload' | 'random') => void;
  onTransitModeChange?: (mode: 'select' | 'greedy') => void;
  onOnDemandModeChange?: (mode: 'select' | 'random') => void;
  onEventsModeChange?: (mode: 'random' | 'upload') => void;
  // Current mode values
  demandMode?: 'upload' | 'random';
  transitMode?: 'select' | 'greedy';
  onDemandMode?: 'select' | 'random';
  eventsMode?: 'random' | 'upload';
  // Simulation data for saving
  simulationData?: any;
  // Notification handler
  onAddNotification?: (notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => void;
}

export function SidebarPanel({ 
  onRunSimulation, isCollapsed, onToggleCollapse, isSimulationDisabled = false, simulationRunning = false, 
  onCSVDataChange, onTripDataChange, onOnDemandDataChange, onGTFSDataChange, onDemandFileChange, onGTFSFileChange, 
  onOnDemandFileChange, onServiceIdChange, onDemandModeChange, onTransitModeChange, 
  onOnDemandModeChange, onEventsModeChange, demandMode = "upload", transitMode = "select", 
  onDemandMode = "select", eventsMode = "random", simulationData, onAddNotification
}: SidebarPanelProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [onDemandFiles, setOnDemandFiles] = useState<string[]>([]);
  const [selectedOnDemandFile, setSelectedOnDemandFile] = useState<string>("");
  const [isLoadingOnDemand, setIsLoadingOnDemand] = useState(false);
  const [csvFiles, setCsvFiles] = useState<string[]>([]);
  const [selectedDemandFile, setSelectedDemandFile] = useState<string>("");
  const [isLoadingCSV, setIsLoadingCSV] = useState(false);
  const [gtfsFiles, setGtfsFiles] = useState<string[]>([]);
  const [selectedGTFSFile, setSelectedGTFSFile] = useState<string>("");
  const [isLoadingGTFS, setIsLoadingGTFS] = useState(false);
  const [gtfsData, setGtfsData] = useState<ProcessedGTFSData | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");

  // New states for temporary button processing
  const [seconds, setSeconds] = useState(0);
  const [integer, setInteger] = useState(0);

  useEffect(() => {
    if (demandMode === "upload") {
      getDemandFiles().then(files => setCsvFiles(files));
    }
  }, [demandMode]);

  useEffect(() => {
    if (onDemandMode === "select") {
      getOnDemandFiles().then(files => setOnDemandFiles(files));
    }
  }, [onDemandMode]);

  useEffect(() => {
    if (transitMode === "select") {
      getGTFSFiles().then(files => setGtfsFiles(files));
    }
  }, [transitMode]);

  useEffect(() => {
    if (selectedDemandFile && onCSVDataChange) {
      handleLoadCSV(selectedDemandFile);
    }
    if (onDemandFileChange) {
      onDemandFileChange(selectedDemandFile);
    }
  }, [selectedDemandFile]);

  useEffect(() => {
    if (selectedOnDemandFile && onOnDemandDataChange) {
      handleLoadOnDemandJSON(selectedOnDemandFile);
    }
    if (onOnDemandFileChange) {
      onOnDemandFileChange(selectedOnDemandFile);
    }
  }, [selectedOnDemandFile]);

  useEffect(() => {
    if (selectedGTFSFile) {
      handleLoadGTFS(selectedGTFSFile);
    }
    if (onGTFSFileChange) {
      onGTFSFileChange(selectedGTFSFile);
    }
  }, [selectedGTFSFile]);

  useEffect(() => {
    // Update GTFS data when service ID changes
    if (gtfsData && onGTFSDataChange) {
      const updatedData = { ...gtfsData, selectedServiceId: selectedServiceId };
      onGTFSDataChange(updatedData);
    }
    if (onServiceIdChange) {
      onServiceIdChange(selectedServiceId);
    }
  }, [selectedServiceId]);

  const handleLoadCSV = async (fileName: string) => {
    if (!fileName) return;
    
    setIsLoadingCSV(true);
    try {
      const csvContent = await loadCSVFromPath(fileName);
      
      // Check if this is a trip data file (moveod_carta format)
      if (fileName.includes('moveod_carta') || fileName.includes('moveod')) {
        const parsedTripData = parseTripData(csvContent);
        if (onTripDataChange) {
          onTripDataChange(parsedTripData);
        }
        if (onCSVDataChange) {
          onCSVDataChange([]); // Clear CSV data
        }
        toast.success(`Loaded ${parsedTripData.length} trip records from ${fileName}`);
      } else {
        // Standard demand data format
        const parsedData = parseCSVData(csvContent);
        if (onCSVDataChange) {
          onCSVDataChange(parsedData);
        }
        if (onTripDataChange) {
          onTripDataChange([]); // Clear trip data
        }
        toast.success(`Loaded ${parsedData.length} demand records from ${fileName}`);
      }
    } catch (error) {
      console.error('Error loading CSV:', error);
      toast.error(`Failed to load CSV file: ${fileName}`);
      if (onCSVDataChange) onCSVDataChange([]);
      if (onTripDataChange) onTripDataChange([]);
    } finally {
      setIsLoadingCSV(false);
    }
  };

  const handleLoadOnDemandJSON = async (fileName: string) => {
    if (!fileName || !onOnDemandDataChange) return;
    
    setIsLoadingOnDemand(true);
    try {
      const jsonData = await loadOnDemandJSON(fileName);
      onOnDemandDataChange(jsonData);
      toast.success(`Loaded on-demand configuration from ${fileName}`);
    } catch (error) {
      console.error('Error loading on-demand JSON:', error);
      toast.error(`Failed to load JSON file: ${fileName}`);
      onOnDemandDataChange(null);
    } finally {
      setIsLoadingOnDemand(false);
    }
  };

  const handleLoadGTFS = async (fileName: string) => {
    if (!fileName) return;
    
    setIsLoadingGTFS(true);
    try {
      const gtfsBuffer = await loadGTFSFromPath(fileName);
      const processedGTFS = await processGTFSData(gtfsBuffer);
      
      setGtfsData(processedGTFS);
      setSelectedServiceId(""); // Reset service selection
      
      if (onGTFSDataChange) {
        onGTFSDataChange({ ...processedGTFS, selectedServiceId: "" });
      }
      
      toast.success(`Loaded GTFS data from ${fileName} - Found ${processedGTFS.routes.length} routes and ${processedGTFS.serviceIds.length} service patterns`);
    } catch (error) {
      console.error('Error loading GTFS:', error);
      toast.error(`Failed to load GTFS file: ${fileName}`);
      setGtfsData(null);
      if (onGTFSDataChange) {
        onGTFSDataChange(null);
      }
    } finally {
      setIsLoadingGTFS(false);
    }
  };

  const generateFileName = (outputName: string, simulationLabel: string): string => {
    // Clean the strings for filename use
    const cleanOutputName = outputName.replace(/[^a-zA-Z0-9_-]/g, '_');
    const cleanLabel = simulationLabel.replace(/[^a-zA-Z0-9_-]/g, '_');
    
    // Generate timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
    
    // Combine into filename
    return `${cleanOutputName}_${cleanLabel}_${timestamp}.json`;
  };

  const prepareStatisticsData = (outputName: string, simulationLabel: string) => {
    // If we have real simulation data, use it
    if (simulationData && simulationData.results) {
      return {
        metadata: {
          outputName,
          simulationLabel,
          timestamp: new Date().toISOString(),
          simulationId: simulationData.simulationId || `sim_${Date.now()}`,
        },
        results: simulationData.results,
        // Include additional processed data for statistics
        statistics: {
          summary: {
            vehicleMilesTraveled: simulationData.results.vehicleMilesTraveled,
            passengerMilesTraveled: simulationData.results.passengerMilesTraveled,
            vmtPmtRatio: simulationData.results.vmtPmtRatio,
            serviceRate: simulationData.results.serviceRate,
            estimatedCost: simulationData.results.estimatedCost,
          },
          performance: {
            averageOccupancy: simulationData.results.averageOccupancy,
            averageWaitTime: simulationData.results.averageWaitTime,
            onTimePerformance: simulationData.results.onTimePerformance,
            driverManHours: simulationData.results.driverManHours,
          },
          fleet: {
            totalOnDemandVehicles: simulationData.results.totalOnDemandVehicles,
            totalBuses: simulationData.results.totalBuses,
          },
          demand: {
            totalDemandRequests: simulationData.results.totalDemandRequests,
            totalPassengersServed: simulationData.results.totalPassengersServed,
          }
        }
      };
    } else {
      // Fallback to generated data if no real simulation data
      return generateSimulationData(outputName, simulationLabel);
    }
  };

  const handleSaveResults = async () => {
    if (isSaving) return;

    setIsSaving(true);
    
    try {
      // Get values from form inputs
      const outputNameElement = document.getElementById('output-name') as HTMLInputElement;
      const simLabelElement = document.getElementById('sim-label') as HTMLInputElement;
      
      const outputName = outputNameElement?.value || 'sim_results_001';
      const simulationLabel = simLabelElement?.value || 'Baseline Scenario';

      // Generate filename
      const fileName = generateFileName(outputName, simulationLabel);

      // Prepare the statistics data
      const statisticsData = prepareStatisticsData(outputName, simulationLabel);

      // Convert to JSON string
      const jsonData = JSON.stringify(statisticsData, null, 2);

      // Create blob and download
      const blob = new Blob([jsonData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      // Create a temporary download link
      const downloadLink = document.createElement('a');
      downloadLink.href = url;
      downloadLink.download = fileName;
      
      // Append to body, click, and remove
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      
      // Clean up the blob URL
      URL.revokeObjectURL(url);

      toast.success(`Simulation results saved as ${fileName}`, {
        description: "File downloaded to your default downloads folder"
      });

    } catch (error) {
      toast.error("Failed to save simulation results", {
        description: error instanceof Error ? error.message : "An unexpected error occurred"
      });
      console.error('Save error:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleProcess = () => {
    if (seconds > 0) {
      toast(`Processing will take ${seconds} seconds`, { duration: seconds * 1000 });

      setTimeout(() => {
        toast(
          () => (
            <span>
              Processing done, <a href="#" onClick={() => alert(`Result: ${seconds * integer}`)}>click here for the result</a>.
              <button
                onClick={() => toast.dismiss()}
                className="ml-4 bg-red-500 text-white px-2 py-1 rounded"
              >
                Dismiss
              </button>
            </span>
          ),
          { duration: Infinity }
        );
      }, seconds * 1000);
    } else {
      toast.error("Please enter a valid processing time greater than 0 seconds.");
    }
  };

  if (isCollapsed) {
    return (
      <div className="h-full w-16 bg-card border-r border-border flex flex-col items-center py-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleCollapse}
          className="mb-4"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="h-full bg-card border-r border-border flex flex-col">
      <div className="p-2 border-b border-border flex items-center justify-between">
        <h3>Control Panel</h3>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleCollapse}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <Accordion type="multiple" defaultValue={[]} className="w-full">
          {/* MoveOD Section */}
          <AccordionItem value="moveod">
            <AccordionTrigger>MOVE-OD</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="moveod-state">State</Label>
                  <select 
                    id="moveod-state"
                    defaultValue="Tennessee"
                    className="mt-1 w-full rounded-md border border-input bg-input-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  >
                    <option value="Tennessee">Tennessee</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="moveod-county">County</Label>
                  <select 
                    id="moveod-county"
                    defaultValue="Hamilton"
                    className="mt-1 w-full rounded-md border border-input bg-input-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  >
                    <option value="Hamilton">Hamilton</option>
                    <option value="Davidson">Davidson</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="moveod-daterange">Enter date range</Label>
                  <Input 
                    id="moveod-daterange" 
                    type="text" 
                    defaultValue="2025/03/10 - 2025/03/10" 
                    placeholder="YYYY/MM/DD - YYYY/MM/DD"
                    className="mt-1" 
                  />
                </div>

                <div>
                  <Label htmlFor="moveod-lodes-year">Enter LODES data year (Latest year is 2022)</Label>
                  <Input 
                    id="moveod-lodes-year" 
                    type="number" 
                    defaultValue="2022"
                    placeholder="2022"
                    className="mt-1" 
                  />
                </div>

                <div>
                  <Label htmlFor="moveod-tiger-year">Enter TIGER shapefile year (Latest year is 2024)</Label>
                  <Input 
                    id="moveod-tiger-year" 
                    type="number" 
                    defaultValue="2024"
                    placeholder="2024"
                    className="mt-1" 
                  />
                </div>

                <div>
                  <Label htmlFor="moveod-inrix-path">INRIX data path (optional)</Label>
                  <Input 
                    id="moveod-inrix-path" 
                    type="text" 
                    placeholder=""
                    className="mt-1" 
                  />
                </div>

                <div>
                  <Label htmlFor="moveod-inrix-conversion">INRIX conversion path (optional)</Label>
                  <Input 
                    id="moveod-inrix-conversion" 
                    type="text" 
                    placeholder=""
                    className="mt-1" 
                  />
                </div>

                <div>
                  <Label htmlFor="moveod-output-path">Output file path</Label>
                  <Input 
                    id="moveod-output-path" 
                    type="text" 
                    defaultValue="./move_OD/Tennessee/Hamilton/2025-03-10_2025-03-10/calibrated_move_od"
                    className="mt-1" 
                  />
                </div>

                <div className="flex items-center space-x-2 pt-2">
                  <input 
                    type="checkbox" 
                    id="moveod-global-buildings"
                    defaultChecked={true}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <Label htmlFor="moveod-global-buildings" className="cursor-pointer">
                    Use Global Buildings Footprint data
                  </Label>
                </div>

                <div className="pt-2">
                  <Button 
                    variant="outline"
                    className="w-full"
                  >
                    BEGIN
                  </Button>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Demand Section */}
          <AccordionItem value="demand">
            <AccordionTrigger>User Requests</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                <RadioGroup value={demandMode} onValueChange={onDemandModeChange}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="upload" id="demand-upload" />
                    <Label htmlFor="demand-upload">Select CSV</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="random" id="demand-random" />
                    <Label htmlFor="demand-random">Random Generation</Label>
                  </div>
                </RadioGroup>

                {demandMode === "random" ? (
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="num-demand">Number of Demand</Label>
                      <Input id="num-demand" type="number" placeholder="1000" className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="service-zones">Service Zones</Label>
                      <Input id="service-zones" type="number" placeholder="10" className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="time-window">Time Window (hrs)</Label>
                      <Input id="time-window" type="number" placeholder="24" className="mt-1" />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Label htmlFor="demand-file">Select Demand CSV</Label>
                    <select 
                      id="demand-file"
                      value={selectedDemandFile} 
                      onChange={(e) => setSelectedDemandFile(e.target.value)}
                      disabled={isLoadingCSV}
                      className="mt-1 w-full rounded-md border border-input bg-input-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="">{isLoadingCSV ? 'Loading...' : 'Select a CSV file'}</option>
                      {csvFiles.map((file) => (
                        <option key={file} value={file}>
                          {file}
                        </option>
                      ))}
                    </select>
                    {isLoadingCSV && (
                      <div className="text-xs text-muted-foreground mt-1">
                        Loading CSV data...
                      </div>
                    )}
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Transit Section */}
          <AccordionItem value="transit">
            <AccordionTrigger>Fixed-Line Transit</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                <RadioGroup value={transitMode} onValueChange={onTransitModeChange}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="select" id="transit-select" />
                    <Label htmlFor="transit-select">Select GTFS</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="greedy" id="transit-greedy" />
                    <Label htmlFor="transit-greedy">Greedy Algorithm</Label>
                  </div>
                </RadioGroup>

                {transitMode === "greedy" ? (
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="headways">Headways (min)</Label>
                      <Input id="headways" type="number" placeholder="15" className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="num-buses">Number of Buses</Label>
                      <Input id="num-buses" type="number" placeholder="50" className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="stops-count">Stops Count</Label>
                      <Input id="stops-count" type="number" placeholder="100" className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="capacity">Bus Capacity</Label>
                      <Input id="capacity" type="number" placeholder="40" className="mt-1" />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Label htmlFor="gtfs-file">Select GTFS ZIP</Label>
                    <select 
                      id="gtfs-file"
                      value={selectedGTFSFile} 
                      onChange={(e) => setSelectedGTFSFile(e.target.value)}
                      disabled={isLoadingGTFS}
                      className="mt-1 w-full rounded-md border border-input bg-input-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="">{isLoadingGTFS ? 'Loading...' : 'Select a GTFS file'}</option>
                      {gtfsFiles.map((file) => (
                        <option key={file} value={file}>
                          {file}
                        </option>
                      ))}
                    </select>
                    {isLoadingGTFS && (
                      <div className="text-xs text-muted-foreground mt-1">
                        Loading GTFS data...
                      </div>
                    )}
                    
                    {/* Service ID Selection */}
                    {gtfsData && gtfsData.serviceIds.length > 0 && (
                      <>
                        <Label htmlFor="service-id" className="mt-3">Select Service Pattern</Label>
                        <select 
                          id="service-id"
                          value={selectedServiceId} 
                          onChange={(e) => setSelectedServiceId(e.target.value)}
                          className="mt-1 w-full rounded-md border border-input bg-input-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                        >
                          <option value="">Select a service pattern</option>
                          {gtfsData.serviceIds.map((serviceId) => {
                            const calendarInfo = gtfsData.calendar.find(cal => cal.service_id === serviceId);
                            const daysOfWeek = [];
                            if (calendarInfo) {
                              if (calendarInfo.monday) daysOfWeek.push('M');
                              if (calendarInfo.tuesday) daysOfWeek.push('T');
                              if (calendarInfo.wednesday) daysOfWeek.push('W');
                              if (calendarInfo.thursday) daysOfWeek.push('Th');
                              if (calendarInfo.friday) daysOfWeek.push('F');
                              if (calendarInfo.saturday) daysOfWeek.push('S');
                              if (calendarInfo.sunday) daysOfWeek.push('Su');
                            }
                            return (
                              <option key={serviceId} value={serviceId}>
                                {serviceId} {daysOfWeek.length > 0 ? `(${daysOfWeek.join(',')})` : ''}
                              </option>
                            );
                          })}
                        </select>
                        
                        {/* GTFS Data Summary */}
                        <div className="text-xs text-muted-foreground mt-2 p-2 bg-gray-50 dark:bg-gray-800 rounded">
                          <div>Total Routes: {gtfsData.routes.length}</div>
                          <div>Stops: {gtfsData.stops.length}</div>
                          <div>Service Patterns: {gtfsData.serviceIds.length}</div>
                          {selectedServiceId && (
                            <>
                              <div className="mt-1 font-medium">Active Service: {selectedServiceId}</div>
                              <div>Active Routes: {getRoutesForService(gtfsData, selectedServiceId).length}</div>
                            </>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* On-Demand Transit Section */}
          <AccordionItem value="on-demand">
            <AccordionTrigger>On-Demand Transit</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                <RadioGroup value={onDemandMode} onValueChange={onOnDemandModeChange}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="select" id="od-select" />
                    <Label htmlFor="od-select">Select JSON</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="random" id="od-random" />
                    <Label htmlFor="od-random">Random</Label>
                  </div>
                </RadioGroup>

                {onDemandMode === "random" ? (
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="od-fleet-size">Fleet Size</Label>
                      <Input id="od-fleet-size" type="number" placeholder="50" className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="od-capacity">Vehicle Capacity</Label>
                      <Input id="od-capacity" type="number" placeholder="4" className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="od-response-time">Max Response Time (min)</Label>
                      <Input id="od-response-time" type="number" placeholder="10" className="mt-1" />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Label htmlFor="on-demand-file">Select On-Demand JSON</Label>
                    <select 
                      id="on-demand-file"
                      value={selectedOnDemandFile} 
                      onChange={(e) => setSelectedOnDemandFile(e.target.value)}
                      disabled={isLoadingOnDemand}
                      className="mt-1 w-full rounded-md border border-input bg-input-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="">{isLoadingOnDemand ? 'Loading...' : 'Select a JSON file'}</option>
                      {onDemandFiles.map((file) => (
                        <option key={file} value={file}>
                          {file}
                        </option>
                      ))}
                    </select>
                    {isLoadingOnDemand && (
                      <div className="text-xs text-muted-foreground mt-1">
                        Loading JSON data...
                      </div>
                    )}
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Events Section */}
          <AccordionItem value="events">
            <AccordionTrigger>Events</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                <RadioGroup value={eventsMode} onValueChange={onEventsModeChange}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="random" id="events-random" />
                    <Label htmlFor="events-random">Random Generation</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="upload" id="events-upload" />
                    <Label htmlFor="events-upload">Upload Events</Label>
                  </div>
                </RadioGroup>

                {eventsMode === "random" ? (
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="num-events">Number of Events</Label>
                      <Input id="num-events" type="number" placeholder="20" className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="event-severity">Event Severity</Label>
                      <Input id="event-severity" type="text" placeholder="Medium" className="mt-1" />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Label htmlFor="events-file">Upload Events CSV</Label>
                    <Input id="events-file" type="file" accept=".csv" className="mt-1" />
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Configuration Section */}
          <AccordionItem value="config">
            <AccordionTrigger>Configuration</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="sim-date">Simulation Date</Label>
                  <Input id="sim-date" type="date" defaultValue="2025-10-01" className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="sim-speed">Simulation Speed (x)</Label>
                  <Input id="sim-speed" type="number" placeholder="1" step="0.5" className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="output-name">Output Name</Label>
                  <Input id="output-name" type="text" placeholder="sim_results_001" className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="sim-label">Simulation Label</Label>
                  <Input id="sim-label" type="text" placeholder="Baseline Scenario" className="mt-1" />
                </div>
                
                {/* Save Results Button */}
                <div>
                  <Button 
                    onClick={handleSaveResults} 
                    variant="outline" 
                    className="w-full" 
                    disabled={isSaving || !simulationRunning}
                    title={!simulationRunning ? "Run a simulation first to enable saving" : ""}
                  >
                    <Save className="mr-2 h-4 w-4" />
                    {isSaving ? "Saving..." : "Save Simulation Results"}
                  </Button>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      <div className="p-4 border-t border-border">
        {/* Temporary Button and Modal */}
        {/* <div className="mb-4">
          <Button
            onClick={() => {
              const secondsInput = prompt("Enter the number of seconds:");
              const integerInput = prompt("Enter an integer:");

              if (secondsInput !== null && integerInput !== null && secondsInput.trim() !== "" && integerInput.trim() !== "") {
                const parsedSeconds = parseInt(secondsInput.trim(), 10);
                const parsedInteger = parseInt(integerInput.trim(), 10);

                if (!isNaN(parsedSeconds) && !isNaN(parsedInteger) && parsedSeconds > 0) {
                  setSeconds(parsedSeconds);
                  setInteger(parsedInteger);
                  
                  // Show immediate toast popup (original behavior)
                  toast(`Processing will take ${parsedSeconds} seconds`, { 
                    duration: parsedSeconds * 1000 
                  });

                  // Add processing notification to dropdown
                  if (onAddNotification) {
                    onAddNotification({
                      title: "Processing Started",
                      message: `Processing task will take ${parsedSeconds} seconds to complete`,
                      type: "processing"
                    });

                    // Set timeout for completion notification
                    setTimeout(() => {
                      if (onAddNotification) {
                        onAddNotification({
                          title: "Processing Complete",
                          message: `Task completed successfully at ${new Date().toLocaleTimeString()}`,
                          type: "success",
                          action: {
                            label: "Click here for result",
                            onClick: () => {
                              alert(`Result: ${parsedSeconds} × ${parsedInteger} = ${parsedSeconds * parsedInteger}`);
                            }
                          }
                        });
                      }
                    }, parsedSeconds * 1000);
                  } else {
                    console.warn("onAddNotification is not available");
                  }
                } else {
                  toast.error("Invalid input. Please enter valid positive numbers.");
                }
              } else {
                toast.error("Input cancelled or empty values provided.");
              }
            }}
            className="w-full"
          >
            Temporary Button
          </Button>
        </div> */}

        <Button 
          onClick={onRunSimulation} 
          className="w-full" 
          disabled={isSimulationDisabled}
        >
          <Play className="mr-2 h-4 w-4" />
          {isSimulationDisabled ? "Running..." : "Run Simulation"}
        </Button>
      </div>
    </div>
  );
}