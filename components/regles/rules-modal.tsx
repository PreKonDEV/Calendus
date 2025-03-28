"use client"

import { useState, useEffect } from "react"
import { useRules } from "@/context/rules-context"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BasicRulesView } from "@/components/regles/basic-rules-view"
import { AdvancedRulesView } from "@/components/regles/advanced-rules-view"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"

interface RulesModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RulesModal({ open, onOpenChange }: RulesModalProps) {
  const { activeRuleSet, ruleSets, setActiveRuleSet } = useRules()
  const [activeTab, setActiveTab] = useState("basic")

  // Reset active tab when rule set changes
  useEffect(() => {
    setActiveTab("general")
  }, [activeRuleSet?.id])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Règles d&apos;Agenda</DialogTitle>
          <DialogDescription>
            Définissez comment votre calendrier doit être organisé automatiquement.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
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
      </DialogContent>
    </Dialog>
  )
} 