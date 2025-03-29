'use client';

import { useState, useEffect } from 'react';
import { useRules } from '@/context/rules-context';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BasicRulesView } from '@/components/regles/basic-rules-view';
import { AdvancedRulesView } from '@/components/regles/advanced-rules-view';

export function RulesLayout() {
  const { activeRuleSet, ruleSets, setActiveRuleSet } = useRules();
  const [activeTab, setActiveTab] = useState('basic');
  const [isAdvancedView, setIsAdvancedView] = useState(false);

  // Reset active tab when rule set changes
  useEffect(() => {
    setActiveTab('general');
  }, [activeRuleSet?.id]);

  return (
    <div className="container py-10 mx-auto">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col gap-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Règles d&apos;Agenda
            </h1>
            <p className="mt-2 text-muted-foreground">
              Définissez comment votre calendrier doit être organisé
              automatiquement.
            </p>
          </div>

          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="basic">Règles Basiques</TabsTrigger>
              <TabsTrigger value="advanced">Paramètres Avancés</TabsTrigger>
            </TabsList>
            <TabsContent value="basic" className="mt-6">
              <BasicRulesView />
            </TabsContent>
            <TabsContent value="advanced" className="mt-6">
              <AdvancedRulesView />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
