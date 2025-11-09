import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Users, Calendar, Star, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { Caregiver } from "@/data/mockCaregiversData";
import { useNavigate } from "react-router-dom";

interface CaregiverCardProps {
  caregiver: Caregiver;
}

export const CaregiverCard = ({ caregiver }: CaregiverCardProps) => {
  const navigate = useNavigate();

  const getStatusBadge = () => {
    switch (caregiver.availability.status) {
      case 'Available':
        return <Badge className="bg-green-100 text-green-700">Available</Badge>;
      case 'On Visit':
        return (
          <Badge className="bg-blue-100 text-blue-700">
            On Visit - Returns {caregiver.availability.returnsAt}
          </Badge>
        );
      case 'Off Duty':
        return <Badge variant="secondary">Off Duty</Badge>;
      case 'On Leave':
        return <Badge variant="secondary">On Leave</Badge>;
      default:
        return null;
    }
  };

  const getExpiringCerts = () => {
    return caregiver.certifications.filter(cert => cert.status === 'Expiring Soon');
  };

  const expiringCerts = getExpiringCerts();
  const daysUntilExpiry = expiringCerts.length > 0
    ? Math.ceil((expiringCerts[0].expirationDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex flex-col items-center mb-4">
          <div className="relative mb-3">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="text-lg">{caregiver.initials}</AvatarFallback>
            </Avatar>
            {caregiver.isOnline && (
              <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-background" />
            )}
          </div>
          <div className="absolute top-6 right-6">
            {getStatusBadge()}
          </div>
          <div className="absolute top-6 left-6">
            <Badge className="bg-blue-100 text-blue-700">{caregiver.employment.jobTitle}</Badge>
          </div>
          <h3 className="text-lg font-bold text-center">{caregiver.fullName}</h3>
          <p className="text-sm text-muted-foreground">{caregiver.employeeId}</p>
          <div className="flex gap-4 text-sm text-muted-foreground mt-1">
            <span>{caregiver.experience} years</span>
            <span>•</span>
            <span>Hired {caregiver.employment.hireDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Patients</p>
              <p className="font-semibold">{caregiver.assignedPatients}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Visits/Week</p>
              <p className="font-semibold">{caregiver.visitsThisWeek}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-yellow-500" />
            <div>
              <p className="text-xs text-muted-foreground">Rating</p>
              <p className="font-semibold">{caregiver.performance.rating}/5.0</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <div>
              <p className="text-xs text-muted-foreground">On-Time</p>
              <p className="font-semibold">{caregiver.performance.onTimeRate}%</p>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <p className="text-xs text-muted-foreground mb-2">Skills</p>
          <div className="flex flex-wrap gap-2">
            {caregiver.skills.slice(0, 3).map((skill, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {skill}
              </Badge>
            ))}
            {caregiver.skills.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{caregiver.skills.length - 3} more
              </Badge>
            )}
          </div>
        </div>

        <div className="mb-4">
          <p className="text-xs text-muted-foreground mb-2">Weekly Schedule</p>
          <div className="flex gap-1 justify-center">
            {['M', 'T', 'W', 'T', 'F'].map((day, index) => {
              const hasSchedule = caregiver.schedule.regularHours.some(
                (h) => h.day === ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'][index] && h.hours !== 'Off'
              );
              return (
                <div
                  key={index}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                    hasSchedule ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {day}
                </div>
              );
            })}
          </div>
        </div>

        {expiringCerts.length > 0 && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5" />
              <div className="flex-1">
                <p className="text-xs font-medium text-yellow-800">
                  {expiringCerts[0].type} expires in {daysUntilExpiry} days
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Button
            className="w-full"
            onClick={() => navigate(`/caregivers/${caregiver.id}`)}
          >
            View Profile
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1">
              <Calendar className="h-4 w-4 mr-1" />
              Assign
            </Button>
            <Button variant="outline" size="sm" className="flex-1">
              <Clock className="h-4 w-4 mr-1" />
              Message
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
