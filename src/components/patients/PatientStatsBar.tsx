import React from 'react';
import { Card } from '@/components/ui/card';
import { Users, UserCheck, Clock, UserX } from 'lucide-react';

interface PatientStatsBarProps {
  stats: {
    total: number;
    active: number;
    pending: number;
    discharged: number;
  };
  onFilterChange: (status: string) => void;
  activeFilter: string;
}

export function PatientStatsBar({ stats, onFilterChange, activeFilter }: PatientStatsBarProps) {
  const statCards = [
    {
      label: 'Total Patients',
      value: stats.total,
      icon: Users,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      filter: 'all',
    },
    {
      label: 'Active',
      value: stats.active,
      icon: UserCheck,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      filter: 'active',
    },
    {
      label: 'Pending Admission',
      value: stats.pending,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      filter: 'pending',
    },
    {
      label: 'Discharged',
      value: stats.discharged,
      icon: UserX,
      color: 'text-muted-foreground',
      bgColor: 'bg-muted',
      filter: 'discharged',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {statCards.map((stat) => {
        const Icon = stat.icon;
        const isActive = activeFilter === stat.filter;
        
        return (
          <Card
            key={stat.label}
            className={`p-6 cursor-pointer transition-all hover:shadow-lg ${
              isActive ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => onFilterChange(stat.filter)}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                <p className="text-3xl font-bold">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-full ${stat.bgColor}`}>
                <Icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
