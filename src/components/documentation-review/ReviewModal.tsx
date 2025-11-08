import { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { VisitDocumentation } from '@/types/documentation-review';
import { ExpectedCarePanel } from './ExpectedCarePanel';
import { SubmittedDocPanel } from './SubmittedDocPanel';
import { VerificationPanel } from './VerificationPanel';
import { RevisionRequestModal } from './RevisionRequestModal';
import { FlagSupervisorModal } from './FlagSupervisorModal';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

interface ReviewModalProps {
  documentation: VisitDocumentation;
  onClose: () => void;
  onApprove: (docId: string, notes?: string) => void;
  onRequestRevision: (docId: string, request: any) => void;
  onFlag: (docId: string, flag: any) => void;
  onNext: () => void;
  onPrevious: () => void;
}

export function ReviewModal({
  documentation,
  onClose,
  onApprove,
  onRequestRevision,
  onFlag,
  onNext,
  onPrevious,
}: ReviewModalProps) {
  const [showRevisionModal, setShowRevisionModal] = useState(false);
  const [showFlagModal, setShowFlagModal] = useState(false);

  return (
    <>
      <Dialog open={true} onOpenChange={onClose}>
        <DialogContent className="max-w-[1200px] h-[90vh] p-0">
          {/* Header */}
          <div className="sticky top-0 z-10 bg-background border-b p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Avatar className="w-12 h-12">
                  <AvatarImage src={documentation.patient_photo} />
                  <AvatarFallback>
                    {documentation.patient_name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-2xl font-bold">{documentation.patient_name}</h2>
                  <p className="text-sm text-muted-foreground">
                    {new Date(documentation.visit_date).toLocaleDateString()} •{' '}
                    {documentation.visit_start_time} - {documentation.visit_end_time} •{' '}
                    {documentation.visit_type}
                  </p>
                </div>
                <Badge
                  className={
                    documentation.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : documentation.status === 'approved'
                      ? 'bg-green-100 text-green-800'
                      : documentation.status === 'needs_revision'
                      ? 'bg-orange-100 text-orange-800'
                      : 'bg-red-100 text-red-800'
                  }
                >
                  {documentation.status === 'pending' && 'Pending Review'}
                  {documentation.status === 'approved' && 'Approved'}
                  {documentation.status === 'needs_revision' && 'Needs Revision'}
                  {documentation.status === 'flagged' && 'Flagged'}
                </Badge>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={onPrevious}>
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="icon" onClick={onNext}>
                  <ChevronRight className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="icon" onClick={onClose}>
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>

          {/* Three-Panel Layout */}
          <div className="flex h-full overflow-hidden">
            {/* Left Panel - Expected Care */}
            <div className="w-[30%] border-r overflow-y-auto p-6">
              <ExpectedCarePanel documentation={documentation} />
            </div>

            {/* Center Panel - Submitted Documentation */}
            <div className="w-[45%] border-r overflow-y-auto">
              <SubmittedDocPanel documentation={documentation} />
            </div>

            {/* Right Panel - Verification & Actions */}
            <div className="w-[25%] overflow-y-auto">
              <VerificationPanel
                documentation={documentation}
                onApprove={onApprove}
                onRequestRevision={() => setShowRevisionModal(true)}
                onFlag={() => setShowFlagModal(true)}
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modals */}
      <RevisionRequestModal
        open={showRevisionModal}
        onClose={() => setShowRevisionModal(false)}
        onSubmit={(request) => {
          onRequestRevision(documentation.id, request);
          setShowRevisionModal(false);
        }}
      />

      <FlagSupervisorModal
        open={showFlagModal}
        onClose={() => setShowFlagModal(false)}
        onSubmit={(flag) => {
          onFlag(documentation.id, flag);
          setShowFlagModal(false);
        }}
      />
    </>
  );
}
