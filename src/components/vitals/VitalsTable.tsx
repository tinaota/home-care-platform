import { ArrowUp, ArrowDown, Minus, MoreVertical, TrendingUp, History } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type { PatientVitals } from '@/data/mockVitalsData';

interface VitalsTableProps {
  data: PatientVitals[];
  onPatientSelect: (patientId: string) => void;
}

export function VitalsTable({ data, onPatientSelect }: VitalsTableProps) {
  const getVitalColor = (value: number, ranges: { critical: number[]; high: number[]; normal: number[] }) => {
    if (value >= ranges.critical[0] || value <= ranges.critical[1]) return 'bg-red-100 dark:bg-red-950/30 text-red-700';
    if (value >= ranges.high[0] || value <= ranges.high[1]) return 'bg-yellow-100 dark:bg-yellow-950/30 text-yellow-700';
    return 'bg-green-100 dark:bg-green-950/30 text-green-700';
  };

  const getBPColor = (systolic: number, diastolic: number) => {
    if (systolic >= 180 || diastolic >= 110) return 'bg-red-100 dark:bg-red-950/30 text-red-700';
    if (systolic >= 140 || diastolic >= 90) return 'bg-yellow-100 dark:bg-yellow-950/30 text-yellow-700';
    return 'bg-green-100 dark:bg-green-950/30 text-green-700';
  };

  const getTrendIcon = (trend: string) => {
    if (trend === 'up') return <ArrowUp className="h-3 w-3 text-red-600" />;
    if (trend === 'down') return <ArrowDown className="h-3 w-3 text-green-600" />;
    return <Minus className="h-3 w-3 text-muted-foreground" />;
  };

  const formatTimeAgo = (date: Date) => {
    const hours = Math.floor((Date.now() - date.getTime()) / 3600000);
    if (hours < 24) return `${hours} hours ago`;
    return `${Math.floor(hours / 24)} days ago`;
  };

  return (
    <div className="bg-card border rounded-lg overflow-hidden flex-1">
      <div className="overflow-auto max-h-[calc(100vh-20rem)]">
        <Table>
          <TableHeader className="sticky top-0 bg-muted/50 z-10">
            <TableRow>
              <TableHead className="w-[200px]">Patient</TableHead>
              <TableHead className="text-center">Blood Pressure</TableHead>
              <TableHead className="text-center">Heart Rate</TableHead>
              <TableHead className="text-center">Temperature</TableHead>
              <TableHead className="text-center">SpO2</TableHead>
              <TableHead>Last Recorded</TableHead>
              <TableHead>Recorded By</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((patient) => (
              <TableRow
                key={patient.id}
                className="hover:bg-muted/50 cursor-pointer"
                onClick={() => onPatientSelect(patient.id)}
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>
                        {patient.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{patient.name}</p>
                      <p className="text-xs text-muted-foreground">{patient.mrn}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className={cn(
                    "flex flex-col items-center justify-center p-2 rounded-md",
                    getBPColor(patient.latestVitals.bloodPressureSystolic, patient.latestVitals.bloodPressureDiastolic)
                  )}>
                    <span className="font-bold text-base">
                      {patient.latestVitals.bloodPressureSystolic}/{patient.latestVitals.bloodPressureDiastolic}
                    </span>
                    <div className="flex items-center gap-1 text-xs">
                      {getTrendIcon(patient.trend)}
                      <span>mmHg</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className={cn(
                    "flex flex-col items-center justify-center p-2 rounded-md",
                    getVitalColor(patient.latestVitals.heartRate, { critical: [120, 0], high: [100, 50], normal: [60, 100] })
                  )}>
                    <span className="font-bold text-base">{patient.latestVitals.heartRate}</span>
                    <div className="flex items-center gap-1 text-xs">
                      {getTrendIcon(patient.trend)}
                      <span>bpm</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className={cn(
                    "flex flex-col items-center justify-center p-2 rounded-md",
                    getVitalColor(patient.latestVitals.temperature, { critical: [103, 95], high: [100.4, 96], normal: [97, 99] })
                  )}>
                    <span className="font-bold text-base">{patient.latestVitals.temperature}</span>
                    <div className="flex items-center gap-1 text-xs">
                      {getTrendIcon(patient.trend)}
                      <span>°F</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className={cn(
                    "flex flex-col items-center justify-center p-2 rounded-md",
                    getVitalColor(patient.latestVitals.oxygenSaturation, { critical: [0, 88], high: [0, 90], normal: [95, 100] })
                  )}>
                    <span className="font-bold text-base">{patient.latestVitals.oxygenSaturation}</span>
                    <div className="flex items-center gap-1 text-xs">
                      {getTrendIcon(patient.trend)}
                      <span>%</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    {formatTimeAgo(patient.latestVitals.recordedAt)}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">
                        {patient.recordedBy.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm">{patient.recordedBy.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex justify-center">
                    {patient.alertStatus === 'critical' && (
                      <Badge variant="destructive" className="gap-1">
                        <span className="w-2 h-2 rounded-full bg-white" />
                        Critical
                      </Badge>
                    )}
                    {patient.alertStatus === 'concerning' && (
                      <Badge variant="outline" className="gap-1 border-yellow-600 text-yellow-600">
                        ⚠️ Concerning
                      </Badge>
                    )}
                    {patient.alertStatus === 'normal' && (
                      <Badge variant="outline" className="gap-1 border-green-600 text-green-600">
                        ✓ Normal
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPatientSelect(patient.id);
                      }}
                    >
                      <TrendingUp className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPatientSelect(patient.id);
                      }}
                    >
                      <History className="h-4 w-4" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                          View Patient Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                          Contact Caregiver
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                          Add Note
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
