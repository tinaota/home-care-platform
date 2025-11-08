import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ReviewQueue } from '@/components/documentation-review/ReviewQueue';
import { ReviewModal } from '@/components/documentation-review/ReviewModal';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { VisitDocumentation, ReviewStatus, ReviewStats } from '@/types/documentation-review';
import { mockDocumentationData } from '@/data/mockDocumentationReview';

export default function DocumentationReview() {
  const [documentation, setDocumentation] = useState<VisitDocumentation[]>(mockDocumentationData);
  const [selectedDoc, setSelectedDoc] = useState<VisitDocumentation | null>(null);
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | 'all'>('pending');
  const [stats, setStats] = useState<ReviewStats>({
    pending: 0,
    approved_today: 0,
    revisions_requested: 0,
    flagged: 0,
  });

  useEffect(() => {
    calculateStats();
  }, [documentation]);

  const calculateStats = () => {
    const now = new Date();
    const today = now.toDateString();

    setStats({
      pending: documentation.filter((d) => d.status === 'pending').length,
      approved_today: documentation.filter(
        (d) => d.status === 'approved' && new Date(d.submitted_at).toDateString() === today
      ).length,
      revisions_requested: documentation.filter((d) => d.status === 'needs_revision').length,
      flagged: documentation.filter((d) => d.status === 'flagged').length,
    });
  };

  const handleSelectDoc = (doc: VisitDocumentation) => {
    setSelectedDoc(doc);
  };

  const handleCloseModal = () => {
    setSelectedDoc(null);
  };

  const handleApprove = (docId: string, notes?: string) => {
    setDocumentation((prev) =>
      prev.map((doc) =>
        doc.id === docId
          ? { ...doc, status: 'approved' as ReviewStatus, coordinator_notes: notes }
          : doc
      )
    );
    handleNextDoc();
  };

  const handleRequestRevision = (docId: string, request: any) => {
    setDocumentation((prev) =>
      prev.map((doc) =>
        doc.id === docId
          ? {
              ...doc,
              status: 'needs_revision' as ReviewStatus,
              revision_requests: [...(doc.revision_requests || []), request],
            }
          : doc
      )
    );
    handleNextDoc();
  };

  const handleFlag = (docId: string, flag: any) => {
    setDocumentation((prev) =>
      prev.map((doc) =>
        doc.id === docId
          ? {
              ...doc,
              status: 'flagged' as ReviewStatus,
              flags: [...(doc.flags || []), flag],
            }
          : doc
      )
    );
    handleNextDoc();
  };

  const handleNextDoc = () => {
    if (!selectedDoc) return;

    const filteredDocs = getFilteredDocumentation();
    const currentIndex = filteredDocs.findIndex((d) => d.id === selectedDoc.id);
    const nextIndex = currentIndex + 1;

    if (nextIndex < filteredDocs.length) {
      setSelectedDoc(filteredDocs[nextIndex]);
    } else {
      setSelectedDoc(null);
    }
  };

  const handlePreviousDoc = () => {
    if (!selectedDoc) return;

    const filteredDocs = getFilteredDocumentation();
    const currentIndex = filteredDocs.findIndex((d) => d.id === selectedDoc.id);
    const prevIndex = currentIndex - 1;

    if (prevIndex >= 0) {
      setSelectedDoc(filteredDocs[prevIndex]);
    }
  };

  const getFilteredDocumentation = () => {
    if (statusFilter === 'all') return documentation;
    return documentation.filter((d) => d.status === statusFilter);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Visit Documentation Review</h1>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Review</p>
                  <p className="text-3xl font-bold">{stats.pending}</p>
                </div>
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                  Pending
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Approved Today</p>
                  <p className="text-3xl font-bold">{stats.approved_today}</p>
                </div>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  Approved
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Revisions Requested</p>
                  <p className="text-3xl font-bold">{stats.revisions_requested}</p>
                </div>
                <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                  Revision
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Flagged</p>
                  <p className="text-3xl font-bold">{stats.flagged}</p>
                </div>
                <Badge variant="destructive">Flagged</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Review Queue */}
        <ReviewQueue
          documentation={getFilteredDocumentation()}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          onSelectDoc={handleSelectDoc}
        />

        {/* Review Modal */}
        {selectedDoc && (
          <ReviewModal
            documentation={selectedDoc}
            onClose={handleCloseModal}
            onApprove={handleApprove}
            onRequestRevision={handleRequestRevision}
            onFlag={handleFlag}
            onNext={handleNextDoc}
            onPrevious={handlePreviousDoc}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
