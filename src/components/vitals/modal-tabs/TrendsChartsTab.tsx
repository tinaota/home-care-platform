import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Download } from 'lucide-react';
import { Line, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import type { PatientVitals } from '@/data/mockVitalsData';

interface TrendsChartsTabProps {
  patient: PatientVitals;
}

type DateRangeOption = '7days' | '30days' | '90days' | '6months' | '1year';

export function TrendsChartsTab({ patient }: TrendsChartsTabProps) {
  const [selectedVital, setSelectedVital] = useState<string>('bp');
  const [dateRange, setDateRange] = useState<DateRangeOption>('30days');
  const [showDataPoints, setShowDataPoints] = useState(true);
  const [showThresholds, setShowThresholds] = useState(true);

  const getChartData = () => {
    const daysMap = { '7days': 7, '30days': 30, '90days': 90, '6months': 180, '1year': 365 };
    const days = daysMap[dateRange];
    
    return patient.vitalHistory.slice(-days).map((reading) => {
      const date = new Date(reading.recordedAt);
      return {
        date: `${date.getMonth() + 1}/${date.getDate()}`,
        fullDate: date.toLocaleDateString(),
        systolic: reading.bloodPressureSystolic,
        diastolic: reading.bloodPressureDiastolic,
        heartRate: reading.heartRate,
        temperature: reading.temperature,
        spo2: reading.oxygenSaturation,
        recordedBy: reading.recordedBy.name,
      };
    });
  };

  const getStatistics = () => {
    const data = getChartData();
    if (data.length === 0) return null;

    if (selectedVital === 'bp') {
      const systolicValues = data.map(d => d.systolic);
      const diastolicValues = data.map(d => d.diastolic);
      return {
        average: `${Math.round(systolicValues.reduce((a, b) => a + b, 0) / systolicValues.length)}/${Math.round(diastolicValues.reduce((a, b) => a + b, 0) / diastolicValues.length)} mmHg`,
        highest: `${Math.max(...systolicValues)}/${Math.max(...diastolicValues)}`,
        highestDate: data[systolicValues.indexOf(Math.max(...systolicValues))].fullDate,
        lowest: `${Math.min(...systolicValues)}/${Math.min(...diastolicValues)}`,
        lowestDate: data[systolicValues.indexOf(Math.min(...systolicValues))].fullDate,
        trend: 'Stable →',
        count: data.length,
        alertCount: systolicValues.filter(v => v >= 140).length,
      };
    }

    if (selectedVital === 'hr') {
      const values = data.map(d => d.heartRate);
      return {
        average: `${Math.round(values.reduce((a, b) => a + b, 0) / values.length)} bpm`,
        highest: `${Math.max(...values)} bpm`,
        highestDate: data[values.indexOf(Math.max(...values))].fullDate,
        lowest: `${Math.min(...values)} bpm`,
        lowestDate: data[values.indexOf(Math.min(...values))].fullDate,
        trend: 'Stable →',
        count: data.length,
        alertCount: values.filter(v => v >= 100).length,
      };
    }

    return null;
  };

  const stats = getStatistics();

  return (
    <div className="space-y-6">
      {/* Vital Selector and Date Range */}
      <div className="flex items-center justify-between">
        <Select value={selectedVital} onValueChange={setSelectedVital}>
          <SelectTrigger className="w-[250px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="bp">Blood Pressure</SelectItem>
            <SelectItem value="hr">Heart Rate</SelectItem>
            <SelectItem value="temp">Temperature</SelectItem>
            <SelectItem value="spo2">Oxygen Saturation</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex gap-2">
          <Button
            variant={dateRange === '7days' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setDateRange('7days')}
          >
            7 Days
          </Button>
          <Button
            variant={dateRange === '30days' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setDateRange('30days')}
          >
            30 Days
          </Button>
          <Button
            variant={dateRange === '90days' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setDateRange('90days')}
          >
            90 Days
          </Button>
          <Button
            variant={dateRange === '6months' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setDateRange('6months')}
          >
            6 Months
          </Button>
          <Button
            variant={dateRange === '1year' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setDateRange('1year')}
          >
            1 Year
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6">
        {/* Chart */}
        <div className="col-span-3">
          <Card className="p-6">
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={getChartData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="date"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number, name: string) => {
                    if (name === 'systolic') return [value, 'Systolic'];
                    if (name === 'diastolic') return [value, 'Diastolic'];
                    if (name === 'heartRate') return [value, 'Heart Rate'];
                    if (name === 'temperature') return [value, 'Temperature'];
                    if (name === 'spo2') return [value, 'SpO2'];
                    return [value, name];
                  }}
                />
                
                {/* Threshold lines */}
                {showThresholds && selectedVital === 'bp' && (
                  <>
                    <ReferenceLine y={140} stroke="hsl(var(--destructive))" strokeDasharray="3 3" opacity={0.5} />
                    <ReferenceLine y={90} stroke="hsl(var(--chart-2))" strokeDasharray="3 3" opacity={0.5} />
                  </>
                )}

                {selectedVital === 'bp' && (
                  <>
                    <Line
                      type="monotone"
                      dataKey="systolic"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      dot={showDataPoints}
                      name="Systolic"
                    />
                    <Line
                      type="monotone"
                      dataKey="diastolic"
                      stroke="hsl(var(--chart-2))"
                      strokeWidth={2}
                      dot={showDataPoints}
                      name="Diastolic"
                    />
                  </>
                )}
                {selectedVital === 'hr' && (
                  <Line
                    type="monotone"
                    dataKey="heartRate"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={showDataPoints}
                  />
                )}
                {selectedVital === 'temp' && (
                  <Line
                    type="monotone"
                    dataKey="temperature"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={showDataPoints}
                  />
                )}
                {selectedVital === 'spo2' && (
                  <Line
                    type="monotone"
                    dataKey="spo2"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={showDataPoints}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>

            {/* Chart Controls */}
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <div className="flex gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="dataPoints"
                    checked={showDataPoints}
                    onCheckedChange={(checked) => setShowDataPoints(!!checked)}
                  />
                  <Label htmlFor="dataPoints" className="text-sm font-normal">
                    Show Data Points
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="thresholds"
                    checked={showThresholds}
                    onCheckedChange={(checked) => setShowThresholds(!!checked)}
                  />
                  <Label htmlFor="thresholds" className="text-sm font-normal">
                    Show Threshold Lines
                  </Label>
                </div>
              </div>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export Chart
              </Button>
            </div>
          </Card>
        </div>

        {/* Statistics */}
        <div className="space-y-4">
          {stats && (
            <>
              <Card className="p-4">
                <h4 className="text-sm font-medium text-muted-foreground mb-1">Average</h4>
                <p className="text-lg font-semibold">{stats.average}</p>
              </Card>

              <Card className="p-4">
                <h4 className="text-sm font-medium text-muted-foreground mb-1">Highest</h4>
                <p className="text-lg font-semibold">{stats.highest}</p>
                <p className="text-xs text-muted-foreground mt-1">{stats.highestDate}</p>
              </Card>

              <Card className="p-4">
                <h4 className="text-sm font-medium text-muted-foreground mb-1">Lowest</h4>
                <p className="text-lg font-semibold">{stats.lowest}</p>
                <p className="text-xs text-muted-foreground mt-1">{stats.lowestDate}</p>
              </Card>

              <Card className="p-4">
                <h4 className="text-sm font-medium text-muted-foreground mb-1">Trend</h4>
                <p className="text-lg font-semibold">{stats.trend}</p>
              </Card>

              <Card className="p-4">
                <h4 className="text-sm font-medium text-muted-foreground mb-1">Readings</h4>
                <p className="text-lg font-semibold">{stats.count} readings</p>
                <p className="text-xs text-muted-foreground mt-1">in last {dateRange === '7days' ? '7 days' : dateRange === '30days' ? '30 days' : '90 days'}</p>
              </Card>

              <Card className="p-4">
                <h4 className="text-sm font-medium text-muted-foreground mb-1">Alerts</h4>
                <p className="text-lg font-semibold text-destructive">{stats.alertCount} abnormal</p>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
