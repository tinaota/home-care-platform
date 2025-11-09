import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Star, MoreHorizontal } from "lucide-react";
import { Caregiver } from "@/data/mockCaregiversData";
import { useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CaregiverTableProps {
  caregivers: Caregiver[];
  selectedCaregivers: string[];
  onSelectCaregiver: (id: string) => void;
  onSelectAll: (selected: boolean) => void;
}

export const CaregiverTable = ({
  caregivers,
  selectedCaregivers,
  onSelectCaregiver,
  onSelectAll,
}: CaregiverTableProps) => {
  const navigate = useNavigate();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Available':
        return <Badge className="bg-green-100 text-green-700">Available</Badge>;
      case 'On Visit':
        return <Badge className="bg-blue-100 text-blue-700">On Visit</Badge>;
      case 'Off Duty':
        return <Badge variant="secondary">Off Duty</Badge>;
      case 'On Leave':
        return <Badge variant="secondary">On Leave</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">
              <Checkbox
                checked={selectedCaregivers.length === caregivers.length}
                onCheckedChange={onSelectAll}
              />
            </TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Caregiver</TableHead>
            <TableHead>Credentials</TableHead>
            <TableHead>Availability</TableHead>
            <TableHead className="text-center">Patients</TableHead>
            <TableHead className="text-center">Visits</TableHead>
            <TableHead className="text-center">Rating</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {caregivers.map((caregiver) => (
            <TableRow key={caregiver.id}>
              <TableCell>
                <Checkbox
                  checked={selectedCaregivers.includes(caregiver.id)}
                  onCheckedChange={() => onSelectCaregiver(caregiver.id)}
                />
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      caregiver.isOnline ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                  />
                  {getStatusBadge(caregiver.availability.status)}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>{caregiver.initials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{caregiver.fullName}</p>
                    <p className="text-sm text-muted-foreground">{caregiver.employeeId}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge className="bg-blue-100 text-blue-700">
                  {caregiver.employment.jobTitle}
                </Badge>
              </TableCell>
              <TableCell>
                {caregiver.availability.status === 'On Visit' && caregiver.availability.returnsAt
                  ? `Returns ${caregiver.availability.returnsAt}`
                  : caregiver.availability.status}
              </TableCell>
              <TableCell className="text-center">{caregiver.assignedPatients}</TableCell>
              <TableCell className="text-center">{caregiver.visitsThisWeek}</TableCell>
              <TableCell className="text-center">
                <div className="flex items-center justify-center gap-1">
                  <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                  <span className="font-medium">{caregiver.performance.rating}</span>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => navigate(`/caregivers/${caregiver.id}`)}>
                      View Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem>View Schedule</DropdownMenuItem>
                    <DropdownMenuItem>Assign Patient</DropdownMenuItem>
                    <DropdownMenuItem>Send Message</DropdownMenuItem>
                    <DropdownMenuItem>View Performance</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
