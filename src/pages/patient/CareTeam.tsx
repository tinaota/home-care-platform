import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { User, Phone, Mail, Calendar, Clock } from 'lucide-react';

interface CareTeamMember {
  id: string;
  full_name: string;
  email: string;
  role: string;
  upcoming_visits: number;
  last_visit: string | null;
}

export default function CareTeam() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [careTeam, setCareTeam] = useState<CareTeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCareTeam();
  }, []);

  const fetchCareTeam = async () => {
    try {
      setLoading(true);

      // First get the patient record
      const { data: patientData, error: patientError } = await supabase
        .from('patients')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (patientError) throw patientError;

      // Get caregivers who have visits with this patient
      const { data: visits, error: visitsError } = await supabase
        .from('visits')
        .select(`
          caregiver_id,
          scheduled_start,
          actual_end,
          profiles!visits_caregiver_id_fkey (
            id,
            full_name,
            email,
            user_roles (role)
          )
        `)
        .eq('patient_id', patientData.id)
        .not('caregiver_id', 'is', null)
        .order('scheduled_start', { ascending: false });

      if (visitsError) throw visitsError;

      // Process data to get unique caregivers with stats
      const caregiverMap = new Map<string, CareTeamMember>();

      visits?.forEach((visit: any) => {
        const caregiver = visit.profiles;
        if (!caregiver) return;

        const caregiverId = caregiver.id;
        const now = new Date();
        const scheduledDate = new Date(visit.scheduled_start);
        const isUpcoming = scheduledDate > now && !visit.actual_end;

        if (caregiverMap.has(caregiverId)) {
          const existing = caregiverMap.get(caregiverId)!;
          if (isUpcoming) {
            existing.upcoming_visits++;
          }
          if (visit.actual_end && (!existing.last_visit || visit.actual_end > existing.last_visit)) {
            existing.last_visit = visit.actual_end;
          }
        } else {
          caregiverMap.set(caregiverId, {
            id: caregiverId,
            full_name: caregiver.full_name,
            email: caregiver.email,
            role: caregiver.user_roles?.[0]?.role || 'caregiver',
            upcoming_visits: isUpcoming ? 1 : 0,
            last_visit: visit.actual_end || null,
          });
        }
      });

      setCareTeam(Array.from(caregiverMap.values()));
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to fetch care team',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Care Team</h1>
          <p className="text-muted-foreground mt-2">
            Meet the caregivers dedicated to your health and wellbeing
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading your care team...</div>
        ) : careTeam.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No Care Team Members Yet</h3>
                <p className="text-muted-foreground">
                  Your care team members will appear here once visits are scheduled
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {careTeam.map((member) => (
              <Card key={member.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start gap-4">
                    <Avatar className="h-16 w-16">
                      <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                        {getInitials(member.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <CardTitle className="text-xl">{member.full_name}</CardTitle>
                      <CardDescription className="mt-1">
                        <Badge variant="secondary" className="capitalize">
                          {member.role}
                        </Badge>
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="text-foreground">{member.email}</span>
                    </div>

                    {member.upcoming_visits > 0 && (
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-foreground">
                          {member.upcoming_visits} upcoming {member.upcoming_visits === 1 ? 'visit' : 'visits'}
                        </span>
                      </div>
                    )}

                    {member.last_visit && (
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">
                          Last visit: {new Date(member.last_visit).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
