import { Card } from "@/components/ui/card";
import { Users, UserCheck, Clock, UserX, Star } from "lucide-react";

export const CaregiverStatsBar = () => {
  const stats = [
    {
      label: "Total Caregivers",
      value: "7",
      icon: Users,
      color: "text-foreground",
    },
    {
      label: "Available Now",
      value: "4",
      icon: UserCheck,
      color: "text-green-600",
    },
    {
      label: "On Active Visits",
      value: "2",
      icon: Clock,
      color: "text-blue-600",
    },
    {
      label: "Off Duty",
      value: "1",
      icon: UserX,
      color: "text-muted-foreground",
    },
    {
      label: "Average Rating",
      value: "4.7",
      icon: Star,
      color: "text-yellow-600",
      suffix: "⭐",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
              <p className="text-2xl font-bold">
                {stat.value}
                {stat.suffix && <span className="ml-1">{stat.suffix}</span>}
              </p>
            </div>
            <stat.icon className={`h-8 w-8 ${stat.color}`} />
          </div>
        </Card>
      ))}
    </div>
  );
};
