import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { mockPatientVitals } from '@/data/mockPatientData';
import {
  Heart,
  Activity,
  Thermometer,
  Droplets,
  Weight as WeightIcon,
  TrendingUp,
  TrendingDown,
  ArrowRightLeft,
  CheckCircle,
  Download,
  Share,
  MessageSquare,
  Info
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

export default function PatientVitals() {
  const [dateRange, setDateRange] = useState('30');
  const [activeTab, setActiveTab] = useState('bloodPressure');

  const latestVitals = mockPatientVitals[0];
  const previousVitals = mockPatientVitals[1];

  const getTrend = (current: number, previous: number) => {
    if (current === previous) {
      return { icon: ArrowRightLeft, text: 'Same as last time', color: 'text-muted-foreground' };
    }
    if (current < previous) {
      return { icon: TrendingDown, text: 'Lower than last time', color: 'text-success' };
    }
    return { icon: TrendingUp, text: 'Higher than last time', color: 'text-warning' };
  };

  const bpTrend = getTrend(latestVitals.bloodPressureSystolic, previousVitals.bloodPressureSystolic);
  const hrTrend = getTrend(latestVitals.heartRate, previousVitals.heartRate);
  const tempTrend = getTrend(latestVitals.temperature, previousVitals.temperature);
  const weightTrend = getTrend(latestVitals.weight, previousVitals.weight);

  const chartData = mockPatientVitals.map(v => ({
    date: format(v.date, 'MMM d'),
    bp: v.bloodPressureSystolic,
    hr: v.heartRate,
    temp: v.temperature,
    spo2: v.oxygenSaturation,
    weight: v.weight
  })).reverse();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Vital Signs</h1>
            <p className="text-muted-foreground">Track your health measurements over time</p>
          </div>
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 Days</SelectItem>
              <SelectItem value="30">Last 30 Days</SelectItem>
              <SelectItem value="90">Last 90 Days</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Current Health Snapshot */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Activity className="h-6 w-6 text-primary" />
              </div>
              <CheckCircle className="h-5 w-5 text-success" />
            </div>
            <p className="text-sm text-muted-foreground mb-1">Blood Pressure</p>
            <p className="text-3xl font-bold mb-2">
              {latestVitals.bloodPressureSystolic}/{latestVitals.bloodPressureDiastolic}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-sm text-success">Normal ✓</span>
            </div>
            <div className={cn("flex items-center gap-1 text-sm mt-2", bpTrend.color)}>
              <bpTrend.icon className="h-4 w-4" />
              <span>{bpTrend.text}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Last recorded: {format(latestVitals.date, 'MMM d, h:mm a')}
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Heart className="h-6 w-6 text-primary" />
              </div>
              <CheckCircle className="h-5 w-5 text-success" />
            </div>
            <p className="text-sm text-muted-foreground mb-1">Heart Rate</p>
            <p className="text-3xl font-bold mb-2">{latestVitals.heartRate}</p>
            <div className="flex items-center gap-2">
              <span className="text-sm text-success">Normal ✓</span>
            </div>
            <div className={cn("flex items-center gap-1 text-sm mt-2", hrTrend.color)}>
              <hrTrend.icon className="h-4 w-4" />
              <span>{hrTrend.text}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Last recorded: {format(latestVitals.date, 'MMM d, h:mm a')}
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Thermometer className="h-6 w-6 text-primary" />
              </div>
              <CheckCircle className="h-5 w-5 text-success" />
            </div>
            <p className="text-sm text-muted-foreground mb-1">Temperature</p>
            <p className="text-3xl font-bold mb-2">{latestVitals.temperature}°F</p>
            <div className="flex items-center gap-2">
              <span className="text-sm text-success">Normal ✓</span>
            </div>
            <div className={cn("flex items-center gap-1 text-sm mt-2", tempTrend.color)}>
              <tempTrend.icon className="h-4 w-4" />
              <span>{tempTrend.text}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Last recorded: {format(latestVitals.date, 'MMM d, h:mm a')}
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Droplets className="h-6 w-6 text-primary" />
              </div>
              <CheckCircle className="h-5 w-5 text-success" />
            </div>
            <p className="text-sm text-muted-foreground mb-1">Oxygen Level</p>
            <p className="text-3xl font-bold mb-2">{latestVitals.oxygenSaturation}%</p>
            <div className="flex items-center gap-2">
              <span className="text-sm text-success">Normal ✓</span>
            </div>
            <div className="flex items-center gap-1 text-sm mt-2 text-muted-foreground">
              <ArrowRightLeft className="h-4 w-4" />
              <span>Stable</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Last recorded: {format(latestVitals.date, 'MMM d, h:mm a')}
            </p>
          </Card>
        </div>

        {/* Vitals Trends */}
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-6">My Vitals Trends</h2>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="bloodPressure">Blood Pressure</TabsTrigger>
              <TabsTrigger value="heartRate">Heart Rate</TabsTrigger>
              <TabsTrigger value="temperature">Temperature</TabsTrigger>
              <TabsTrigger value="weight">Weight</TabsTrigger>
            </TabsList>

            <TabsContent value="bloodPressure" className="space-y-4">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[100, 140]} />
                    <Tooltip />
                    <ReferenceLine y={120} stroke="green" strokeDasharray="3 3" label="Normal" />
                    <Line type="monotone" dataKey="bp" stroke="hsl(var(--primary))" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <Card className="p-4 bg-success/5 border-success/20">
                <p className="text-sm">
                  <strong>Health Insight:</strong> Your blood pressure has been consistently normal. Keep up the great work!
                </p>
              </Card>
            </TabsContent>

            <TabsContent value="heartRate" className="space-y-4">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[60, 85]} />
                    <Tooltip />
                    <ReferenceLine y={72} stroke="green" strokeDasharray="3 3" label="Target" />
                    <Line type="monotone" dataKey="hr" stroke="hsl(var(--primary))" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <Card className="p-4 bg-success/5 border-success/20">
                <p className="text-sm">
                  <strong>Health Insight:</strong> Your heart rate shows good cardiovascular health.
                </p>
              </Card>
            </TabsContent>

            <TabsContent value="temperature" className="space-y-4">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[97, 100]} />
                    <Tooltip />
                    <Line type="monotone" dataKey="temp" stroke="hsl(var(--primary))" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <Card className="p-4 bg-success/5 border-success/20">
                <p className="text-sm">
                  <strong>Health Insight:</strong> Your temperature readings are within normal range.
                </p>
              </Card>
            </TabsContent>

            <TabsContent value="weight" className="space-y-4">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[145, 152]} />
                    <Tooltip />
                    <ReferenceLine y={148} stroke="green" strokeDasharray="3 3" label="Goal" />
                    <Line type="monotone" dataKey="weight" stroke="hsl(var(--primary))" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <Card className="p-4 bg-warning/5 border-warning/20">
                <p className="text-sm">
                  <strong>Health Insight:</strong> Your weight has increased slightly this month. Your care team is monitoring this trend.
                </p>
              </Card>
            </TabsContent>
          </Tabs>
        </Card>

        {/* Vitals History Table */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Vitals History Log</h2>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export to PDF
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 text-sm font-semibold">Date</th>
                  <th className="text-left p-3 text-sm font-semibold">Blood Pressure</th>
                  <th className="text-left p-3 text-sm font-semibold">Heart Rate</th>
                  <th className="text-left p-3 text-sm font-semibold">Temperature</th>
                  <th className="text-left p-3 text-sm font-semibold">SpO2</th>
                  <th className="text-left p-3 text-sm font-semibold">Weight</th>
                  <th className="text-left p-3 text-sm font-semibold">Recorded By</th>
                </tr>
              </thead>
              <tbody>
                {mockPatientVitals.map((vital, idx) => (
                  <tr key={idx} className="border-b hover:bg-muted/50">
                    <td className="p-3 text-sm">{format(vital.date, 'MMM d, yyyy')}</td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-1 text-sm">
                        <span className="h-2 w-2 rounded-full bg-success" />
                        {vital.bloodPressureSystolic}/{vital.bloodPressureDiastolic}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-1 text-sm">
                        <span className="h-2 w-2 rounded-full bg-success" />
                        {vital.heartRate} bpm
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-1 text-sm">
                        <span className="h-2 w-2 rounded-full bg-success" />
                        {vital.temperature}°F
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-1 text-sm">
                        <span className="h-2 w-2 rounded-full bg-success" />
                        {vital.oxygenSaturation}%
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="text-sm">{vital.weight} lbs</span>
                    </td>
                    <td className="p-3 text-sm text-muted-foreground">{vital.recordedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button variant="outline">
            <Share className="h-4 w-4 mr-2" />
            Share with Family Member
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Download Health Report
          </Button>
          <Button variant="outline">
            <MessageSquare className="h-4 w-4 mr-2" />
            Message Care Team
          </Button>
        </div>

        {/* Understanding Vitals Sidebar */}
        <Card className="p-6 bg-muted/30">
          <div className="flex items-center gap-2 mb-4">
            <Info className="h-5 w-5 text-primary" />
            <h3 className="font-bold">Understanding My Vitals</h3>
          </div>
          <div className="space-y-4 text-sm">
            <div>
              <h4 className="font-semibold mb-1">What is Blood Pressure?</h4>
              <p className="text-muted-foreground">
                Blood pressure measures how hard your heart is pumping. A normal reading is less than 120/80 mmHg.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-1">Why We Monitor Your Vitals</h4>
              <p className="text-muted-foreground">
                Regular monitoring helps us catch potential health issues early and ensure your care plan is working effectively.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-1">What Do the Colors Mean?</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• <span className="text-success">Green</span> = Normal, healthy range</li>
                <li>• <span className="text-warning">Yellow</span> = Borderline, keep monitoring</li>
                <li>• <span className="text-destructive">Red</span> = Needs attention, care team notified</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
