import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { PatientInfo } from '@/types/caregiver';
import { VisitDocumentation, Task, TaskStatus } from '@/types/documentation';
import { Check, X, Ban, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TasksTabProps {
  patient: PatientInfo;
  documentation: VisitDocumentation;
  setDocumentation: (doc: VisitDocumentation | ((prev: VisitDocumentation) => VisitDocumentation)) => void;
}

export function TasksTab({ patient, documentation, setDocumentation }: TasksTabProps) {
  const [expandedCategories, setExpandedCategories] = useState<string[]>([
    'personalCare',
    'medication',
    'nutrition',
    'housekeeping',
    'other'
  ]);

  const categories = [
    {
      id: 'personalCare',
      name: 'Personal Care',
      tasks: [
        { name: 'Bathing assistance', description: 'Assist patient with shower or bath' },
        { name: 'Dressing assistance', description: 'Help patient get dressed' },
        { name: 'Grooming (hair, teeth, nails)', description: 'Assist with personal grooming' },
        { name: 'Toileting assistance', description: 'Provide toileting support' },
        { name: 'Transfer assistance', description: 'Help with bed, chair transfers' }
      ]
    },
    {
      id: 'medication',
      name: 'Medication Administration',
      tasks: [
        { name: 'Administer morning medications', description: 'Give medications as prescribed' },
        { name: 'Observe medication side effects', description: 'Monitor for adverse reactions' },
        { name: 'Assist with medication reminders', description: 'Remind patient to take meds' }
      ]
    },
    {
      id: 'nutrition',
      name: 'Nutrition',
      tasks: [
        { name: 'Prepare breakfast', description: 'Prepare and serve meal' },
        { name: 'Assist with eating/feeding', description: 'Help patient eat' },
        { name: 'Provide water/hydration', description: 'Ensure adequate fluid intake' },
        { name: 'Clean up after meal', description: 'Dishes and kitchen cleanup' }
      ]
    },
    {
      id: 'housekeeping',
      name: 'Light Housekeeping',
      tasks: [
        { name: 'Tidy living area', description: 'Organize living spaces' },
        { name: 'Wash dishes', description: 'Clean dishes and utensils' },
        { name: 'Take out trash', description: 'Empty trash bins' },
        { name: 'Change bed linens', description: 'Replace bedding' }
      ]
    },
    {
      id: 'other',
      name: 'Other Activities',
      tasks: [
        { name: 'Companionship/conversation', description: 'Social interaction' },
        { name: 'Light exercise/walking', description: 'Physical activity' },
        { name: 'Recreational activities', description: 'Hobbies and entertainment' }
      ]
    }
  ];

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const getTask = (taskName: string) => {
    return documentation.tasks.find(t => t.name === taskName);
  };

  const updateTaskStatus = (taskName: string, category: string, status: TaskStatus) => {
    setDocumentation(prev => {
      const existingTask = prev.tasks.find(t => t.name === taskName);
      
      if (existingTask) {
        return {
          ...prev,
          tasks: prev.tasks.map(t =>
            t.name === taskName
              ? { ...t, status, completedAt: status !== 'pending' ? new Date() : undefined }
              : t
          )
        };
      } else {
        return {
          ...prev,
          tasks: [
            ...prev.tasks,
            {
              id: `${category}-${taskName}`,
              name: taskName,
              description: '',
              category,
              status,
              completedAt: status !== 'pending' ? new Date() : undefined
            }
          ]
        };
      }
    });
  };

  const updateTaskNote = (taskName: string, note: string) => {
    setDocumentation(prev => ({
      ...prev,
      tasks: prev.tasks.map(t =>
        t.name === taskName ? { ...t, note } : t
      )
    }));
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'completed': return 'bg-success/10 border-success';
      case 'refused': return 'bg-warning/10 border-warning';
      case 'unable': return 'bg-destructive/10 border-destructive';
      default: return 'bg-background border-border';
    }
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Care Tasks Checklist</h2>
      </div>

      {categories.map(category => {
        const isExpanded = expandedCategories.includes(category.id);
        const categoryTasks = documentation.tasks.filter(t => t.category === category.id);
        const completedCount = categoryTasks.filter(t => t.status !== 'pending').length;

        return (
          <Card key={category.id} className="overflow-hidden">
            <button
              onClick={() => toggleCategory(category.id)}
              className="w-full flex items-center justify-between p-6 text-left hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-semibold">{category.name}</h3>
                {completedCount > 0 && (
                  <Badge variant="secondary">
                    {completedCount} / {category.tasks.length}
                  </Badge>
                )}
              </div>
              {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
            </button>

            {isExpanded && (
              <div className="px-6 pb-6 space-y-3">
                {category.tasks.map((task, index) => {
                  const taskData = getTask(task.name);
                  const status = taskData?.status || 'pending';
                  const needsNote = status === 'refused' || status === 'unable';

                  return (
                    <div
                      key={index}
                      className={cn(
                        "border rounded-lg p-4 transition-all",
                        getStatusColor(status)
                      )}
                    >
                      <div className="flex items-start gap-4">
                        <Checkbox
                          checked={status !== 'pending'}
                          onCheckedChange={() => {
                            if (status === 'pending') {
                              updateTaskStatus(task.name, category.id, 'completed');
                            } else {
                              updateTaskStatus(task.name, category.id, 'pending');
                            }
                          }}
                          className="mt-1"
                        />

                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="font-medium">{task.name}</p>
                              <p className="text-sm text-muted-foreground">{task.description}</p>
                              {taskData?.completedAt && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  {status === 'completed' ? 'Completed' : status === 'refused' ? 'Refused' : 'Unable'} at{' '}
                                  {taskData.completedAt.toLocaleTimeString()}
                                </p>
                              )}
                            </div>

                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant={status === 'completed' ? 'default' : 'outline'}
                                onClick={() => updateTaskStatus(task.name, category.id, 'completed')}
                                className={status === 'completed' ? 'bg-success hover:bg-success/90' : ''}
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant={status === 'refused' ? 'default' : 'outline'}
                                onClick={() => updateTaskStatus(task.name, category.id, 'refused')}
                                className={status === 'refused' ? 'bg-warning hover:bg-warning/90' : ''}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant={status === 'unable' ? 'default' : 'outline'}
                                onClick={() => updateTaskStatus(task.name, category.id, 'unable')}
                                className={status === 'unable' ? 'bg-destructive hover:bg-destructive/90' : ''}
                              >
                                <Ban className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>

                          {needsNote && (
                            <div className="mt-3">
                              <Textarea
                                placeholder={`Why was this task ${status === 'refused' ? 'refused' : 'unable to be completed'}?`}
                                value={taskData?.note || ''}
                                onChange={(e) => updateTaskNote(task.name, e.target.value)}
                                className="text-sm"
                                rows={2}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
