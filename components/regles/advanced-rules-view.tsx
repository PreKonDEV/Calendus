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
import { Save, Settings } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useRules } from '@/context/rules-context';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { RuleSet } from '@/types/rules';

interface AdvancedRulesViewProps {
  ruleSet?: RuleSet | null;
  onSave?: () => void;
}

export function AdvancedRulesView({ ruleSet, onSave }: AdvancedRulesViewProps) {
  const { activeRuleSet } = useRules();
  const [maxEventsPerDay, setMaxEventsPerDay] = useState(
    ruleSet?.maxEventsPerDay || 0,
  );
  const [minGapBetweenEvents, setMinGapBetweenEvents] = useState(
    ruleSet?.minGapBetweenEvents || 0,
  );
  const [maxConsecutiveHours, setMaxConsecutiveHours] = useState(
    ruleSet?.maxConsecutiveHours || 0,
  );
  const [maxHoursPerWeek, setMaxHoursPerWeek] = useState(
    ruleSet?.maxHoursPerWeek || 0,
  );
  const [stressLevel, setStressLevel] = useState(ruleSet?.stressLevel || 0);
  const [preferredTimeOfDay, setPreferredTimeOfDay] = useState(
    ruleSet?.preferredTimeOfDay || 'no-preference',
  );
  const [lunchBreakEnabled, setLunchBreakEnabled] = useState(
    ruleSet?.lunchBreakEnabled || false,
  );
  const [lunchBreakStart, setLunchBreakStart] = useState(
    ruleSet?.lunchBreakStart || '12:00',
  );
  const [lunchBreakEnd, setLunchBreakEnd] = useState(
    ruleSet?.lunchBreakEnd || '13:00',
  );
  const [focusTimeEnabled, setFocusTimeEnabled] = useState(
    ruleSet?.focusTimeEnabled || false,
  );
  const [focusTimeStart, setFocusTimeStart] = useState(
    ruleSet?.focusTimeStart || '09:00',
  );
  const [focusTimeEnd, setFocusTimeEnd] = useState(
    ruleSet?.focusTimeEnd || '11:00',
  );
  const [allowOverlapping, setAllowOverlapping] = useState(
    ruleSet?.allowOverlapping || false,
  );
  const [overlapStrategy, setOverlapStrategy] = useState(
    ruleSet?.overlapStrategy || 'priority',
  );
  const [maxRecurrences, setMaxRecurrences] = useState(
    ruleSet?.maxRecurrences || 'unlimited',
  );
  const [limitConsecutiveRecurrences, setLimitConsecutiveRecurrences] =
    useState(ruleSet?.limitConsecutiveRecurrences || false);
  const [maxConsecutiveRecurrences, setMaxConsecutiveRecurrences] = useState(
    ruleSet?.maxConsecutiveRecurrences || '3',
  );

  useEffect(() => {
    if (ruleSet) {
      setMaxEventsPerDay(ruleSet.maxEventsPerDay);
      setMinGapBetweenEvents(ruleSet.minGapBetweenEvents);
      setMaxConsecutiveHours(ruleSet.maxConsecutiveHours);
      setMaxHoursPerWeek(ruleSet.maxHoursPerWeek);
      setStressLevel(ruleSet.stressLevel);
      setPreferredTimeOfDay(ruleSet.preferredTimeOfDay);
      setLunchBreakEnabled(ruleSet.lunchBreakEnabled);
      setLunchBreakStart(ruleSet.lunchBreakStart || '12:00');
      setLunchBreakEnd(ruleSet.lunchBreakEnd || '13:00');
      setFocusTimeEnabled(ruleSet.focusTimeEnabled);
      setFocusTimeStart(ruleSet.focusTimeStart || '09:00');
      setFocusTimeEnd(ruleSet.focusTimeEnd || '11:00');
      setAllowOverlapping(ruleSet.allowOverlapping);
      setOverlapStrategy(ruleSet.overlapStrategy);
      setMaxRecurrences(ruleSet.maxRecurrences);
      setLimitConsecutiveRecurrences(ruleSet.limitConsecutiveRecurrences);
      setMaxConsecutiveRecurrences(ruleSet.maxConsecutiveRecurrences);
    }
  }, [ruleSet]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        name: ruleSet?.name || '',
        allowOverrides: ruleSet?.allowOverrides || false,
        respectHolidays: ruleSet?.respectHolidays || false,
        autoAdjustWorkload: ruleSet?.autoAdjustWorkload || false,
        prioritizeDeadlines: ruleSet?.prioritizeDeadlines || false,
        maxEventsPerDay,
        minGapBetweenEvents,
        maxConsecutiveHours,
        maxHoursPerWeek,
        stressLevel,
        preferredTimeOfDay,
        lunchBreakEnabled,
        lunchBreakStart,
        lunchBreakEnd,
        focusTimeEnabled,
        focusTimeStart,
        focusTimeEnd,
        allowOverlapping,
        overlapStrategy,
        maxRecurrences,
        limitConsecutiveRecurrences,
        maxConsecutiveRecurrences,
        preferredDays: [],
        timeBlocks: [],
      };

      const url = ruleSet ? `/api/rules/${ruleSet.id}` : '/api/rules/create';
      const method = ruleSet ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to save rule set');

      if (onSave) {
        await onSave();
      }
    } catch (error) {
      console.error('Error saving rule set:', error);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Paramètres Avancés</CardTitle>
        <CardDescription>
          Configuration détaillée pour les utilisateurs expérimentés
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-medium">Paramètres Avancés</h3>
          </div>
          <Separator />

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-6">
              {/* Workload Limits */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">
                  Limites de charge de travail
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="maxEventsPerDay">
                      Événements max par jour
                    </Label>
                    <Input
                      id="maxEventsPerDay"
                      type="number"
                      value={maxEventsPerDay}
                      onChange={(e) =>
                        setMaxEventsPerDay(parseInt(e.target.value))
                      }
                      min={0}
                    />
                  </div>
                  <div>
                    <Label htmlFor="minGapBetweenEvents">
                      Intervalle min entre événements (min)
                    </Label>
                    <Input
                      id="minGapBetweenEvents"
                      type="number"
                      value={minGapBetweenEvents}
                      onChange={(e) =>
                        setMinGapBetweenEvents(parseInt(e.target.value))
                      }
                      min={0}
                    />
                  </div>
                  <div>
                    <Label htmlFor="maxConsecutiveHours">
                      Heures consécutives max
                    </Label>
                    <Input
                      id="maxConsecutiveHours"
                      type="number"
                      value={maxConsecutiveHours}
                      onChange={(e) =>
                        setMaxConsecutiveHours(parseInt(e.target.value))
                      }
                      min={0}
                    />
                  </div>
                  <div>
                    <Label htmlFor="maxHoursPerWeek">
                      Heures max par semaine
                    </Label>
                    <Input
                      id="maxHoursPerWeek"
                      type="number"
                      value={maxHoursPerWeek}
                      onChange={(e) =>
                        setMaxHoursPerWeek(parseInt(e.target.value))
                      }
                      min={0}
                    />
                  </div>
                  <div>
                    <Label htmlFor="stressLevel">
                      Niveau de stress (0-100)
                    </Label>
                    <Input
                      id="stressLevel"
                      type="number"
                      value={stressLevel}
                      onChange={(e) => setStressLevel(parseInt(e.target.value))}
                      min={0}
                      max={100}
                    />
                  </div>
                </div>
              </div>

              {/* Preferences */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Préférences</h3>
                <div>
                  <Label htmlFor="preferredTimeOfDay">Période préférée</Label>
                  <select
                    id="preferredTimeOfDay"
                    value={preferredTimeOfDay}
                    onChange={(e) => setPreferredTimeOfDay(e.target.value)}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="no-preference">Aucune préférence</option>
                    <option value="morning">Matin</option>
                    <option value="afternoon">Après-midi</option>
                    <option value="evening">Soir</option>
                  </select>
                </div>
              </div>

              {/* Lunch Break */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Pause déjeuner</h3>
                <div className="flex items-center justify-between">
                  <Label htmlFor="lunchBreakEnabled">
                    Activer la pause déjeuner
                  </Label>
                  <Switch
                    id="lunchBreakEnabled"
                    checked={lunchBreakEnabled}
                    onCheckedChange={setLunchBreakEnabled}
                  />
                </div>
                {lunchBreakEnabled && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="lunchBreakStart">Heure de début</Label>
                      <Input
                        id="lunchBreakStart"
                        type="time"
                        value={lunchBreakStart}
                        onChange={(e) => setLunchBreakStart(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="lunchBreakEnd">Heure de fin</Label>
                      <Input
                        id="lunchBreakEnd"
                        type="time"
                        value={lunchBreakEnd}
                        onChange={(e) => setLunchBreakEnd(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Focus Time */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Temps de concentration</h3>
                <div className="flex items-center justify-between">
                  <Label htmlFor="focusTimeEnabled">
                    Activer le temps de concentration
                  </Label>
                  <Switch
                    id="focusTimeEnabled"
                    checked={focusTimeEnabled}
                    onCheckedChange={setFocusTimeEnabled}
                  />
                </div>
                {focusTimeEnabled && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="focusTimeStart">Heure de début</Label>
                      <Input
                        id="focusTimeStart"
                        type="time"
                        value={focusTimeStart}
                        onChange={(e) => setFocusTimeStart(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="focusTimeEnd">Heure de fin</Label>
                      <Input
                        id="focusTimeEnd"
                        type="time"
                        value={focusTimeEnd}
                        onChange={(e) => setFocusTimeEnd(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Overlapping & Recurrence */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">
                  Chevauchement et récurrence
                </h3>
                <div className="flex items-center justify-between">
                  <Label htmlFor="allowOverlapping">
                    Autoriser le chevauchement
                  </Label>
                  <Switch
                    id="allowOverlapping"
                    checked={allowOverlapping}
                    onCheckedChange={setAllowOverlapping}
                  />
                </div>
                {!allowOverlapping && (
                  <div>
                    <Label htmlFor="overlapStrategy">
                      Stratégie de résolution
                    </Label>
                    <select
                      id="overlapStrategy"
                      value={overlapStrategy}
                      onChange={(e) => setOverlapStrategy(e.target.value)}
                      className="w-full p-2 border rounded-md"
                    >
                      <option value="priority">Priorité</option>
                      <option value="first-come">Premier arrivé</option>
                      <option value="manual">Manuel</option>
                    </select>
                  </div>
                )}
                <div>
                  <Label htmlFor="maxRecurrences">Récurrences max</Label>
                  <select
                    id="maxRecurrences"
                    value={maxRecurrences}
                    onChange={(e) => setMaxRecurrences(e.target.value)}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="4">4</option>
                    <option value="8">8</option>
                    <option value="12">12</option>
                    <option value="unlimited">Illimité</option>
                  </select>
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="limitConsecutiveRecurrences">
                    Limiter les récurrences consécutives
                  </Label>
                  <Switch
                    id="limitConsecutiveRecurrences"
                    checked={limitConsecutiveRecurrences}
                    onCheckedChange={setLimitConsecutiveRecurrences}
                  />
                </div>
                {limitConsecutiveRecurrences && (
                  <div>
                    <Label htmlFor="maxConsecutiveRecurrences">
                      Récurrences consécutives max
                    </Label>
                    <select
                      id="maxConsecutiveRecurrences"
                      value={maxConsecutiveRecurrences}
                      onChange={(e) =>
                        setMaxConsecutiveRecurrences(e.target.value)
                      }
                      className="w-full p-2 border rounded-md"
                    >
                      <option value="2">2</option>
                      <option value="3">3</option>
                      <option value="4">4</option>
                      <option value="5">5</option>
                    </select>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit">
                {ruleSet ? 'Mettre à jour' : 'Créer'}
              </Button>
            </div>
          </form>
        </div>
      </CardContent>
      <CardFooter>
        <Button className="flex items-center gap-2">
          <Save className="w-4 h-4" />
          Enregistrer les Modifications
        </Button>
      </CardFooter>
    </Card>
  );
}
