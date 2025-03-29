'use client';

import { useState } from 'react';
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

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
  ruleSet?: RuleSet | null;
  onSave?: () => void;
}

export function RulesModal({
  isOpen,
  onClose,
  ruleSet,
  onSave,
}: RulesModalProps) {
  const [name, setName] = useState(ruleSet?.name || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<any>(null);

  const handleBasicRuleSubmit = async (data: any) => {
    setFormData(data);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      alert('Veuillez entrer un nom pour la règle');
      return;
    }

    // Si nous n'avons pas encore de données du formulaire, on utilise des valeurs par défaut
    const dataToSave = formData || {
      allowOverrides: false,
      respectHolidays: true,
      autoAdjustWorkload: false,
      prioritizeDeadlines: true,
      maxEventsPerDay: 5,
      minGapBetweenEvents: 15,
      maxConsecutiveHours: 4,
      maxHoursPerWeek: 40,
      stressLevel: 50,
      preferredTimeOfDay: 'no-preference',
      lunchBreakEnabled: true,
      lunchBreakStart: '12:00',
      lunchBreakEnd: '13:00',
      focusTimeEnabled: false,
      focusTimeStart: '09:00',
      focusTimeEnd: '11:00',
      allowOverlapping: false,
      overlapStrategy: 'priority',
      maxRecurrences: 'unlimited',
      limitConsecutiveRecurrences: false,
      maxConsecutiveRecurrences: '3',
      preferredDays: [],
      timeBlocks: [],
    };

    // Assurons-nous que les tableaux sont définis
    if (!dataToSave.preferredDays) {
      dataToSave.preferredDays = [];
    }

    if (!dataToSave.timeBlocks) {
      dataToSave.timeBlocks = [];
    }

    // Ajouter au moins un jour préféré par défaut si le tableau est vide
    if (dataToSave.preferredDays.length === 0) {
      dataToSave.preferredDays = [
        { day: 'monday', preferred: true },
        { day: 'tuesday', preferred: false },
        { day: 'wednesday', preferred: false },
        { day: 'thursday', preferred: false },
        { day: 'friday', preferred: false },
        { day: 'saturday', preferred: false },
        { day: 'sunday', preferred: false },
      ];
    }

    // Ajouter au moins un bloc de temps par défaut si le tableau est vide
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
      // Fusionner les données du formulaire avec le nom
      const finalData = {
        ...dataToSave,
        name,
      };

      const url = ruleSet ? `/api/rules/${ruleSet.id}` : '/api/rules/create';
      const method = ruleSet ? 'PUT' : 'POST';

      console.log('Envoi des données:', finalData);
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

      console.log('Règle sauvegardée avec succès');

      if (onSave) {
        await onSave();
      }
      onClose();
    } catch (error: any) {
      console.error('Error saving rule set:', error);
      alert(
        `Une erreur est survenue lors de l'enregistrement: ${error.message}`,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {ruleSet ? 'Modifier les règles' : 'Créer de nouvelles règles'}
          </DialogTitle>
          <DialogDescription>
            Configurez vos règles de planification pour optimiser votre emploi
            du temps.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="rule-name" className="text-base font-medium">
              Nom de la règle <span className="text-red-500">*</span>
            </Label>
            <Input
              id="rule-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Entrez un nom pour votre règle"
              required
            />
          </div>

          <BasicRulesView
            ruleSet={ruleSet ? { ...ruleSet, name } : null}
            onSave={handleBasicRuleSubmit}
          />
        </div>

        <DialogFooter>
          <Button type="button" onClick={handleSave} disabled={isSubmitting}>
            {isSubmitting
              ? 'Enregistrement...'
              : ruleSet
                ? 'Mettre à jour'
                : 'Créer'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
