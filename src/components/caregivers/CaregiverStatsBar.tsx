import { Card } from "@/components/ui/card";
import { Users, UserCheck, Clock, UserX, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface CaregiverStatsBarProps {
  onStatusFilter?: (status: string | null) => void;
}

export const CaregiverStatsBar = ({ onStatusFilter }: CaregiverStatsBarProps) => {
  const stats = [
    {
      label: "Total Caregivers",
      value: "18",
      icon: Users,
      color: "text-foreground",
      clickable: false,
    },
    {
      label: "Available Now",
      value: "12",
      icon: UserCheck,
      color: "text-green-600",
      badge: "green",
      clickable: true,
      filterValue: "Available",
    },
    {
      label: "On Active Visits",
      value: "4",
      icon: Clock,
      color: "text-blue-600",
      badge: "blue",
      clickable: true,
      filterValue: "On Visit",
    },
    {
      label: "Off Duty",
      value: "2",
      icon: UserX,
      color: "text-muted-foreground",
      badge: "gray",
      clickable: true,
      filterValue: "Off Duty",
    },
    {
      label: "Average Rating",
      value: "4.7",
      icon: Star,
      color: "text-yellow-600",
      suffix: "⭐",
      clickable: false,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
      {stats.map((stat) => (
        <Card
          key={stat.label}
          className={`p-6 ${stat.clickable ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}`}
          onClick={() => stat.clickable && onStatusFilter?.(stat.filterValue || null)}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
              <div className="flex items-center gap-2">
                <p className="text-2xl font-bold">
                  {stat.value}
                  {stat.suffix && <span className="ml-1">{stat.suffix}</span>}
                </p>
                {stat.badge && (
                  <Badge
                    variant={stat.badge === "green" ? "default" : "secondary"}
                    className={
                      stat.badge === "green"
                        ? "bg-green-100 text-green-700 hover:bg-green-200"
                        : stat.badge === "blue"
                        ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                        : "bg-muted text-muted-foreground"
                    }
                  >
                    {stat.clickable ? "Click to filter" : ""}
                  </Badge>
                )}
              </div>
            </div>
            <stat.icon className={`h-8 w-8 ${stat.color}`} />
          </div>
        </Card>
      ))}
    </div>
  );
};
