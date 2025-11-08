import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Search } from 'lucide-react';
import { Caregiver } from '@/types/schedule';
import { cn } from '@/lib/utils';

interface CaregiverAvailabilityProps {
  caregivers: Caregiver[];
  onSelectCaregiver?: (caregiverId: string | null) => void;
}

export function CaregiverAvailability({ caregivers, onSelectCaregiver }: CaregiverAvailabilityProps) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filteredCaregivers = caregivers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (id: string) => {
    const newId = selectedId === id ? null : id;
    setSelectedId(newId);
    onSelectCaregiver?.(newId);
  };

  const getStatusColor = (status: Caregiver['status']) => {
    switch (status) {
      case 'available':
        return 'bg-success';
      case 'on-visit':
        return 'bg-primary';
      case 'off-duty':
        return 'bg-muted-foreground';
    }
  };

  const getStatusText = (caregiver: Caregiver) => {
    switch (caregiver.status) {
      case 'available':
        return 'Available';
      case 'on-visit':
        return `With ${caregiver.currentPatient}`;
      case 'off-duty':
        return 'Off Duty';
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b">
        <h3 className="font-semibold mb-3">Caregiver Availability</h3>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search caregivers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {filteredCaregivers.map((caregiver) => (
          <div
            key={caregiver.id}
            onClick={() => handleSelect(caregiver.id)}
            className={cn(
              'p-3 rounded-lg border cursor-pointer transition-colors hover:bg-accent',
              selectedId === caregiver.id && 'bg-accent border-primary'
            )}
          >
            <div className="flex items-start gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-secondary/20">
                  {caregiver.initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{caregiver.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className={cn('h-2 w-2 rounded-full', getStatusColor(caregiver.status))} />
                  <span className="text-xs text-muted-foreground">
                    {getStatusText(caregiver)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
