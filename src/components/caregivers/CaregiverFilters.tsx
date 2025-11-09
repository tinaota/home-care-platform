import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Grid, List } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CaregiverFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  certificationFilter: string;
  onCertificationFilterChange: (value: string) => void;
  skillFilter: string;
  onSkillFilterChange: (value: string) => void;
  experienceFilter: string;
  onExperienceFilterChange: (value: string) => void;
  patientLoadFilter: string;
  onPatientLoadFilterChange: (value: string) => void;
  sortBy: string;
  onSortByChange: (value: string) => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
}

export const CaregiverFilters = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  certificationFilter,
  onCertificationFilterChange,
  skillFilter,
  onSkillFilterChange,
  experienceFilter,
  onExperienceFilterChange,
  patientLoadFilter,
  onPatientLoadFilterChange,
  sortBy,
  onSortByChange,
  viewMode,
  onViewModeChange,
}: CaregiverFiltersProps) => {
  return (
    <div className="space-y-4">
      <div className="flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, certification, or skill..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="icon"
            onClick={() => onViewModeChange('grid')}
          >
            <Grid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="icon"
            onClick={() => onViewModeChange('list')}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        <Select value={statusFilter} onValueChange={onStatusFilterChange}>
          <SelectTrigger>
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Available">Available</SelectItem>
            <SelectItem value="On Visit">On Visit</SelectItem>
            <SelectItem value="Off Duty">Off Duty</SelectItem>
            <SelectItem value="On Leave">On Leave</SelectItem>
          </SelectContent>
        </Select>

        <Select value={certificationFilter} onValueChange={onCertificationFilterChange}>
          <SelectTrigger>
            <SelectValue placeholder="Certification" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Certifications</SelectItem>
            <SelectItem value="CNA">CNA</SelectItem>
            <SelectItem value="RN">RN</SelectItem>
            <SelectItem value="LVN">LVN</SelectItem>
            <SelectItem value="HHA">HHA</SelectItem>
          </SelectContent>
        </Select>

        <Select value={skillFilter} onValueChange={onSkillFilterChange}>
          <SelectTrigger>
            <SelectValue placeholder="Skills" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Skills</SelectItem>
            <SelectItem value="Wound Care">Wound Care</SelectItem>
            <SelectItem value="Dementia Care">Dementia Care</SelectItem>
            <SelectItem value="Diabetes Management">Diabetes Mgmt</SelectItem>
            <SelectItem value="IV Therapy">IV Therapy</SelectItem>
          </SelectContent>
        </Select>

        <Select value={experienceFilter} onValueChange={onExperienceFilterChange}>
          <SelectTrigger>
            <SelectValue placeholder="Experience" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Experience</SelectItem>
            <SelectItem value="<1">&lt;1 year</SelectItem>
            <SelectItem value="1-3">1-3 years</SelectItem>
            <SelectItem value="3-5">3-5 years</SelectItem>
            <SelectItem value="5+">5+ years</SelectItem>
          </SelectContent>
        </Select>

        <Select value={patientLoadFilter} onValueChange={onPatientLoadFilterChange}>
          <SelectTrigger>
            <SelectValue placeholder="Patients" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Loads</SelectItem>
            <SelectItem value="1-5">1-5 patients</SelectItem>
            <SelectItem value="6-10">6-10 patients</SelectItem>
            <SelectItem value="11+">11+ patients</SelectItem>
          </SelectContent>
        </Select>

        <Select value={sortBy} onValueChange={onSortByChange}>
          <SelectTrigger>
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="name">Name (A-Z)</SelectItem>
            <SelectItem value="rating">Rating</SelectItem>
            <SelectItem value="availability">Availability</SelectItem>
            <SelectItem value="patients">Patient Load</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
