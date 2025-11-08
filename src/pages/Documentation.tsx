import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { mockCaregiverVisits, mockCaregiverPatients } from '@/data/mockCaregiverData';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Search, FileText, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Documentation() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('pending');

  // Filter visits by documentation status
  const pendingVisits = mockCaregiverVisits.filter(
    v => v.status === 'checked-in' || (v.status === 'upcoming' && new Date() >= v.date)
  );
  const completedVisits = mockCaregiverVisits.filter(v => v.status === 'completed');

  const getFilteredVisits = (visits: typeof mockCaregiverVisits) => {
    if (!searchQuery.trim()) return visits;
    
    return visits.filter(visit => {
      const patient = mockCaregiverPatients.find(p => p.id === visit.patientId);
      return patient?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
             visit.visitType.toLowerCase().includes(searchQuery.toLowerCase());
    });
  };

  const VisitDocCard = ({ visit }: { visit: typeof mockCaregiverVisits[0] }) => {
    const patient = mockCaregiverPatients.find(p => p.id === visit.patientId);
    if (!patient) return null;

    const isPending = visit.status !== 'completed';

    return (
      <Card className={cn(
        "p-6 hover:shadow-md transition-shadow cursor-pointer",
        isPending && "border-l-4 border-l-warning"
      )}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4 flex-1">
            <Avatar className="h-12 w-12">
              <AvatarImage src={patient.photo} />
              <AvatarFallback>{patient.initials}</AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-lg">{patient.name}</h3>
                {isPending ? (
                  <Badge variant="outline" className="bg-warning/10 text-warning border-warning">
                    <Clock className="h-3 w-3 mr-1" />
                    Pending
                  </Badge>
                ) : (
                  <Badge className="bg-success">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Completed
                  </Badge>
                )}
              </div>

              <div className="space-y-1 text-sm text-muted-foreground">
                <p>{visit.visitType}</p>
                <p>
                  {visit.date.toLocaleDateString()} • {visit.startTime} - {visit.endTime}
                </p>
                {visit.checkInTime && (
                  <p className="text-xs">
                    Checked in at {visit.checkInTime.toLocaleTimeString()}
                  </p>
                )}
              </div>

              {isPending && (
                <div className="mt-3 flex items-center gap-2 text-sm text-warning">
                  <AlertCircle className="h-4 w-4" />
                  <span>Documentation required</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {isPending ? (
              <>
                <Button
                  onClick={() => navigate(`/visit/${visit.id}/documentation`)}
                  size="sm"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Document Visit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/visit/${visit.id}`)}
                >
                  View Details
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/visit/${visit.id}`)}
                >
                  View Documentation
                </Button>
              </>
            )}
          </div>
        </div>
      </Card>
    );
  };

  const filteredPending = getFilteredVisits(pendingVisits);
  const filteredCompleted = getFilteredVisits(completedVisits);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold mb-2">Visit Documentation</h1>
          <p className="text-muted-foreground">
            Manage and review visit documentation
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Pending Documentation</p>
                <p className="text-3xl font-bold text-warning">{pendingVisits.length}</p>
              </div>
              <Clock className="h-8 w-8 text-warning" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Completed Today</p>
                <p className="text-3xl font-bold text-success">{completedVisits.length}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-success" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Visits</p>
                <p className="text-3xl font-bold">{mockCaregiverVisits.length}</p>
              </div>
              <FileText className="h-8 w-8 text-primary" />
            </div>
          </Card>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by patient name or visit type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full md:w-auto grid-cols-2">
            <TabsTrigger value="pending" className="relative">
              Pending Documentation
              {pendingVisits.length > 0 && (
                <Badge className="ml-2 bg-warning text-warning-foreground">
                  {pendingVisits.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="completed">
              Completed
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-4 mt-6">
            {filteredPending.length > 0 ? (
              filteredPending.map(visit => (
                <VisitDocCard key={visit.id} visit={visit} />
              ))
            ) : (
              <Card className="p-12 text-center">
                <CheckCircle className="h-12 w-12 text-success mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">All caught up!</h3>
                <p className="text-muted-foreground">
                  No visits requiring documentation at this time
                </p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-4 mt-6">
            {filteredCompleted.length > 0 ? (
              filteredCompleted.map(visit => (
                <VisitDocCard key={visit.id} visit={visit} />
              ))
            ) : (
              <Card className="p-12 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No completed visits</h3>
                <p className="text-muted-foreground">
                  {searchQuery
                    ? 'No results found for your search'
                    : 'Completed visit documentation will appear here'}
                </p>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
