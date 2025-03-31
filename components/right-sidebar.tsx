'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useChat } from '@ai-sdk/react';
import { Input } from '@/components/ui/input';
import { GenerateModal } from '@/components/generate-modal';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { ChevronLeft, ChevronRight, Plus, Trash2, Edit } from 'lucide-react';
import { FrontEndTask } from '@/types/calendus-type';
import { RulesModal } from '@/components/regles/rules-modal';
import { cn } from '@/lib/utils';
import { RuleSet } from '@/types/rules';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';

interface RightSidebarProps {
  children: React.ReactNode;
  tasks: FrontEndTask[];
}

export function RightSidebar({ children, tasks }: RightSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [showRules, setShowRules] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [ruleSets, setRuleSets] = useState<RuleSet[]>([]);
  const [selectedRuleSet, setSelectedRuleSet] = useState<RuleSet | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRuleSets();
  }, []);

  const fetchCalendars = async () => {
    const response = await fetch('/api/get-calendar');
    const data = await response.json();
    return data;
  };

  const getCalendarId = async () => {
    const response = await fetch('/api/get-calendar');
    const data = await response.json();
    return data[0].id;
  };

  const fetchRuleSets = async () => {
    try {
      const response = await fetch('/api/rules/list');
      if (!response.ok) throw new Error('Failed to fetch rule sets');
      const data = await response.json();
      setRuleSets(data);
    } catch (error) {
      console.error('Error fetching rule sets:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteRuleSet = async (id: string) => {
    try {
      const response = await fetch(`/api/rules/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete rule set');
      setRuleSets(ruleSets.filter((set) => set.id !== id));
    } catch (error) {
      console.error('Error deleting rule set:', error);
    }
  };

  const handleEditRuleSet = (ruleSet: RuleSet) => {
    setSelectedRuleSet(ruleSet);
    setShowRulesModal(true);
    setIsOpen(false);
  };

  // Chat logic

  const { messages, input, handleInputChange, handleSubmit } = useChat({
    key: process.env.OPENAI_API_KEY || '',
  });

  // Generate logic
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const handleGenerate = async (taskId: string, ruleSetId: string) => {
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ taskId: taskId, ruleSetId: ruleSetId }),
      });
      if (!response.ok) throw new Error('Failed to generate');
      const data = await response.json();
      console.log('Generated data:', data);
    } catch (error) {
      console.error('Error generating:', error);
    }
  };

  return (
    <div className="relative flex w-full h-full">
      <div
        className={cn('flex-1 transition-all duration-300', isOpen && 'mr-64')}
      >
        {children}
      </div>

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="right" className="w-64 p-0">
          <SheetHeader className="p-4 border-b">
            <SheetTitle>
              {showRules ? "Règles d'Agenda" : showChat ? 'Chat' : ''}
            </SheetTitle>
          </SheetHeader>
          <SheetHeader className="p-4 border-b">
            <Tabs
              defaultValue={showRules ? 'rules' : showChat ? 'chat' : 'rules'}
              className="w-full"
              onValueChange={(value) => {
                setShowChat(value === 'chat');
                setShowRules(value === 'rules');
              }}
            >
              <TabsList className="flex space-x-2">
                <TabsTrigger value="rules" className="w-full">
                  Règles
                </TabsTrigger>
                <TabsTrigger value="chat" className="w-full">
                  Chat
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </SheetHeader>
          {showRules ? (
            <ScrollArea className="h-[calc(100vh-8rem)]">
              <div className="p-4 space-y-4">
                <Button
                  variant="outline"
                  className="justify-start w-full gap-2"
                  onClick={() => {
                    setSelectedRuleSet(null);
                    setShowRulesModal(true);
                    setIsOpen(false);
                  }}
                >
                  <Plus className="w-4 h-4" />
                  Créer des règles
                </Button>

                {isLoading ? (
                  <div className="text-center text-muted-foreground">
                    Chargement...
                  </div>
                ) : ruleSets.length === 0 ? (
                  <div className="text-center text-muted-foreground">
                    Aucune règle définie
                  </div>
                ) : (
                  <div className="space-y-2">
                    {ruleSets.map((ruleSet) => (
                      <div
                        key={ruleSet.id}
                        className="flex items-center justify-between p-2 border rounded-md"
                      >
                        <div className="space-y-1">
                          <p className="text-sm font-medium">{ruleSet.name}</p>
                          <p className="text-xs text-muted-foreground">
                            Créé le{' '}
                            {format(new Date(ruleSet.createdAt), 'dd/MM/yyyy')}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8"
                            onClick={() => handleEditRuleSet(ruleSet)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8 text-destructive"
                            onClick={() => handleDeleteRuleSet(ruleSet.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </ScrollArea>
          ) : (
            <ScrollArea>
              {messages.map((message) => (
                <div key={message.id}>
                  {message.role === 'user' ? 'User: ' : 'AI: '}
                  {message.content}
                </div>
              ))}

              <form onSubmit={handleSubmit}>
                <Input
                  name="prompt"
                  value={input}
                  onChange={handleInputChange}
                />
                <button type="submit">Submit</button>
              </form>
            </ScrollArea>
          )}

          <Button
            variant="outline"
            className="justify-start w-full gap-2 mt-4"
            onClick={() => {
              setShowGenerateModal(true);
            }}
          >
            <Plus className="w-4 h-4" />
            Générer
          </Button>
        </SheetContent>
      </Sheet>

      <Button
        variant="outline"
        size="icon"
        className={cn(
          'fixed right-0 top-1/2 z-50 h-8 w-8 -translate-y-1/2 rounded-l-md rounded-r-none border-r-0',
          isOpen && 'right-64',
        )}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? (
          <ChevronRight className="w-4 h-4" />
        ) : (
          <ChevronLeft className="w-4 h-4" />
        )}
      </Button>

      <RulesModal
        isOpen={showRulesModal}
        onClose={() => setShowRulesModal(false)}
        ruleSet={selectedRuleSet}
        onSave={fetchRuleSets}
      />
    </div>
  );
}
