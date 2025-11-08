import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Checkbox } from '@/components/ui/checkbox';
import { VisitDocumentation, ReviewStatus } from '@/types/documentation-review';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { Search, Download, MoreVertical, AlertCircle, AlertTriangle } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ReviewQueueProps {
  documentation: VisitDocumentation[];
  statusFilter: ReviewStatus | 'all';
  onStatusFilterChange: (status: ReviewStatus | 'all') => void;
  onSelectDoc: (doc: VisitDocumentation) => void;
}

export function ReviewQueue({
  documentation,
  statusFilter,
  onStatusFilterChange,
  onSelectDoc,
}: ReviewQueueProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<'priority' | 'submitted' | 'patient'>('priority');

  const getPriorityIcon = (priority: string) => {
    if (priority === 'critical') return <AlertCircle className="w-5 h-5 text-destructive" />;
    if (priority === 'alert') return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
    return <div className="w-5 h-5 rounded-full bg-muted" />;
  };

  const getStatusBadge = (status: ReviewStatus) => {
    const variants = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      needs_revision: 'bg-orange-100 text-orange-800',
      flagged: 'bg-red-100 text-red-800',
    };

    const labels = {
      pending: 'Pending',
      approved: 'Approved',
      needs_revision: 'Needs Revision',
      flagged: 'Flagged',
    };

    return (
      <Badge className={cn('capitalize', variants[status])}>
        {labels[status]}
      </Badge>
    );
  };

  const getSubmittedTimeColor = (submittedAt: string) => {
    const hours = (Date.now() - new Date(submittedAt).getTime()) / (1000 * 60 * 60);
    if (hours < 2) return 'text-green-600';
    if (hours < 24) return 'text-yellow-600';
    return 'text-destructive';
  };

  const handleSelectAll = () => {
    if (selectedIds.length === documentation.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(documentation.map((d) => d.id));
    }
  };

  const handleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const filteredDocs = documentation.filter((doc) =>
    searchQuery
      ? doc.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.caregiver_name.toLowerCase().includes(searchQuery.toLowerCase())
      : true
  );

  const sortedDocs = [...filteredDocs].sort((a, b) => {
    if (sortField === 'priority') {
      const priorityOrder = { critical: 0, alert: 1, normal: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    if (sortField === 'submitted') {
      return new Date(a.submitted_at).getTime() - new Date(b.submitted_at).getTime();
    }
    return a.patient_name.localeCompare(b.patient_name);
  });

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex gap-2 flex-wrap">
          <Button
            variant={statusFilter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => onStatusFilterChange('all')}
          >
            All
          </Button>
          <Button
            variant={statusFilter === 'pending' ? 'default' : 'outline'}
            size="sm"
            onClick={() => onStatusFilterChange('pending')}
          >
            Pending
          </Button>
          <Button
            variant={statusFilter === 'approved' ? 'default' : 'outline'}
            size="sm"
            onClick={() => onStatusFilterChange('approved')}
          >
            Approved
          </Button>
          <Button
            variant={statusFilter === 'needs_revision' ? 'default' : 'outline'}
            size="sm"
            onClick={() => onStatusFilterChange('needs_revision')}
          >
            Needs Revision
          </Button>
          <Button
            variant={statusFilter === 'flagged' ? 'default' : 'outline'}
            size="sm"
            onClick={() => onStatusFilterChange('flagged')}
          >
            Flagged
          </Button>
        </div>

        <div className="flex gap-2 ml-auto">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search patients or caregivers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {selectedIds.length > 0 && (
            <Button variant="outline">
              Bulk Actions ({selectedIds.length})
            </Button>
          )}

          <Button variant="outline" size="icon">
            <Download className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Queue Table */}
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted">
            <tr>
              <th className="p-4 text-left w-12">
                <Checkbox
                  checked={selectedIds.length === documentation.length}
                  onCheckedChange={handleSelectAll}
                />
              </th>
              <th className="p-4 text-left w-12">Priority</th>
              <th className="p-4 text-left cursor-pointer" onClick={() => setSortField('patient')}>
                Patient Name
              </th>
              <th className="p-4 text-left">Caregiver</th>
              <th className="p-4 text-left">Visit Date/Time</th>
              <th className="p-4 text-left cursor-pointer" onClick={() => setSortField('submitted')}>
                Submitted
              </th>
              <th className="p-4 text-left">Status</th>
              <th className="p-4 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedDocs.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-8 text-center text-muted-foreground">
                  <div className="flex flex-col items-center gap-2">
                    <p className="text-lg">✓ All caught up!</p>
                    <p>No documentation pending review.</p>
                  </div>
                </td>
              </tr>
            ) : (
              sortedDocs.map((doc) => (
                <tr
                  key={doc.id}
                  className="border-t hover:bg-muted/50 cursor-pointer"
                  onClick={() => onSelectDoc(doc)}
                >
                  <td className="p-4" onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={selectedIds.includes(doc.id)}
                      onCheckedChange={() => handleSelectOne(doc.id)}
                    />
                  </td>
                  <td className="p-4">{getPriorityIcon(doc.priority)}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={doc.patient_photo} />
                        <AvatarFallback>{doc.patient_name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{doc.patient_name}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span>{doc.caregiver_name}</span>
                      <Badge variant="secondary" className="text-xs">
                        {doc.caregiver_credentials}
                      </Badge>
                    </div>
                  </td>
                  <td className="p-4">
                    <div>
                      <div className="font-medium">{new Date(doc.visit_date).toLocaleDateString()}</div>
                      <div className="text-sm text-muted-foreground">
                        {doc.visit_start_time} - {doc.visit_end_time}
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={getSubmittedTimeColor(doc.submitted_at)}>
                      {formatDistanceToNow(new Date(doc.submitted_at), { addSuffix: true })}
                    </span>
                  </td>
                  <td className="p-4">{getStatusBadge(doc.status)}</td>
                  <td className="p-4" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-2">
                      <Button size="sm">Review</Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-background">
                          <DropdownMenuItem>Quick Approve</DropdownMenuItem>
                          <DropdownMenuItem>Assign to Other Coordinator</DropdownMenuItem>
                          <DropdownMenuItem>View Patient History</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
