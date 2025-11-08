import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Download, Settings } from 'lucide-react';
import type { AlertStatus, DateRange } from '@/pages/VitalsMonitoring';

interface VitalsFiltersProps {
  filters: {
    patientId: string;
    alertStatus: AlertStatus;
    dateRange: DateRange;
    caregiverId: string;
  };
  onFiltersChange: (filters: any) => void;
  onConfigureAlerts: () => void;
}

export function VitalsFilters({ filters, onFiltersChange, onConfigureAlerts }: VitalsFiltersProps) {
  return (
    <div className="bg-card border rounded-lg p-4 mb-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          <Select
            value={filters.patientId}
            onValueChange={(value) => onFiltersChange({ ...filters, patientId: value })}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="All Patients" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Patients</SelectItem>
              <SelectItem value="p1">Alice Johnson</SelectItem>
              <SelectItem value="p2">Robert Lee</SelectItem>
              <SelectItem value="p3">Carol Martinez</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.alertStatus}
            onValueChange={(value) => onFiltersChange({ ...filters, alertStatus: value as AlertStatus })}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Alert Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="concerning">Concerning</SelectItem>
              <SelectItem value="normal">Normal</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.dateRange}
            onValueChange={(value) => onFiltersChange({ ...filters, dateRange: value as DateRange })}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Date Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="last7days">Last 7 Days</SelectItem>
              <SelectItem value="last30days">Last 30 Days</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.caregiverId}
            onValueChange={(value) => onFiltersChange({ ...filters, caregiverId: value })}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Recorded By" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Caregivers</SelectItem>
              <SelectItem value="c1">Mario Silver</SelectItem>
              <SelectItem value="c2">Sarah Johnson</SelectItem>
              <SelectItem value="c3">David Chen</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button variant="outline" size="sm" onClick={onConfigureAlerts}>
            <Settings className="h-4 w-4 mr-2" />
            Configure Alerts
          </Button>
        </div>
      </div>
    </div>
  );
}
