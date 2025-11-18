import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

const vehicleData = [
  { hour: "6am", buses: 25, rideshare: 15 },
  { hour: "8am", buses: 45, rideshare: 32 },
  { hour: "10am", buses: 38, rideshare: 28 },
  { hour: "12pm", buses: 40, rideshare: 35 },
  { hour: "2pm", buses: 35, rideshare: 30 },
  { hour: "4pm", buses: 42, rideshare: 38 },
  { hour: "6pm", buses: 48, rideshare: 42 },
  { hour: "8pm", buses: 30, rideshare: 25 },
];

const costData = [
  { name: "Fuel", value: 45000, color: "#3b82f6" },
  { name: "Labor", value: 120000, color: "#10b981" },
  { name: "Maintenance", value: 35000, color: "#f59e0b" },
  { name: "Infrastructure", value: 80000, color: "#ef4444" },
];

const performanceData = [
  { metric: "Vehicle Miles Traveled", value: "12,450", unit: "miles" },
  { metric: "Passenger Miles Traveled", value: "89,320", unit: "miles" },
  { metric: "VMT/PMT Ratio", value: "0.139", unit: "ratio" },
  { metric: "Driver Man Hours", value: "384", unit: "hours" },
  { metric: "Total On Demand Vehicles", value: "23", unit: "vehicles" },
  { metric: "Total Buses", value: "25", unit: "buses" },
  { metric: "Total Demand Requests", value: "1,247", unit: "requests" },
  { metric: "Total Passengers Served", value: "1,089", unit: "passengers" },
  { metric: "Service Rate", value: "87.3%", unit: "" },
  { metric: "Average Occupancy", value: "7.2", unit: "passengers" },
  { metric: "Average Wait Time", value: "8.5", unit: "minutes" },
  { metric: "On-Time Performance", value: "92%", unit: "" },
  { metric: "Estimated Cost", value: "$280,000", unit: "" },
];

interface StatisticsViewProps {
  simulationData?: any;
  hasSimulationData?: boolean;
}

export function StatisticsView({ simulationData, hasSimulationData = false }: StatisticsViewProps) {
  // Show placeholder if no simulation data
  if (!hasSimulationData || !simulationData) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-6 space-y-4">
        <div className="text-center space-y-2">
          <h3 className="text-lg font-medium text-muted-foreground">No Simulation Data</h3>
          <p className="text-sm text-muted-foreground max-w-md">
            Run a simulation first to view detailed statistics and performance metrics. 
            The statistics will be generated based on your simulation results.
          </p>
        </div>
        <div className="bg-muted/20 border-2 border-dashed border-muted rounded-lg p-8 w-full max-w-md">
          <div className="text-center text-muted-foreground">
            <div className="text-4xl mb-2">📊</div>
            <div className="text-sm">Statistics will appear here after simulation</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-y-auto p-6 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Vehicle Miles Traveled</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">12,450</div>
            <p className="text-xs text-muted-foreground">miles</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Passenger Miles</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">89,320</div>
            <p className="text-xs text-muted-foreground">miles</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">VMT/PMT Ratio</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">0.139</div>
            <p className="text-xs text-muted-foreground">ratio</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Driver Man Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">384</div>
            <p className="text-xs text-muted-foreground">hours</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4 mt-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Total On Demand</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">23</div>
            <p className="text-xs text-muted-foreground">vehicles</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Total Buses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">25</div>
            <p className="text-xs text-muted-foreground">buses</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Total Demand</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">1,247</div>
            <p className="text-xs text-muted-foreground">requests</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Total Served</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">1,089</div>
            <p className="text-xs text-muted-foreground">passengers</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Total Serve Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">87.3%</div>
            <p className="text-xs text-muted-foreground">rate</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Vehicle Deployment by Hour</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={vehicleData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="buses" fill="#3b82f6" name="Buses" />
                <Bar dataKey="rideshare" fill="#10b981" name="Rideshare" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cost Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={costData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {costData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Performance Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Metric</TableHead>
                <TableHead className="text-right">Value</TableHead>
                <TableHead className="text-right">Unit</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {performanceData.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{item.metric}</TableCell>
                  <TableCell className="text-right">{item.value}</TableCell>
                  <TableCell className="text-right text-muted-foreground">{item.unit}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}