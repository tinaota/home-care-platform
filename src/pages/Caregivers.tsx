import { useState, useMemo } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { CaregiverStatsBar } from "@/components/caregivers/CaregiverStatsBar";
import { CaregiverFilters } from "@/components/caregivers/CaregiverFilters";
import { CaregiverCard } from "@/components/caregivers/CaregiverCard";
import { CaregiverTable } from "@/components/caregivers/CaregiverTable";
import { mockCaregivers } from "@/data/mockCaregiversData";
import { Badge } from "@/components/ui/badge";
import { AddCaregiverModal } from "@/components/caregivers/AddCaregiverModal";

export default function Caregivers() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [certificationFilter, setCertificationFilter] = useState("all");
  const [skillFilter, setSkillFilter] = useState("all");
  const [experienceFilter, setExperienceFilter] = useState("all");
  const [patientLoadFilter, setPatientLoadFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCaregivers, setSelectedCaregivers] = useState<string[]>([]);
  const [addCaregiverOpen, setAddCaregiverOpen] = useState(false);

  const handleStatusFilterClick = (status: string | null) => {
    if (status) {
      setStatusFilter(status);
    }
  };

  const filteredAndSortedCaregivers = useMemo(() => {
    let filtered = mockCaregivers.filter((caregiver) => {
      // Search filter
      if (searchQuery.length >= 2) {
        const query = searchQuery.toLowerCase();
        const matchesName = caregiver.fullName.toLowerCase().includes(query);
        const matchesCert = caregiver.employment.jobTitle.toLowerCase().includes(query);
        const matchesSkills = caregiver.skills.some((skill) =>
          skill.toLowerCase().includes(query)
        );
        if (!matchesName && !matchesCert && !matchesSkills) return false;
      }

      // Status filter
      if (statusFilter !== "all" && caregiver.availability.status !== statusFilter) {
        return false;
      }

      // Certification filter
      if (certificationFilter !== "all" && caregiver.employment.jobTitle !== certificationFilter) {
        return false;
      }

      // Skill filter
      if (skillFilter !== "all" && !caregiver.skills.includes(skillFilter)) {
        return false;
      }

      // Experience filter
      if (experienceFilter !== "all") {
        if (experienceFilter === "<1" && caregiver.experience >= 1) return false;
        if (experienceFilter === "1-3" && (caregiver.experience < 1 || caregiver.experience > 3)) return false;
        if (experienceFilter === "3-5" && (caregiver.experience < 3 || caregiver.experience > 5)) return false;
        if (experienceFilter === "5+" && caregiver.experience < 5) return false;
      }

      // Patient load filter
      if (patientLoadFilter !== "all") {
        if (patientLoadFilter === "1-5" && (caregiver.assignedPatients < 1 || caregiver.assignedPatients > 5)) return false;
        if (patientLoadFilter === "6-10" && (caregiver.assignedPatients < 6 || caregiver.assignedPatients > 10)) return false;
        if (patientLoadFilter === "11+" && caregiver.assignedPatients < 11) return false;
      }

      return true;
    });

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.fullName.localeCompare(b.fullName);
        case "rating":
          return b.performance.rating - a.performance.rating;
        case "availability":
          const statusOrder = { Available: 0, "On Visit": 1, "Off Duty": 2, "On Leave": 3 };
          return statusOrder[a.availability.status] - statusOrder[b.availability.status];
        case "patients":
          return b.assignedPatients - a.assignedPatients;
        default:
          return 0;
      }
    });

    return filtered;
  }, [searchQuery, statusFilter, certificationFilter, skillFilter, experienceFilter, patientLoadFilter, sortBy]);

  const handleSelectCaregiver = (id: string) => {
    setSelectedCaregivers((prev) =>
      prev.includes(id) ? prev.filter((cId) => cId !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedCaregivers(filteredAndSortedCaregivers.map((c) => c.id));
    } else {
      setSelectedCaregivers([]);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold mb-2">Caregivers</h1>
            <p className="text-muted-foreground">Manage your care team</p>
          </div>
          <Button onClick={() => setAddCaregiverOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add New Caregiver
          </Button>
        </div>

        {/* Stats */}
        <CaregiverStatsBar onStatusFilter={handleStatusFilterClick} />

        {/* Filters */}
        <CaregiverFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          certificationFilter={certificationFilter}
          onCertificationFilterChange={setCertificationFilter}
          skillFilter={skillFilter}
          onSkillFilterChange={setSkillFilter}
          experienceFilter={experienceFilter}
          onExperienceFilterChange={setExperienceFilter}
          patientLoadFilter={patientLoadFilter}
          onPatientLoadFilterChange={setPatientLoadFilter}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {/* Bulk Actions */}
        {selectedCaregivers.length > 0 && (
          <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
            <Badge>{selectedCaregivers.length} caregivers selected</Badge>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">Send Message</Button>
              <Button variant="outline" size="sm">Assign to Patients</Button>
              <Button variant="outline" size="sm">Schedule Training</Button>
              <Button variant="outline" size="sm">Export Selected</Button>
              <Button variant="outline" size="sm">Update Status</Button>
            </div>
          </div>
        )}

        {/* Caregivers Grid/List */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredAndSortedCaregivers.map((caregiver) => (
              <CaregiverCard key={caregiver.id} caregiver={caregiver} />
            ))}
          </div>
        ) : (
          <CaregiverTable
            caregivers={filteredAndSortedCaregivers}
            selectedCaregivers={selectedCaregivers}
            onSelectCaregiver={handleSelectCaregiver}
            onSelectAll={handleSelectAll}
          />
        )}

        {filteredAndSortedCaregivers.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No caregivers found matching your filters.</p>
          </div>
        )}
      </div>

      <AddCaregiverModal open={addCaregiverOpen} onOpenChange={setAddCaregiverOpen} />
    </DashboardLayout>
  );
}
