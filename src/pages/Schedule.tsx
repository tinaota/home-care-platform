import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Calendar, List } from 'lucide-react';
import { CreateVisitModal } from '@/components/schedule/CreateVisitModal';
import { VisitDetailModal } from '@/components/schedule/VisitDetailModal';
import { ScheduleListView } from '@/components/schedule/ScheduleListView';
import { ScheduleCalendarView } from '@/components/schedule/ScheduleCalendarView';
import { mockPatients, mockCaregivers, mockVisits } from '@/data/mockScheduleData';
import { Visit, CreateVisitFormData } from '@/types/schedule';
import { toast } from 'sonner';

type DisplayMode = 'calendar' | 'list';

export default function Schedule() {
  const [displayMode, setDisplayMode] = useState<DisplayMode>('calendar');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);
  const [selectedCaregiverId, setSelectedCaregiverId] = useState<string | null>(null);
  const [visits, setVisits] = useState<Visit[]>(mockVisits);


  const handleCreateVisit = (data: CreateVisitFormData) => {
    const newVisit: Visit = {
      id: `v${Date.now()}`,
      patientId: data.patientId,
      caregiverId: data.caregiverId,
      date: data.date,
      startTime: data.startTime,
      duration: data.duration,
      visitType: data.visitType,
      status: 'scheduled',
      notes: data.notes,
      carePlan: {
        tasks: ['Personal hygiene', 'Medication assistance', 'Vital signs check'],
        specialInstructions: 'Standard care protocol',
        requiredEquipment: 'None'
      }
    };

    setVisits([...visits, newVisit]);
    setCreateModalOpen(false);
    toast.success('Visit created successfully');
  };

  const handleVisitClick = (visit: Visit) => {
    setSelectedVisit(visit);
    setDetailModalOpen(true);
  };


  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Schedule</h1>
        </div>

        {/* Controls Bar */}
        <div className="space-y-4">
          {/* Top Row - View Mode Toggle */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              {/* Calendar/List Toggle */}
              <div className="flex border rounded-lg overflow-hidden">
                <Button
                  variant={displayMode === 'calendar' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setDisplayMode('calendar')}
                  className="rounded-none gap-2 flex-1 sm:flex-initial"
                >
                  <Calendar className="h-4 w-4" />
                  <span className="hidden sm:inline">Calendar</span>
                </Button>
                <Button
                  variant={displayMode === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setDisplayMode('list')}
                  className="rounded-none gap-2 flex-1 sm:flex-initial"
                >
                  <List className="h-4 w-4" />
                  <span className="hidden sm:inline">List</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Bottom Row - Filters & Actions */}
          <div className="flex flex-col sm:flex-row items-stretch gap-2">
            <div className="grid grid-cols-2 sm:flex sm:flex-1 gap-2">
              <Select defaultValue="all-caregivers">
                <SelectTrigger className="w-full sm:w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-caregivers">All Caregivers</SelectItem>
                  {mockCaregivers.filter(c => c.id && c.id !== '').map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select defaultValue="all-patients">
                <SelectTrigger className="w-full sm:w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-patients">All Patients</SelectItem>
                  {mockPatients.filter(p => p.id && p.id !== '').map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select defaultValue="all-types">
                <SelectTrigger className="w-full sm:w-[150px] col-span-2 sm:col-span-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-types">All Visit Types</SelectItem>
                  <SelectItem value="personal-care">Personal Care</SelectItem>
                  <SelectItem value="skilled-nursing">Skilled Nursing</SelectItem>
                  <SelectItem value="therapy">Therapy</SelectItem>
                  <SelectItem value="companion">Companion</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button onClick={() => setCreateModalOpen(true)} className="gap-2 w-full sm:w-auto">
              <Plus className="h-4 w-4" />
              Create Visit
            </Button>
          </div>
        </div>

        {/* Content Area */}
        {displayMode === 'list' ? (
          <ScheduleListView
            visits={visits}
            patients={mockPatients}
            caregivers={mockCaregivers}
            onVisitClick={handleVisitClick}
          />
        ) : (
          <ScheduleCalendarView
            visits={visits}
            patients={mockPatients}
            caregivers={mockCaregivers}
            onVisitClick={handleVisitClick}
          />
        )}
      </div>

      {/* Modals - moved outside of conditional rendering */}
      <CreateVisitModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onCreateVisit={handleCreateVisit}
      />

      <VisitDetailModal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        visit={selectedVisit}
        patient={selectedVisit ? mockPatients.find(p => p.id === selectedVisit.patientId) : undefined}
        caregiver={selectedVisit ? mockCaregivers.find(c => c.id === selectedVisit.caregiverId) : undefined}
      />
    </DashboardLayout>
  );
}
