import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { mockCaregiverVisits, mockCaregiverPatients } from '@/data/mockCaregiverData';
import { VisitDocumentation as VisitDocType } from '@/types/documentation';
import { TasksTab } from '@/components/documentation/TasksTab';
import { VitalsTab } from '@/components/documentation/VitalsTab';
import { ObservationsTab } from '@/components/documentation/ObservationsTab';
import { PhotosTab } from '@/components/documentation/PhotosTab';
import { SummaryTab } from '@/components/documentation/SummaryTab';
import { CheckOutModal } from '@/components/caregiver/CheckOutModal';
import { 
  ClipboardCheck, 
  Activity, 
  FileText, 
  Camera, 
  ListChecks,
  AlertCircle 
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

type TabType = 'tasks' | 'vitals' | 'observations' | 'photos' | 'summary';

export default function VisitDocumentation() {
  const { visitId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('tasks');
  const [checkOutModalOpen, setCheckOutModalOpen] = useState(false);
  const [visitTimer, setVisitTimer] = useState(0);

  const visit = mockCaregiverVisits.find(v => v.id === visitId);
  const patient = visit ? mockCaregiverPatients.find(p => p.id === visit.patientId) : null;

  // Initialize documentation state
  const [documentation, setDocumentation] = useState<VisitDocType>({
    visitId: visitId || '',
    tasks: [],
    vitals: {
      temperatureUnit: 'F',
      bloodGlucoseFasting: false,
      weightUnit: 'lbs'
    },
    notes: '',
    behavioralObservations: {},
    photos: []
  });

  // Visit timer
  useEffect(() => {
    if (visit?.status === 'checked-in') {
      const interval = setInterval(() => {
        setVisitTimer(prev => prev + 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [visit?.status]);

  // Auto-save
  useEffect(() => {
    const interval = setInterval(() => {
      setDocumentation(prev => ({ ...prev, lastSaved: new Date() }));
      toast.success('Documentation auto-saved', { duration: 1000 });
    }, 120000); // Every 2 minutes
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const calculateProgress = () => {
    let completed = 0;
    let total = 0;

    // Tasks
    if (documentation.tasks.length > 0) {
      const completedTasks = documentation.tasks.filter(t => t.status !== 'pending').length;
      completed += completedTasks > 0 ? 25 : 0;
      total += 25;
    }

    // Vitals
    const vitalsEntered = Object.keys(documentation.vitals).filter(k => 
      k !== 'temperatureUnit' && k !== 'bloodGlucoseFasting' && k !== 'weightUnit'
    ).length;
    if (vitalsEntered > 0) {
      completed += 25;
    }
    total += 25;

    // Notes
    if (documentation.notes.trim().length > 0) {
      completed += 25;
    }
    total += 25;

    // Photos or behavioral observations
    if (documentation.photos.length > 0 || Object.keys(documentation.behavioralObservations).length > 0) {
      completed += 25;
    }
    total += 25;

    return Math.round((completed / total) * 100);
  };

  const handleSaveDraft = () => {
    setDocumentation(prev => ({ ...prev, lastSaved: new Date() }));
    toast.success('Draft saved successfully');
  };

  const handleNeedHelp = () => {
    toast.error('Emergency Help Requested', {
      description: 'Care coordinator has been notified'
    });
  };

  if (!visit || !patient) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-4">Visit not found</h2>
          <Button onClick={() => navigate('/my-schedule')}>Return to Schedule</Button>
        </div>
      </DashboardLayout>
    );
  }

  const progress = calculateProgress();
  const completedTasksCount = documentation.tasks.filter(t => t.status !== 'pending').length;
  const vitalsRecorded = Object.keys(documentation.vitals).filter(k => 
    k !== 'temperatureUnit' && k !== 'bloodGlucoseFasting' && k !== 'weightUnit'
  ).length > 0;

  const tabs = [
    { id: 'tasks', label: 'Tasks', icon: ClipboardCheck },
    { id: 'vitals', label: 'Vitals', icon: Activity },
    { id: 'observations', label: 'Observations', icon: FileText },
    { id: 'photos', label: 'Photos', icon: Camera },
    { id: 'summary', label: 'Summary', icon: ListChecks }
  ] as const;

  return (
    <DashboardLayout>
      <div className="min-h-screen flex flex-col">
        {/* Sticky Top Bar */}
        <div className="sticky top-0 z-10 bg-background border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12">
                <AvatarImage src={patient.photo} />
                <AvatarFallback>{patient.initials}</AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-xl font-bold">{patient.name}</h1>
                <p className="text-sm text-muted-foreground">{visit.visitType}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-center px-4 py-2 bg-primary/10 rounded-lg">
                <p className="text-xs text-muted-foreground">Visit Duration</p>
                <p className="text-lg font-bold text-primary">{formatTime(visitTimer)}</p>
              </div>
              
              <Button
                variant="outline"
                className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
                onClick={handleNeedHelp}
              >
                <AlertCircle className="h-4 w-4 mr-2" />
                Need Help
              </Button>

              <Button
                size="lg"
                onClick={() => setCheckOutModalOpen(true)}
                className="bg-success hover:bg-success/90"
              >
                Complete Visit
              </Button>
            </div>
          </div>
        </div>

        <div className="flex flex-1">
          {/* Left Sidebar Navigation */}
          <div className="w-48 border-r bg-muted/30">
            <nav className="sticky top-[73px] p-4 space-y-2">
              {tabs.map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as TabType)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors",
                      activeTab === tab.id
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 p-6">
            {/* Progress Bar */}
            <div className="mb-6 p-4 bg-card border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold">Visit Progress: {progress}% Complete</h3>
                <span className="text-sm text-muted-foreground">
                  {completedTasksCount} tasks • {vitalsRecorded ? 'Vitals recorded' : 'No vitals'} • {documentation.notes ? 'Notes added' : 'No notes'}
                </span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>

            {/* Tab Content */}
            {activeTab === 'tasks' && (
              <TasksTab
                patient={patient}
                documentation={documentation}
                setDocumentation={setDocumentation}
              />
            )}
            {activeTab === 'vitals' && (
              <VitalsTab
                documentation={documentation}
                setDocumentation={setDocumentation}
              />
            )}
            {activeTab === 'observations' && (
              <ObservationsTab
                documentation={documentation}
                setDocumentation={setDocumentation}
              />
            )}
            {activeTab === 'photos' && (
              <PhotosTab
                documentation={documentation}
                setDocumentation={setDocumentation}
              />
            )}
            {activeTab === 'summary' && (
              <SummaryTab
                documentation={documentation}
                patient={patient}
                visit={visit}
                onComplete={() => setCheckOutModalOpen(true)}
              />
            )}

            {/* Bottom Action Bar */}
            <div className="fixed bottom-0 left-48 right-0 bg-background border-t px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  {documentation.lastSaved ? (
                    `Last saved: ${documentation.lastSaved.toLocaleTimeString()}`
                  ) : (
                    'Not saved yet'
                  )}
                </div>
                <Button variant="outline" onClick={handleSaveDraft}>
                  Save Draft
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CheckOutModal
        open={checkOutModalOpen}
        onOpenChange={setCheckOutModalOpen}
        visit={visit}
        patient={patient}
        onConfirmCheckOut={() => {
          setCheckOutModalOpen(false);
          setTimeout(() => navigate('/my-schedule'), 3000);
        }}
      />
    </DashboardLayout>
  );
}
