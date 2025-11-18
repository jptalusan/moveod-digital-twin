import { useState, useEffect } from "react";
import { SidebarPanel } from "./components/SidebarPanel";
import { MapView } from "./components/MapView";
import { StatisticsView } from "./components/StatisticsView";
import { PlaybackControls } from "./components/PlaybackControls";
import { NotificationDropdown, Notification } from "./components/NotificationDropdown";
import { Card } from "./components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./components/ui/tabs";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner";
import { Button } from "./components/ui/button";
import { Network, Moon, Sun } from "lucide-react";
import { CSVDemandData, TripData } from "./utils/dataProcessing";
import { OnDemandData } from "./utils/onDemandFiles";
import { ProcessedGTFSData } from "./utils/gtfsFiles";
import { runSimulationRequest, collectSimulationPayload, SimulationResponse } from "./api/simulationApi";

export default function App() {
  const [sidebarCollapsed, setSidebarCollapsed] =
    useState(false);
  const [simulationRunning, setSimulationRunning] =
    useState(false);
  const [simulationLoading, setSimulationLoading] =
    useState(false);
  const [simulationSuccess, setSimulationSuccess] =
    useState(false);
  const [simulationData, setSimulationData] =
    useState<any>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [csvData, setCsvData] = useState<CSVDemandData[]>([]);
  const [tripData, setTripData] = useState<TripData[]>([]);
  const [onDemandData, setOnDemandData] = useState<OnDemandData | null>(null);
  const [gtfsData, setGtfsData] = useState<ProcessedGTFSData | null>(null);
  
  // State for tracking selected files and configurations
  const [selectedDemandFile, setSelectedDemandFile] = useState<string>('');
  const [selectedGTFSFile, setSelectedGTFSFile] = useState<string>('');
  const [selectedOnDemandFile, setSelectedOnDemandFile] = useState<string>('');
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  
  // State for tracking modes
  const [demandMode, setDemandMode] = useState<'upload' | 'random'>('upload');
  const [transitMode, setTransitMode] = useState<'select' | 'greedy'>('select');
  const [onDemandMode, setOnDemandMode] = useState<'select' | 'random'>('select');
  const [eventsMode, setEventsMode] = useState<'random' | 'upload'>('random');

  // Notification system state
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Add a test notification to verify the dropdown works
  useEffect(() => {
    const testNotification: Notification = {
      id: 'test-1',
      title: 'Test Notification',
      message: 'Click the bell icon to see this notification dropdown!',
      type: 'info',
      timestamp: new Date(),
      isRead: false
    };
    setNotifications([testNotification]);
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    toast.success(
      `Switched to ${!isDarkMode ? "dark" : "light"} mode`,
    );
  };

  const handleRunSimulation = async () => {
    // Prevent multiple clicks only during loading
    if (simulationLoading) return;
    
    // Set loading state
    setSimulationLoading(true);
    
    // Show loading toast
    toast.loading("Running simulation...", {
      id: "sim-toast",
    });

    try {
      // Collect payload from control panel
      const payload = collectSimulationPayload(
        selectedDemandFile,
        selectedGTFSFile,
        selectedOnDemandFile,
        selectedServiceId,
        {
          demandMode,
          transitMode,
          onDemandMode,
          eventsMode
        }
      );
      
      // Call the simulation API
      const response: SimulationResponse = await runSimulationRequest(payload);
      
      if (response.success && response.data) {
        // Update state with successful simulation
        setSimulationLoading(false);
        setSimulationRunning(true);
        setSimulationSuccess(true);
        setSimulationData(response.data);
        
        toast.success("Simulation completed successfully! Statistics are now available.", {
          id: "sim-toast",
        });
      } else {
        throw new Error(response.error || "Simulation failed");
      }
    } catch (error) {
      setSimulationLoading(false);
      setSimulationRunning(false);
      setSimulationSuccess(false);
      setSimulationData(null);
      
      toast.error("Simulation failed. Please try again.", {
        id: "sim-toast",
      });
      console.error('Simulation error:', error);
    }
  };

  const handleToggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const handleCSVDataChange = (data: CSVDemandData[]) => {
    setCsvData(data);
  };

  const handleTripDataChange = (data: TripData[]) => {
    setTripData(data);
  };

  const handleOnDemandDataChange = (data: OnDemandData | null) => {
    setOnDemandData(data);
  };

  const handleGTFSDataChange = (data: ProcessedGTFSData | null) => {
    setGtfsData(data);
  };

  const handleDemandFileChange = (fileName: string) => {
    setSelectedDemandFile(fileName);
  };

  const handleGTFSFileChange = (fileName: string) => {
    setSelectedGTFSFile(fileName);
  };

  const handleOnDemandFileChange = (fileName: string) => {
    setSelectedOnDemandFile(fileName);
  };

  const handleServiceIdChange = (serviceId: string) => {
    setSelectedServiceId(serviceId);
  };

  const handleDemandModeChange = (mode: 'upload' | 'random') => {
    setDemandMode(mode);
  };

  const handleTransitModeChange = (mode: 'select' | 'greedy') => {
    setTransitMode(mode);
  };

  const handleOnDemandModeChange = (mode: 'select' | 'random') => {
    setOnDemandMode(mode);
  };

  const handleEventsModeChange = (mode: 'random' | 'upload') => {
    setEventsMode(mode);
  };

  // Notification handlers
  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => {
    const newNotification: Notification = {
      ...notification,
      id: `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      isRead: false,
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, isRead: true } : n)
    );
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-4 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary text-primary-foreground p-2 rounded-lg">
              <Network className="h-5 w-5" />
            </div>
            <h1 className="mb-0">
              Multimodal Transit Simulator
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <NotificationDropdown
              notifications={notifications}
              onDismiss={dismissNotification}
              onMarkAsRead={markAsRead}
              autoShowOnNew={true}
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {isDarkMode ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <div
          className={`${sidebarCollapsed ? "w-16" : "w-full md:w-1/3 lg:w-1/4 xl:w-1/6"} overflow-hidden shrink-0`}
        >
          <SidebarPanel
            onRunSimulation={handleRunSimulation}
            isCollapsed={sidebarCollapsed}
            onToggleCollapse={handleToggleSidebar}
            isSimulationDisabled={simulationLoading}
            simulationRunning={simulationRunning}
            onCSVDataChange={handleCSVDataChange}
            onTripDataChange={handleTripDataChange}
            onOnDemandDataChange={handleOnDemandDataChange}
            onGTFSDataChange={handleGTFSDataChange}
            onDemandFileChange={handleDemandFileChange}
            onGTFSFileChange={handleGTFSFileChange}
            onOnDemandFileChange={handleOnDemandFileChange}
            onServiceIdChange={handleServiceIdChange}
            onDemandModeChange={handleDemandModeChange}
            onTransitModeChange={handleTransitModeChange}
            onOnDemandModeChange={handleOnDemandModeChange}
            onEventsModeChange={handleEventsModeChange}
            demandMode={demandMode}
            transitMode={transitMode}
            onDemandMode={onDemandMode}
            eventsMode={eventsMode}
            simulationData={simulationData}
            onAddNotification={addNotification}
          />
        </div>

        {/* Map and Statistics Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Tabbed Content Area */}
          <div
            className={`${simulationRunning ? "flex-[5]" : "flex-1"} overflow-hidden`}
          >
            <Card className="h-full">
              <Tabs
                defaultValue="map"
                className="h-full flex flex-col"
              >
                <div className="border-b border-border">
                  <TabsList className="w-full grid grid-cols-2">
                    <TabsTrigger value="map">Map</TabsTrigger>
                    <TabsTrigger 
                      value="statistics" 
                      disabled={!simulationSuccess}
                      className={`${!simulationSuccess ? "opacity-50 cursor-not-allowed" : ""}`}
                      title={!simulationSuccess ? "Run a simulation first to view statistics" : ""}
                    >
                      Statistics
                    </TabsTrigger>
                  </TabsList>
                </div>
                <TabsContent
                  value="map"
                  className="flex-1 overflow-hidden m-0 p-4"
                >
                  <MapView isDarkMode={isDarkMode} csvData={csvData} tripData={tripData} onDemandData={onDemandData} gtfsData={gtfsData} />
                </TabsContent>
                <TabsContent
                  value="statistics"
                  className="flex-1 overflow-hidden m-0"
                >
                  <StatisticsView 
                    simulationData={simulationData} 
                    hasSimulationData={simulationSuccess}
                  />
                </TabsContent>
              </Tabs>
            </Card>
          </div>

          {/* Playback Controls */}
          {simulationRunning && (
            <div className="flex-[1] min-h-[80px] max-h-[120px]">
              <PlaybackControls isVisible={simulationRunning} />
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-card border-t border-border px-6 py-3 text-center text-sm text-muted-foreground shrink-0">
        Vanderbilt University 2025
      </footer>

      <Toaster />
    </div>
  );
}