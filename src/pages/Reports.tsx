import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Download, TrendingUp, TrendingDown, Calendar, FileText, Users, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function Reports() {
  const [timeRange, setTimeRange] = useState("30");
  const [selectedCaregiver, setSelectedCaregiver] = useState("all");

  // Mock data for charts
  const visitCompletionData = [
    { month: "Jan", completed: 245, missed: 12, cancelled: 8 },
    { month: "Feb", completed: 268, missed: 8, cancelled: 5 },
    { month: "Mar", completed: 289, missed: 10, cancelled: 6 },
    { month: "Apr", completed: 301, missed: 7, cancelled: 4 },
    { month: "May", completed: 325, missed: 9, cancelled: 7 },
    { month: "Jun", completed: 342, missed: 6, cancelled: 3 },
  ];

  const patientSatisfactionData = [
    { month: "Jan", satisfaction: 92 },
    { month: "Feb", satisfaction: 94 },
    { month: "Mar", satisfaction: 93 },
    { month: "Apr", satisfaction: 95 },
    { month: "May", satisfaction: 96 },
    { month: "Jun", satisfaction: 97 },
  ];

  const documentationQualityData = [
    { month: "Jan", onTime: 94, late: 4, missing: 2 },
    { month: "Feb", onTime: 96, late: 3, missing: 1 },
    { month: "Mar", onTime: 95, late: 4, missing: 1 },
    { month: "Apr", onTime: 97, late: 2, missing: 1 },
    { month: "May", onTime: 98, late: 1, missing: 1 },
    { month: "Jun", onTime: 98, late: 2, missing: 0 },
  ];

  const caregiverPerformanceData = [
    { name: "Mario Silver", rating: 4.8, visits: 248, satisfaction: 96 },
    { name: "Sarah Chen", rating: 4.9, visits: 412, satisfaction: 98 },
    { name: "James Wilson", rating: 4.6, visits: 189, satisfaction: 94 },
    { name: "Emily Rodriguez", rating: 5.0, visits: 276, satisfaction: 100 },
    { name: "David Martinez", rating: 4.4, visits: 98, satisfaction: 92 },
    { name: "Lisa Thompson", rating: 4.7, visits: 324, satisfaction: 95 },
  ];

  const visitTypeDistribution = [
    { name: "Personal Care", value: 45, color: "#3b82f6" },
    { name: "Skilled Nursing", value: 25, color: "#8b5cf6" },
    { name: "Therapy", value: 15, color: "#10b981" },
    { name: "Companion", value: 10, color: "#f59e0b" },
    { name: "Assessment", value: 5, color: "#ef4444" },
  ];

  const onTimePerformanceData = [
    { month: "Jan", onTime: 95, late: 5 },
    { month: "Feb", onTime: 97, late: 3 },
    { month: "Mar", onTime: 96, late: 4 },
    { month: "Apr", onTime: 98, late: 2 },
    { month: "May", onTime: 97, late: 3 },
    { month: "Jun", onTime: 99, late: 1 },
  ];

  const handleExport = (reportType: string) => {
    toast.success(`Exporting ${reportType} report...`, {
      description: "Your report will be downloaded as a CSV file.",
    });
    // In a real app, this would trigger a CSV/PDF download
  };

  const keyMetrics = [
    {
      title: "Total Visits",
      value: "1,789",
      change: "+12.5%",
      trend: "up",
      icon: Calendar,
      color: "text-blue-600",
    },
    {
      title: "Avg Completion Rate",
      value: "97.2%",
      change: "+2.1%",
      trend: "up",
      icon: CheckCircle,
      color: "text-green-600",
    },
    {
      title: "Patient Satisfaction",
      value: "96.1%",
      change: "+4.3%",
      trend: "up",
      icon: Users,
      color: "text-purple-600",
    },
    {
      title: "Documentation Quality",
      value: "97.8%",
      change: "+1.2%",
      trend: "up",
      icon: FileText,
      color: "text-orange-600",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-start">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-2">Reports & Analytics</h1>
            <p className="text-muted-foreground">
              Performance insights and operational metrics
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Select time range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
                <SelectItem value="180">Last 6 months</SelectItem>
                <SelectItem value="365">Last year</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedCaregiver} onValueChange={setSelectedCaregiver}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Select caregiver" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Caregivers</SelectItem>
                <SelectItem value="cg-001">Mario Silver</SelectItem>
                <SelectItem value="cg-002">Sarah Chen</SelectItem>
                <SelectItem value="cg-003">James Wilson</SelectItem>
                <SelectItem value="cg-004">Emily Rodriguez</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={() => handleExport("all")} className="w-full sm:w-auto">
              <Download className="h-4 w-4 mr-2" />
              Export All
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {keyMetrics.map((metric) => (
            <Card key={metric.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <metric.icon className={`h-5 w-5 ${metric.color}`} />
                  <Badge
                    variant="outline"
                    className={
                      metric.trend === "up"
                        ? "border-green-200 text-green-700"
                        : "border-red-200 text-red-700"
                    }
                  >
                    {metric.trend === "up" ? (
                      <TrendingUp className="h-3 w-3 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 mr-1" />
                    )}
                    {metric.change}
                  </Badge>
                </div>
                <p className="text-2xl font-bold mb-1">{metric.value}</p>
                <p className="text-sm text-muted-foreground">{metric.title}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Reports Tabs */}
        <Tabs defaultValue="visits" className="space-y-4">
          <TabsList className="w-full justify-start overflow-x-auto flex-nowrap">
            <TabsTrigger value="visits" className="whitespace-nowrap">Visit Completion</TabsTrigger>
            <TabsTrigger value="satisfaction" className="whitespace-nowrap">Patient Satisfaction</TabsTrigger>
            <TabsTrigger value="documentation" className="whitespace-nowrap">Documentation</TabsTrigger>
            <TabsTrigger value="caregivers" className="whitespace-nowrap">Caregiver Performance</TabsTrigger>
          </TabsList>

          <TabsContent value="visits" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Visit Completion Trends</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport("visit-completion")}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={visitCompletionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="completed" fill="#10b981" name="Completed" />
                    <Bar dataKey="missed" fill="#ef4444" name="Missed" />
                    <Bar dataKey="cancelled" fill="#f59e0b" name="Cancelled" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Visit Type Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={visitTypeDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) =>
                          `${name}: ${(percent * 100).toFixed(0)}%`
                        }
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {visitTypeDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>On-Time Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={onTimePerformanceData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="onTime"
                        stackId="1"
                        stroke="#10b981"
                        fill="#10b981"
                        name="On Time"
                      />
                      <Area
                        type="monotone"
                        dataKey="late"
                        stackId="1"
                        stroke="#ef4444"
                        fill="#ef4444"
                        name="Late"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="satisfaction" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Patient Satisfaction Trends</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport("patient-satisfaction")}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={patientSatisfactionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis domain={[85, 100]} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="satisfaction"
                      stroke="#3b82f6"
                      strokeWidth={3}
                      name="Satisfaction %"
                      dot={{ fill: "#3b82f6", r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">96.1%</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Overall Satisfaction
                    </p>
                    <Badge className="mt-2 bg-green-100 text-green-700">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      +4.3% from last period
                    </Badge>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">4.7</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Average Rating
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Based on 156 reviews
                    </p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-purple-600">89%</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Would Recommend
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      138 of 156 patients
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="documentation" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Documentation Quality Over Time</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport("documentation-quality")}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={documentationQualityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar
                      dataKey="onTime"
                      fill="#10b981"
                      name="On Time"
                      stackId="a"
                    />
                    <Bar dataKey="late" fill="#f59e0b" name="Late" stackId="a" />
                    <Bar
                      dataKey="missing"
                      fill="#ef4444"
                      name="Missing"
                      stackId="a"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Documentation Stats</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center pb-3 border-b">
                      <span className="text-sm text-muted-foreground">
                        Total Documents
                      </span>
                      <span className="font-bold">1,847</span>
                    </div>
                    <div className="flex justify-between items-center pb-3 border-b">
                      <span className="text-sm text-muted-foreground">
                        Submitted On Time
                      </span>
                      <span className="font-bold text-green-600">1,804 (97.8%)</span>
                    </div>
                    <div className="flex justify-between items-center pb-3 border-b">
                      <span className="text-sm text-muted-foreground">
                        Submitted Late
                      </span>
                      <span className="font-bold text-orange-600">31 (1.7%)</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Missing</span>
                      <span className="font-bold text-red-600">12 (0.5%)</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Compliance Rate by Type</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { type: "Visit Summary", rate: 99 },
                      { type: "Medication Log", rate: 98 },
                      { type: "Vital Signs", rate: 97 },
                      { type: "Care Plan Notes", rate: 96 },
                      { type: "Incident Reports", rate: 100 },
                    ].map((item) => (
                      <div key={item.type} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>{item.type}</span>
                          <span className="font-medium">{item.rate}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="bg-primary rounded-full h-2 transition-all"
                            style={{ width: `${item.rate}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="caregivers" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Caregiver Performance Comparison</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport("caregiver-performance")}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={caregiverPerformanceData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={120} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="satisfaction" fill="#3b82f6" name="Satisfaction %" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Individual Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {caregiverPerformanceData.map((caregiver) => (
                    <div
                      key={caregiver.name}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div>
                        <p className="font-medium">{caregiver.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {caregiver.visits} visits completed
                        </p>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground">Rating</p>
                          <p className="font-bold">{caregiver.rating} ⭐</p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground">
                            Satisfaction
                          </p>
                          <p className="font-bold text-green-600">
                            {caregiver.satisfaction}%
                          </p>
                        </div>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
