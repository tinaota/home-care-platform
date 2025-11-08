import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Download, Printer, ChevronDown, ChevronRight } from 'lucide-react';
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

interface HistoryLogTabProps {
  patient: PatientVitals;
}

export function HistoryLogTab({ patient }: HistoryLogTabProps) {
  const [expandedRow, setExpandedRow] = useState<number | null>(null);

  const getBPColor = (systolic: number, diastolic: number) => {
    if (systolic >= 180 || diastolic >= 110) return 'bg-red-100 dark:bg-red-950/30';
    if (systolic >= 140 || diastolic >= 90) return 'bg-yellow-100 dark:bg-yellow-950/30';
    return 'bg-green-100 dark:bg-green-950/30';
  };

  const getVitalColor = (value: number, ranges: { critical: number[]; high: number[]; normal: number[] }) => {
    if (value >= ranges.critical[0] || (ranges.critical[1] && value <= ranges.critical[1])) {
      return 'bg-red-100 dark:bg-red-950/30';
    }
    if (value >= ranges.high[0] || (ranges.high[1] && value <= ranges.high[1])) {
      return 'bg-yellow-100 dark:bg-yellow-950/30';
    }
    return 'bg-green-100 dark:bg-green-950/30';
  };

  const getStatus = (systolic: number, diastolic: number, hr: number, temp: number, spo2: number) => {
    if (systolic >= 180 || diastolic >= 110 || temp >= 103 || spo2 <= 88) {
      return { label: 'Critical', color: 'text-destructive' };
    }
    if (systolic >= 140 || diastolic >= 90 || hr >= 100 || temp >= 100.4 || spo2 <= 92) {
      return { label: 'Concerning', color: 'text-yellow-600' };
    }
    return { label: 'Normal', color: 'text-green-600' };
  };

  return (
    <div className="space-y-4">
      {/* Export Controls */}
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Export to CSV
        </Button>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Export to PDF
        </Button>
        <Button variant="outline" size="sm">
          <Printer className="h-4 w-4 mr-2" />
          Print
        </Button>
      </div>

      {/* History Table */}
      <div className="border rounded-lg overflow-hidden">
        <div className="max-h-[500px] overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 bg-muted/50 z-10">
              <TableRow>
                <TableHead className="w-[40px]"></TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead className="text-center">BP</TableHead>
                <TableHead className="text-center">HR</TableHead>
                <TableHead className="text-center">Temp</TableHead>
                <TableHead className="text-center">SpO2</TableHead>
                <TableHead className="text-center">RR</TableHead>
                <TableHead className="text-center">Weight</TableHead>
                <TableHead>Recorded By</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {patient.vitalHistory.slice().reverse().map((reading, index) => {
                const status = getStatus(
                  reading.bloodPressureSystolic,
                  reading.bloodPressureDiastolic,
                  reading.heartRate,
                  reading.temperature,
                  reading.oxygenSaturation
                );
                const isExpanded = expandedRow === index;

                return (
                  <>
                    <TableRow
                      key={index}
                      className="hover:bg-muted/50 cursor-pointer"
                      onClick={() => setExpandedRow(isExpanded ? null : index)}
                    >
                      <TableCell>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                          {isExpanded ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </Button>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <div className="text-sm font-medium">
                          {reading.recordedAt.toLocaleDateString()}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {reading.recordedAt.toLocaleTimeString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className={cn(
                          "text-center p-2 rounded-md font-medium",
                          getBPColor(reading.bloodPressureSystolic, reading.bloodPressureDiastolic)
                        )}>
                          {reading.bloodPressureSystolic}/{reading.bloodPressureDiastolic}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className={cn(
                          "text-center p-2 rounded-md font-medium",
                          getVitalColor(reading.heartRate, { critical: [120, 0], high: [100, 50], normal: [60, 100] })
                        )}>
                          {reading.heartRate}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className={cn(
                          "text-center p-2 rounded-md font-medium",
                          getVitalColor(reading.temperature, { critical: [103, 95], high: [100.4, 96], normal: [97, 99] })
                        )}>
                          {reading.temperature.toFixed(1)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className={cn(
                          "text-center p-2 rounded-md font-medium",
                          getVitalColor(reading.oxygenSaturation, { critical: [0, 88], high: [0, 90], normal: [95, 100] })
                        )}>
                          {reading.oxygenSaturation}%
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        {reading.respiratoryRate || '-'}
                      </TableCell>
                      <TableCell className="text-center">
                        {reading.weight ? `${reading.weight} lbs` : '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="text-xs">
                              {reading.recordedBy.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm">{reading.recordedBy.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className={cn("text-center font-medium text-sm", status.color)}>
                          {status.label}
                        </div>
                      </TableCell>
                    </TableRow>

                    {isExpanded && (
                      <TableRow>
                        <TableCell colSpan={10} className="bg-muted/20">
                          <div className="p-4 space-y-3">
                            <div>
                              <h4 className="font-semibold text-sm mb-1">Caregiver Notes</h4>
                              <p className="text-sm text-muted-foreground">
                                {reading.notes || 'No notes recorded for this reading.'}
                              </p>
                            </div>
                            {reading.visitId && (
                              <div>
                                <h4 className="font-semibold text-sm mb-1">Visit Details</h4>
                                <p className="text-sm text-muted-foreground">
                                  Visit ID: {reading.visitId}
                                </p>
                              </div>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <div>
          Showing {Math.min(50, patient.vitalHistory.length)} of {patient.vitalHistory.length} readings
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled>
            Previous
          </Button>
          <Button variant="outline" size="sm" disabled={patient.vitalHistory.length <= 50}>
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
