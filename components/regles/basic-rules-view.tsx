'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useRules } from '@/context/rules-context';
import { Save, Clock, Calendar, Gauge, Heart, Layers } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { RuleSet } from '@/types/rules';

// Add proper type definition for your schedule object
type TimeBlock = {
  id: string;
  startTime: string;
  endTime: string;
};

type DaySchedule = {
  available: boolean;
  timeBlocks: TimeBlock[];
};

// Use this type with index signature
type WeekSchedule = {
  [day: string]: DaySchedule;
};

interface BasicRulesViewProps {
  ruleSet?: RuleSet | null;
  onSave?: (data: any) => void;
  formRef?: React.RefObject<HTMLFormElement>;
}

export function BasicRulesView({
  ruleSet,
  onSave,
  formRef,
}: BasicRulesViewProps) {
  const {
    activeRuleSet,
    updateGeneralConstraints,
    updateAvailability,
    updateWorkload,
    updatePreferences,
    updateOverlapping,
  } = useRules();

  // Default values for all settings
  const defaultGeneralConstraints = {
    allowOverrides: false,
    respectHolidays: false,
    autoAdjustWorkload: false,
    prioritizeDeadlines: false,
  };

  const defaultAvailability = {
    Monday: {
      available: false,
      timeBlocks: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
    },
    Tuesday: {
      available: false,
      timeBlocks: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
    },
    Wednesday: {
      available: false,
      timeBlocks: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
    },
    Thursday: {
      available: false,
      timeBlocks: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
    },
    Friday: {
      available: false,
      timeBlocks: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
    },
    Saturday: {
      available: false,
      timeBlocks: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
    },
    Sunday: {
      available: false,
      timeBlocks: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
    },
  };

  const defaultWorkload = {
    maxEventsPerDay: 0,
    minGapBetweenEvents: 0,
    maxConsecutiveHours: 0,
    maxHoursPerWeek: 0,
    stressLevel: 0,
  };

  const defaultPreferences = {
    preferredDays: {
      monday: false,
      tuesday: false,
      wednesday: false,
      thursday: false,
      friday: false,
      saturday: false,
      sunday: false,
    },
    preferredTimeOfDay: 'no-preference',
    lunchBreak: {
      enabled: false,
      startTime: '12:00',
      endTime: '13:00',
    },
    focusTime: {
      enabled: false,
      startTime: '09:00',
      endTime: '11:00',
    },
  };

  const defaultOverlapping = {
    allowOverlapping: false,
    overlapStrategy: 'priority',
    maxRecurrences: 'unlimited',
    limitConsecutiveRecurrences: false,
    maxConsecutiveRecurrences: '3',
  };

  // Local state for all settings
  const [generalConstraints, setGeneralConstraints] = useState(
    activeRuleSet?.rules.generalConstraints || defaultGeneralConstraints,
  );

  const [availability, setAvailability] = useState<WeekSchedule>(
    activeRuleSet?.rules.availability || defaultAvailability,
  );

  const [workload, setWorkload] = useState(
    activeRuleSet?.rules.workload || defaultWorkload,
  );

  const [preferences, setPreferences] = useState(
    activeRuleSet?.rules.preferences || defaultPreferences,
  );

  const [overlapping, setOverlapping] = useState(
    activeRuleSet?.rules.overlapping || defaultOverlapping,
  );

  // Use the name from ruleSet (which now comes from the modal)
  const [name, setName] = useState(ruleSet?.name || '');
  const [allowOverrides, setAllowOverrides] = useState(
    ruleSet?.allowOverrides || false,
  );
  const [respectHolidays, setRespectHolidays] = useState(
    ruleSet?.respectHolidays || false,
  );
  const [autoAdjustWorkload, setAutoAdjustWorkload] = useState(
    ruleSet?.autoAdjustWorkload || false,
  );
  const [prioritizeDeadlines, setPrioritizeDeadlines] = useState(
    ruleSet?.prioritizeDeadlines || false,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Update local state when active rule set changes
  useEffect(() => {
    if (activeRuleSet) {
      setGeneralConstraints(activeRuleSet.rules.generalConstraints);
      setAvailability(activeRuleSet.rules.availability);
      setWorkload(activeRuleSet.rules.workload);
      setPreferences(activeRuleSet.rules.preferences);
      setOverlapping(activeRuleSet.rules.overlapping);
    } else {
      setGeneralConstraints(defaultGeneralConstraints);
      setAvailability(defaultAvailability);
      setWorkload(defaultWorkload);
      setPreferences(defaultPreferences);
      setOverlapping(defaultOverlapping);
    }
  }, [activeRuleSet]);

  // Update name when ruleSet changes
  useEffect(() => {
    if (ruleSet) {
      setName(ruleSet.name || '');
      setAllowOverrides(ruleSet.allowOverrides || false);
      setRespectHolidays(ruleSet.respectHolidays || false);
      setAutoAdjustWorkload(ruleSet.autoAdjustWorkload || false);
      setPrioritizeDeadlines(ruleSet.prioritizeDeadlines || false);
    }
  }, [ruleSet]);

  // Handle toggle for general constraints
  const handleGeneralToggle = (key: keyof typeof generalConstraints) => {
    setGeneralConstraints((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Handle toggle for availability
  const handleAvailabilityToggle = (day: string) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: {
        ...prev[day as keyof typeof prev],
        available: !prev[day as keyof typeof prev].available,
      },
    }));
  };

  // Handle workload changes
  const handleWorkloadChange = (key: keyof typeof workload, value: number) => {
    setWorkload((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Handle preferences changes
  const handlePreferredTimeChange = (value: string) => {
    setPreferences((prev) => ({
      ...prev,
      preferredTimeOfDay: value,
    }));
  };

  const handleLunchBreakToggle = () => {
    setPreferences((prev) => ({
      ...prev,
      lunchBreak: {
        ...prev.lunchBreak,
        enabled: !prev.lunchBreak.enabled,
      },
    }));
  };

  const handleFocusTimeToggle = () => {
    setPreferences((prev) => ({
      ...prev,
      focusTime: {
        ...prev.focusTime,
        enabled: !prev.focusTime.enabled,
      },
    }));
  };

  // Handle overlapping changes
  const handleOverlappingToggle = () => {
    setOverlapping((prev) => ({
      ...prev,
      allowOverlapping: !prev.allowOverlapping,
    }));
  };

  const handleMaxRecurrencesChange = (value: string) => {
    setOverlapping((prev) => ({
      ...prev,
      maxRecurrences: value,
    }));
  };

  // Save all changes
  const handleSaveAll = () => {
    if (!activeRuleSet) return;

    updateGeneralConstraints(generalConstraints);
    updateAvailability(availability);
    updateWorkload(workload);
    updatePreferences(preferences);
    updateOverlapping(overlapping);
  };

  // Check if any changes have been made
  const hasChanges =
    activeRuleSet &&
    (JSON.stringify(generalConstraints) !==
      JSON.stringify(activeRuleSet.rules.generalConstraints) ||
      JSON.stringify(availability) !==
        JSON.stringify(activeRuleSet.rules.availability) ||
      JSON.stringify(workload) !==
        JSON.stringify(activeRuleSet.rules.workload) ||
      JSON.stringify(preferences) !==
        JSON.stringify(activeRuleSet.rules.preferences) ||
      JSON.stringify(overlapping) !==
        JSON.stringify(activeRuleSet.rules.overlapping));

  // Fix the updateStartTime function to properly define the 'day' parameter
  const updateStartTime = (day: string, newTime: string) => {
    setAvailability((prev) => {
      const updated = { ...prev };
      if (updated[day]?.timeBlocks.length > 0) {
        updated[day].timeBlocks[0].startTime = newTime;
      } else {
        // If no time blocks exist, create one
        updated[day].timeBlocks = [
          { id: '1', startTime: newTime, endTime: '17:00' },
        ];
      }
      return updated;
    });
  };

  // Fix the updateEndTime function similarly
  const updateEndTime = (day: string, newTime: string) => {
    setAvailability((prev) => {
      const updated = { ...prev };
      if (updated[day]?.timeBlocks.length > 0) {
        updated[day].timeBlocks[0].endTime = newTime;
      } else {
        // If no time blocks exist, create one
        updated[day].timeBlocks = [
          { id: '1', startTime: '09:00', endTime: newTime },
        ];
      }
      return updated;
    });
  };

  // Traduire les jours de la semaine
  const dayTranslations = {
    Monday: 'Lundi',
    Tuesday: 'Mardi',
    Wednesday: 'Mercredi',
    Thursday: 'Jeudi',
    Friday: 'Vendredi',
    Saturday: 'Samedi',
    Sunday: 'Dimanche',
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const data = {
        name,
        allowOverrides: generalConstraints.allowOverrides,
        respectHolidays: generalConstraints.respectHolidays,
        autoAdjustWorkload: generalConstraints.autoAdjustWorkload,
        prioritizeDeadlines: generalConstraints.prioritizeDeadlines,
        // Add other fields with default values
        maxEventsPerDay: workload.maxEventsPerDay,
        minGapBetweenEvents: workload.minGapBetweenEvents,
        maxConsecutiveHours: workload.maxConsecutiveHours,
        maxHoursPerWeek: workload.maxHoursPerWeek,
        stressLevel: workload.stressLevel,
        preferredTimeOfDay: preferences.preferredTimeOfDay,
        lunchBreakEnabled: preferences.lunchBreak.enabled,
        lunchBreakStart: preferences.lunchBreak.startTime,
        lunchBreakEnd: preferences.lunchBreak.endTime,
        focusTimeEnabled: preferences.focusTime.enabled,
        focusTimeStart: preferences.focusTime.startTime,
        focusTimeEnd: preferences.focusTime.endTime,
        allowOverlapping: overlapping.allowOverlapping,
        overlapStrategy: overlapping.overlapStrategy,
        maxRecurrences: overlapping.maxRecurrences,
        limitConsecutiveRecurrences: overlapping.limitConsecutiveRecurrences,
        maxConsecutiveRecurrences: overlapping.maxConsecutiveRecurrences,
        preferredDays: [],
        timeBlocks: [],
      };

      if (onSave) {
        await onSave(data);
      }
    } catch (error) {
      console.error('Error saving rule set:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Règles de Planification</CardTitle>
        <CardDescription>
          Configurez vos préférences de planification en un seul endroit
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          style={{ margin: 0, padding: 0 }}
        >
          {/* General Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-medium">Paramètres Généraux</h3>
            </div>
            <Separator />

            <div className="space-y-4">
              <div className="flex items-center justify-between pt-4">
                <Label htmlFor="allowOverrides" className="text-base">
                  Autoriser les dérogations
                </Label>
                <Switch
                  id="allowOverrides"
                  checked={allowOverrides}
                  onCheckedChange={setAllowOverrides}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="respectHolidays" className="text-base">
                  Respecter les jours fériés
                </Label>
                <Switch
                  id="respectHolidays"
                  checked={respectHolidays}
                  onCheckedChange={setRespectHolidays}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="autoAdjustWorkload" className="text-base">
                  Ajuster automatiquement la charge de travail
                </Label>
                <Switch
                  id="autoAdjustWorkload"
                  checked={autoAdjustWorkload}
                  onCheckedChange={setAutoAdjustWorkload}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="prioritizeDeadlines" className="text-base">
                  Prioriser les échéances
                </Label>
                <Switch
                  id="prioritizeDeadlines"
                  checked={prioritizeDeadlines}
                  onCheckedChange={setPrioritizeDeadlines}
                />
              </div>
            </div>
          </div>

          {/* Availability Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-medium">
                Disponibilité Hebdomadaire
              </h3>
            </div>
            <Separator />

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {Object.entries(availability).map(([day, { available }]) => (
                <div
                  key={day}
                  className="flex items-center justify-between space-x-2"
                >
                  <Label htmlFor={`available-${day}`}>
                    {dayTranslations[day as keyof typeof dayTranslations] ||
                      day}
                  </Label>
                  <Switch
                    id={`available-${day}`}
                    checked={available}
                    onCheckedChange={() => handleAvailabilityToggle(day)}
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="work-start">Début de Journée</Label>
                <Input
                  id="work-start"
                  type="time"
                  value={availability.Monday.timeBlocks[0].startTime}
                  onChange={(e) => {
                    const newTime = e.target.value;
                    updateStartTime('Monday', newTime);
                  }}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="work-end">Fin de Journée</Label>
                <Input
                  id="work-end"
                  type="time"
                  value={availability.Monday.timeBlocks[0].endTime}
                  onChange={(e) => {
                    const newTime = e.target.value;
                    updateEndTime('Monday', newTime);
                  }}
                />
              </div>
            </div>
          </div>

          {/* Workload Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Gauge className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-medium">
                Limites de Charge de Travail
              </h3>
            </div>
            <Separator />

            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="max-events">
                    Événements Maximum par Jour
                  </Label>
                  <span className="text-sm font-medium">
                    {workload.maxEventsPerDay}
                  </span>
                </div>
                <Slider
                  id="max-events"
                  value={[workload.maxEventsPerDay]}
                  min={1}
                  max={10}
                  step={1}
                  onValueChange={(value) =>
                    handleWorkloadChange('maxEventsPerDay', value[0])
                  }
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="min-gap">
                    Intervalle Minimum Entre Événements (minutes)
                  </Label>
                  <span className="text-sm font-medium">
                    {workload.minGapBetweenEvents} min
                  </span>
                </div>
                <Slider
                  id="min-gap"
                  value={[workload.minGapBetweenEvents]}
                  min={0}
                  max={60}
                  step={5}
                  onValueChange={(value) =>
                    handleWorkloadChange('minGapBetweenEvents', value[0])
                  }
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="stress-level">
                    Niveau de Tolérance au Stress
                  </Label>
                  <span className="text-sm font-medium">
                    {workload.stressLevel}%
                  </span>
                </div>
                <Slider
                  id="stress-level"
                  value={[workload.stressLevel]}
                  min={0}
                  max={100}
                  step={10}
                  onValueChange={(value) =>
                    handleWorkloadChange('stressLevel', value[0])
                  }
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Stress Bas</span>
                  <span>Moyen</span>
                  <span>Stress Élevé</span>
                </div>
              </div>
            </div>
          </div>

          {/* Preferences Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-medium">Préférences Personnelles</h3>
            </div>
            <Separator />

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="preferred-time">
                  Moment Préféré de la Journée
                </Label>
                <Select
                  value={preferences.preferredTimeOfDay}
                  onValueChange={handlePreferredTimeChange}
                >
                  <SelectTrigger id="preferred-time">
                    <SelectValue placeholder="Sélectionnez un moment préféré" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="morning">Matin (8h - 12h)</SelectItem>
                    <SelectItem value="afternoon">
                      Après-midi (12h - 17h)
                    </SelectItem>
                    <SelectItem value="evening">Soir (17h - 21h)</SelectItem>
                    <SelectItem value="no-preference">
                      Pas de Préférence
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="flex items-center justify-between space-x-2">
                  <Label
                    htmlFor="lunch-break"
                    className="flex flex-col space-y-1"
                  >
                    <span>Pause Déjeuner Quotidienne</span>
                    <span className="text-xs font-normal text-muted-foreground">
                      Réserver du temps pour déjeuner
                    </span>
                  </Label>
                  <Switch
                    id="lunch-break"
                    checked={preferences.lunchBreak.enabled}
                    onCheckedChange={handleLunchBreakToggle}
                  />
                </div>

                <div className="flex items-center justify-between space-x-2">
                  <Label
                    htmlFor="focus-time"
                    className="flex flex-col space-y-1"
                  >
                    <span>Temps de Concentration Quotidien</span>
                    <span className="text-xs font-normal text-muted-foreground">
                      Réserver du temps pour le travail concentré
                    </span>
                  </Label>
                  <Switch
                    id="focus-time"
                    checked={preferences.focusTime.enabled}
                    onCheckedChange={handleFocusTimeToggle}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Overlapping Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-medium">
                Chevauchement & Récurrence
              </h3>
            </div>
            <Separator />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex items-center justify-between space-x-2">
                <Label
                  htmlFor="allow-overlapping"
                  className="flex flex-col space-y-1"
                >
                  <span>Autoriser les Événements Superposés</span>
                  <span className="text-xs font-normal text-muted-foreground">
                    Les événements peuvent se chevaucher dans le temps
                  </span>
                </Label>
                <Switch
                  id="allow-overlapping"
                  checked={overlapping.allowOverlapping}
                  onCheckedChange={handleOverlappingToggle}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="max-recurrences">Récurrences Maximum</Label>
                <Select
                  value={overlapping.maxRecurrences}
                  onValueChange={handleMaxRecurrencesChange}
                >
                  <SelectTrigger id="max-recurrences">
                    <SelectValue placeholder="Sélectionnez le maximum de récurrences" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="4">4 récurrences</SelectItem>
                    <SelectItem value="8">8 récurrences</SelectItem>
                    <SelectItem value="12">12 récurrences</SelectItem>
                    <SelectItem value="unlimited">Illimité</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
