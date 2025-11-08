import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { mockVitalsData } from '@/data/mockVitalsData';
import { CurrentVitalsTab } from './modal-tabs/CurrentVitalsTab';
import { TrendsChartsTab } from './modal-tabs/TrendsChartsTab';
import { HistoryLogTab } from './modal-tabs/HistoryLogTab';
import { AlertsTab } from './modal-tabs/AlertsTab';

interface PatientVitalsModalProps {
  patientId: string;
  open: boolean;
  onClose: () => void;
}

export function PatientVitalsModal({ patientId, open, onClose }: PatientVitalsModalProps) {
  const patient = mockVitalsData.find(p => p.id === patientId);

  if (!patient) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[1000px] h-[80vh] flex flex-col p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="text-2xl">
                {patient.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            <div>
              <DialogTitle className="text-2xl">{patient.name}</DialogTitle>
              <div className="flex gap-4 text-sm text-muted-foreground mt-1">
                <span>Age: {patient.age}</span>
                <span>MRN: {patient.mrn}</span>
              </div>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="current" className="flex-1 flex flex-col min-h-0">
          <TabsList className="mx-6 grid w-full max-w-md grid-cols-4">
            <TabsTrigger value="current">Current Vitals</TabsTrigger>
            <TabsTrigger value="trends">Trends & Charts</TabsTrigger>
            <TabsTrigger value="history">History Log</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-auto px-6 pb-6">
            <TabsContent value="current" className="mt-4">
              <CurrentVitalsTab patient={patient} />
            </TabsContent>

            <TabsContent value="trends" className="mt-4">
              <TrendsChartsTab patient={patient} />
            </TabsContent>

            <TabsContent value="history" className="mt-4">
              <HistoryLogTab patient={patient} />
            </TabsContent>

            <TabsContent value="alerts" className="mt-4">
              <AlertsTab patient={patient} />
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
