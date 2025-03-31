'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { BasicRulesView } from './basic-rules-view';
import { RuleSet } from '@/types/rules';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';
import { Spinner } from '@/components/ui/spinner';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
  ruleSet?: RuleSet | null;
  onSave?: () => void;
  readOnly?: boolean;
  className?: string;
  title?: string;
  description?: string;
  isLoading?: boolean;
  children?: React.ReactNode;
}

export function RulesModal({
  isOpen,
  onClose,
  ruleSet,
  onSave,
  readOnly = false,
  className,
  title,
  description,
  isLoading,
  children,
}: RulesModalProps) {
  const [name, setName] = useState(ruleSet?.name || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<any>(null);
  const formDataRef = useRef<any>(null);

  // Reset form data when the modal is opened with a different ruleset
  useEffect(() => {
    console.log('RulesModal - ruleSet changed:', ruleSet?.id);

    if (ruleSet) {
      // Only update the name if it has changed
      if (name !== ruleSet.name) {
        setName(ruleSet.name || '');
      }

      // When editing an existing ruleset, create initial form data to match database
      const initialData = {
        maxEventsPerDay: ruleSet.maxEventsPerDay || 0,
        minGapBetweenEvents: ruleSet.minGapBetweenEvents || 0,
        maxConsecutiveHours: ruleSet.maxConsecutiveHours || 0,
        maxHoursPerWeek: ruleSet.maxHoursPerWeek || 0,
        timeBlocks:
          ruleSet.timeBlocks?.map((block) => ({
            day: block.day,
            startTime: block.startTime,
            endTime: block.endTime,
            available: block.available,
          })) || [],
      };

      setFormData(initialData);
      formDataRef.current = initialData;
      console.log(
        'RulesModal - Initialized form data from ruleset:',
        initialData,
      );
    } else {
      // For new ruleset, reset the form
      setName('');
      setFormData(null);
      formDataRef.current = null;
    }
  }, [ruleSet?.id, isOpen]);

  const handleBasicRuleSubmit = async (data: any) => {
    console.log('RulesModal - handleBasicRuleSubmit received data:', data);
    // Don't update state if the formData is identical to avoid unnecessary rerenders
    if (JSON.stringify(data) !== JSON.stringify(formData)) {
      setFormData(data);
      // Also store in ref to ensure we have the latest data when saving
      formDataRef.current = data;
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      toast({
        title: 'Nom requis',
        description: 'Veuillez entrer un nom pour la règle',
        variant: 'destructive',
      });
      return;
    }

    // Get the latest formData from either the state or ref
    const latestFormData = formDataRef.current || formData;
    console.log('RulesModal - handleSave using formData:', latestFormData);

    // Si nous n'avons pas encore de données du formulaire et que nous éditons un ensemble de règles existant,
    // utiliser les données du jeu de règles fourni
    const dataToSave =
      latestFormData ||
      (ruleSet
        ? {
            maxEventsPerDay: ruleSet.maxEventsPerDay || 0,
            minGapBetweenEvents: ruleSet.minGapBetweenEvents || 0,
            maxConsecutiveHours: ruleSet.maxConsecutiveHours || 0,
            maxHoursPerWeek: ruleSet.maxHoursPerWeek || 0,
            timeBlocks:
              ruleSet.timeBlocks?.map((block) => ({
                day: block.day,
                startTime: block.startTime,
                endTime: block.endTime,
                available: block.available,
              })) || [],
          }
        : {
            maxEventsPerDay: 5,
            minGapBetweenEvents: 15,
            maxConsecutiveHours: 4,
            maxHoursPerWeek: 40,
            timeBlocks: [],
          });

    console.log('RulesModal - dataToSave after defaults:', dataToSave);

    // Make sure arrays are defined
    if (!dataToSave.timeBlocks) {
      dataToSave.timeBlocks = [];
    }

    // Add at least one time block by default if the array is empty
    if (dataToSave.timeBlocks.length === 0) {
      dataToSave.timeBlocks = [
        {
          day: 'monday',
          startTime: '09:00',
          endTime: '17:00',
          available: true,
        },
        {
          day: 'tuesday',
          startTime: '09:00',
          endTime: '17:00',
          available: true,
        },
        {
          day: 'wednesday',
          startTime: '09:00',
          endTime: '17:00',
          available: true,
        },
        {
          day: 'thursday',
          startTime: '09:00',
          endTime: '17:00',
          available: true,
        },
        {
          day: 'friday',
          startTime: '09:00',
          endTime: '17:00',
          available: true,
        },
      ];
    }

    setIsSubmitting(true);

    try {
      // Merge form data with name
      const finalData = {
        ...dataToSave,
        name,
      };

      const url = ruleSet ? `/api/rules/${ruleSet.id}` : '/api/rules/create';
      const method = ruleSet ? 'PUT' : 'POST';

      console.log('RulesModal - Sending data to API:', finalData);
      console.log('URL:', url);

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(finalData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to save rule set: ${errorText}`);
      }

      const data = await response.json();
      console.log('RulesModal - API response:', data);

      toast({
        title: 'Règle sauvegardée',
        description: `"${name}" a été ${ruleSet ? 'mis à jour' : 'créé'}.`,
      });

      // Reset form
      setFormData(null);
      formDataRef.current = null;

      onClose();

      // Notify parent component to refresh data
      if (onSave) {
        onSave();
      }
    } catch (error: any) {
      console.error('Error saving rule set:', error);
      toast({
        title: 'Erreur',
        description: error.message || 'Failed to save rule set',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          // Clear the form data when closing
          formDataRef.current = null;
          onClose();
        }
      }}
    >
      <DialogContent
        className={cn(
          'fixed z-50 grid w-full gap-4 bg-background p-6 shadow-lg transition ease-in-out data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg',
          'top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] max-w-5xl md:min-w-[800px] max-h-[90vh] overflow-y-auto',
          className,
        )}
      >
        <DialogHeader className="py-2">
          <DialogTitle>
            {title ||
              (readOnly
                ? `Règles: ${ruleSet?.name}`
                : ruleSet
                  ? 'Modifier les règles'
                  : 'Créer de nouvelles règles')}
          </DialogTitle>
          <DialogDescription>
            {description ||
              (readOnly
                ? 'Visualisez vos règles de planification.'
                : 'Configurez vos règles de planification pour optimiser votre emploi du temps.')}
          </DialogDescription>
        </DialogHeader>
        <div className="py-6 space-y-8">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-48 space-y-4">
              <Spinner size="lg" />
              <p className="text-muted-foreground">Chargement...</p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="rule-name" className="text-base font-medium">
                  Nom de la règle{' '}
                  {!readOnly && <span className="text-red-500">*</span>}
                </Label>
                <Input
                  id="rule-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Entrez un nom pour votre règle"
                  required
                  disabled={readOnly}
                  className="max-w-lg"
                />
              </div>

              <BasicRulesView
                ruleSet={ruleSet}
                onSave={handleBasicRuleSubmit}
                readOnly={readOnly}
                initialFormData={formData}
              />
            </>
          )}
        </div>
        <DialogFooter>
          {readOnly ? (
            <Button type="button" onClick={onClose}>
              Fermer
            </Button>
          ) : (
            <Button type="button" onClick={handleSave} disabled={isSubmitting}>
              {isSubmitting
                ? 'Enregistrement...'
                : ruleSet
                  ? 'Mettre à jour'
                  : 'Créer'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
