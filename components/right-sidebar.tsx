'use client';

import { useState, useEffect, useRef } from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useChat } from '@ai-sdk/react';
import { Input } from '@/components/ui/input';
import { SendHorizontal, Loader2, Calendar } from 'lucide-react';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { ChevronLeft, ChevronRight, Plus, Trash2, Edit } from 'lucide-react';
import {
  FrontEndEvent,
  FrontEndTask,
  FrontEndEventColor,
} from '@/types/calendus-type';
import { RulesModal } from '@/components/regles/rules-modal';
import { cn } from '@/lib/utils';
import { RuleSet } from '@/types/rules';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format, parse, isValid, addHours } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useToast } from '@/components/ui/use-toast';

// Interface pour la payload de création d'événement
interface RequestAddEventPayload {
  FrontEndEvent: FrontEndEvent;
  calendarId?: string;
}

// Interface pour les informations extraites du texte
interface ExtractedEventInfo {
  title: string;
  date?: Date;
  startTime?: Date;
  endTime?: Date;
  description?: string;
  location?: string;
  color?: string;
}

// Interface pour les tool calls
interface ToolCall {
  type: string;
  name: string;
  args: Record<string, any>;
}

interface ExtractedRuleInfo {
  name: string;
  description?: string;
  maxEventsPerDay: number;
  minGapBetweenEvents: number;
  maxConsecutiveHours: number;
  maxHoursPerWeek: number;
}

interface RightSidebarProps {
  children: React.ReactNode;
  tasks: FrontEndTask[];
  onEventCreated?: () => void;
}

export function RightSidebar({
  children,
  tasks,
  onEventCreated,
}: RightSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [showRules, setShowRules] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [ruleSets, setRuleSets] = useState<RuleSet[]>([]);
  const [selectedRuleSet, setSelectedRuleSet] = useState<RuleSet | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [processingEvent, setProcessingEvent] = useState(false);
  const { toast } = useToast();

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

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

  // Chat logic avec Mistral
  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading: isChatLoading,
  } = useChat({
    api: '/api/chat',
    id: 'mistral-chat',
    onFinish: async (message) => {
      // Vérifier si le message de l'IA contient des informations d'événement
      if (
        message.content.includes('**Titre :**') ||
        message.content.includes('**Date :**') ||
        message.content.includes('**Heure :**')
      ) {
        try {
          const eventInfo = extractEventInfoFromAIResponse(message.content);
          if (eventInfo) {
            await createEventWithToolCall(eventInfo);
          }
        } catch (error) {
          console.error(
            "Erreur lors de l'extraction des informations d'événement:",
            error,
          );
        }
      }
      if (
        message.content.includes('**Règle :**') ||
        message.content.includes('**MaxEventsPerDay :**')
      ) {
        try {
          const ruleInfo = extractRuleInfoFromAIResponse(message.content);
          if (ruleInfo) {
            await createRuleWithAPI(ruleInfo);
          }
        } catch (error) {
          console.error(
            "Erreur lors de l'extraction des informations de règle:",
            error,
          );
        }
      }
    },
  });

  const handleChatSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (input.trim()) {
      // Analyser l'entrée pour voir si c'est une demande de création d'événement
      const userInput = input.trim();

      // Si le texte contient des indices de création d'événement
      const eventKeywords =
        /crée|ajoute|planifie|programme|organise|nouveau|nouvel|rendez[- ]vous|réunion|événement/i;

      if (eventKeywords.test(userInput)) {
        try {
          // Extraire les informations de l'événement de l'entrée utilisateur
          const eventInfo = extractEventInfo(userInput);

          // Soumettre le message au chat avant de créer l'événement
          await handleSubmit(e);
        } catch (error) {
          console.error("Erreur lors du traitement de l'événement:", error);
          await handleSubmit(e);
        }
      } else {
        await handleSubmit(e);
      }
    }
  };

  useEffect(() => {
    if (showChat && messages.length > 0) {
      scrollToBottom();
    }
  }, [messages, showChat]);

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

  // Fonction pour obtenir une couleur
  const getRandomEventColor = (): FrontEndEventColor => {
    const colors: FrontEndEventColor[] = [
      'bg-blue-500',
      'bg-red-500',
      'bg-green-500',
      'bg-yellow-500',
      'bg-indigo-500',
      'bg-purple-500',
      'bg-pink-500',
    ];

    return colors[Math.floor(Math.random() * colors.length)];
  };

  // Fonction pour extraire les informations d'événement à partir du texte
  const extractEventInfo = (text: string): ExtractedEventInfo => {
    const actionVerbs =
      /^(crée|ajoute|planifie|programme|organise|nouveau|nouvel|créer|ajouter|planifier|programmer|organiser)(\s+l['e]|\s+un|\s+une|\s+le|\s+la|\s+)?\s*/i;
    const cleanedText = text.replace(actionVerbs, '');

    const titleRegex =
      /^([^,;:]+?)(?=\s+(?:le|à|au|pour|du|en|demain|aujourd'hui|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)|$)/i;
    const titleMatch = cleanedText.match(titleRegex);
    const title = titleMatch ? titleMatch[0].trim() : 'Nouvel événement';

    const dateRegex =
      /(?:le|pour|du)\s+(\d{1,2}(?:er)?\s+(?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)|(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)(?:\s+\d{1,2}(?:er)?)?(?:\s+(?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre))?)/i;
    const dateMatch = text.match(dateRegex);

    const specialDateRegex = /(aujourd'hui|demain)/i;
    const specialDateMatch = text.match(specialDateRegex);

    const timeRegex =
      /(?:à|de)\s+(\d{1,2})[h:]?(\d{0,2})(?:\s*(?:à|jusqu'à|jusqu'à|au|->|-)?\s*(\d{1,2})[h:]?(\d{0,2}))?/i;
    const timeMatch = text.match(timeRegex);

    let date: Date | undefined = undefined;
    let startTime: Date | undefined = undefined;
    let endTime: Date | undefined = undefined;

    if (specialDateMatch) {
      date = new Date();
      if (specialDateMatch[0].toLowerCase() === 'demain') {
        date.setDate(date.getDate() + 1);
      }
    } else if (dateMatch) {
      try {
        const dateText = dateMatch[1].replace(/(\d{1,2})(?:er)/, '$1');
        const possibleFormats = [
          'd MMMM',
          'EEEE d',
          'EEEE d MMMM',
          'd',
          'EEEE',
        ];

        for (const fmt of possibleFormats) {
          try {
            const parsedDate = parse(dateText, fmt, new Date(), { locale: fr });
            if (isValid(parsedDate)) {
              date = parsedDate;
              break;
            }
          } catch (e) {}
        }
      } catch (e) {
        console.error('Erreur lors du parsing de la date:', e);
      }
    }

    // Traitement des heures
    if (timeMatch) {
      const hour1 = parseInt(timeMatch[1]);
      const minute1 = timeMatch[2] ? parseInt(timeMatch[2]) : 0;

      const baseDate = date || new Date();
      startTime = new Date(baseDate);
      startTime.setHours(hour1, minute1, 0, 0);

      if (timeMatch[3]) {
        const hour2 = parseInt(timeMatch[3]);
        const minute2 = timeMatch[4] ? parseInt(timeMatch[4]) : 0;
        endTime = new Date(baseDate);
        endTime.setHours(hour2, minute2, 0, 0);
      } else {
        // Par défaut, durée d'une heure
        endTime = new Date(startTime);
        endTime.setHours(endTime.getHours() + 1);
      }
    } else if (date) {
      // Si on a une date mais pas d'heure, définir des heures par défaut
      startTime = new Date(date);
      startTime.setHours(9, 0, 0, 0);
      endTime = new Date(date);
      endTime.setHours(10, 0, 0, 0);
    }

    // Recherche de lieu
    const locationRegex =
      /(?:à|au|en)\s+([^,;.]+?)(?=\s+(?:le|à|pour|du|en|avec)|$|\.|,|;)/i;
    const locationMatch = text.match(locationRegex);
    const location = locationMatch ? locationMatch[1].trim() : undefined;

    // Essayer de déterminer une couleur en fonction du contexte
    let color = 'bg-blue-500';
    if (
      title.toLowerCase().includes('réunion') ||
      title.toLowerCase().includes('meeting')
    )
      color = 'bg-blue-500';
    if (
      title.toLowerCase().includes('repas') ||
      title.toLowerCase().includes('déjeuner') ||
      title.toLowerCase().includes('dîner')
    )
      color = 'bg-yellow-500';
    if (text.match(/médecin|santé|sport|gym|entraînement/i))
      color = 'bg-green-500';
    if (
      title.toLowerCase().includes('urgent') ||
      title.toLowerCase().includes('important')
    )
      color = 'bg-red-500';
    if (
      title.toLowerCase().includes('cours') ||
      title.toLowerCase().includes('formation')
    )
      color = 'bg-indigo-500';
    if (
      title.toLowerCase().includes('famille') ||
      title.toLowerCase().includes('ami')
    )
      color = 'bg-purple-500';
    if (
      title.toLowerCase().includes('rendez-vous') ||
      title.toLowerCase().includes('appointment')
    )
      color = 'bg-purple-500';
    if (
      title.toLowerCase().includes('présentation') ||
      title.toLowerCase().includes('presentation')
    )
      color = 'bg-pink-500';

    // Description par défaut
    const description = `Événement créé automatiquement via le Chat AI à partir de: "${text}"`;

    return {
      title,
      date,
      startTime,
      endTime,
      description,
      location,
      color: color, // Correction ici: utilisation explicite de la variable color
    };
  };

  // Fonction pour extraire les informations d'événement à partir de la réponse de l'IA
  const extractEventInfoFromAIResponse = (
    aiResponse: string,
  ): ExtractedEventInfo | null => {
    // Expression régulière pour extraire les informations structurées
    const titleRegex = /\*\*(?:Événement|Titre|Titre de l'événement) :\*\*\s*([^\n]+)/i;
    const dateRegex = /\*\*Date :\*\*\s*([^\n]+)/i;
    const timeRegex = /\*\*Heure :\*\*\s*([^\n]+)/i;
    const locationRegex = /\*\*Lieu :\*\*\s*([^\n]+)/i;
    const descriptionRegex = /\*\*Description :\*\*\s*([^\n]+)/i;

    const titleMatch = aiResponse.match(titleRegex);
    const dateMatch = aiResponse.match(dateRegex);
    const timeMatch = aiResponse.match(timeRegex);
    const locationMatch = aiResponse.match(locationRegex);
    const descriptionMatch = aiResponse.match(descriptionRegex);

    if (!titleMatch && !dateMatch && !timeMatch) {
      return null;
    }

    // Extraire le titre
    const title = titleMatch ? titleMatch[1].trim() : 'Nouvel événement';

    // Date actuelle par défaut
    let eventDate = new Date();

    // Traiter la date si elle est présente
    if (dateMatch) {
      try {
        const dateText = dateMatch[1].trim();
        const possibleFormats = [
          'd MMMM yyyy',
          'd MMMM',
          'd/M/yyyy',
          'd/M',
          'd MMM',
        ];

        let parsedDate = null;
        for (const fmt of possibleFormats) {
          try {
            parsedDate = parse(dateText, fmt, new Date(), { locale: fr });
            if (isValid(parsedDate)) {
              if (!dateText.includes('202')) {
                parsedDate.setFullYear(new Date().getFullYear());
              }
              break;
            }
          } catch (e) {}
        }

        if (parsedDate && isValid(parsedDate)) {
          eventDate = parsedDate;
        }
      } catch (e) {
        console.error('Erreur lors du parsing de la date:', e);
      }
    }

    let startTime: Date | undefined = undefined;
    let endTime: Date | undefined = undefined;

    if (timeMatch) {
      const timeText = timeMatch[1].trim();
      const timeRangeRegex =
        /(\d{1,2})[:h](\d{0,2})?\s*-\s*(\d{1,2})[:h](\d{0,2})?/i;
      const singleTimeRegex = /(\d{1,2})[:h](\d{0,2})?/i;

      const timeRangeMatch = timeText.match(timeRangeRegex);

      if (timeRangeMatch) {
        const hour1 = parseInt(timeRangeMatch[1]);
        const minute1 = timeRangeMatch[2] ? parseInt(timeRangeMatch[2]) : 0;
        const hour2 = parseInt(timeRangeMatch[3]);
        const minute2 = timeRangeMatch[4] ? parseInt(timeRangeMatch[4]) : 0;

        startTime = new Date(eventDate);
        startTime.setHours(hour1, minute1, 0, 0);

        endTime = new Date(eventDate);
        endTime.setHours(hour2, minute2, 0, 0);
      } else {
        const singleTimeMatch = timeText.match(singleTimeRegex);
        if (singleTimeMatch) {
          const hour = parseInt(singleTimeMatch[1]);
          const minute = singleTimeMatch[2] ? parseInt(singleTimeMatch[2]) : 0;

          startTime = new Date(eventDate);
          startTime.setHours(hour, minute, 0, 0);

          endTime = new Date(startTime);
          endTime.setHours(endTime.getHours() + 1);
        }
      }
    }

    if (!startTime || !endTime) {
      startTime = new Date(eventDate);
      startTime.setHours(9, 0, 0, 0);
      endTime = new Date(eventDate);
      endTime.setHours(10, 0, 0, 0);
    }

    const location = locationMatch ? locationMatch[1].trim() : undefined;
    const description = descriptionMatch
      ? descriptionMatch[1].trim()
      : `Événement créé automatiquement via le Chat AI`;

    let color = 'bg-blue-500';
    if (
      title.toLowerCase().includes('réunion') ||
      title.toLowerCase().includes('meeting')
    )
      color = 'bg-blue-500';
    if (
      title.toLowerCase().includes('repas') ||
      title.toLowerCase().includes('déjeuner') ||
      title.toLowerCase().includes('dîner')
    )
      color = 'bg-yellow-500';
    if (
      title.toLowerCase().includes('médecin') ||
      title.toLowerCase().includes('santé')
    )
      color = 'bg-green-500';
    if (
      title.toLowerCase().includes('urgent') ||
      title.toLowerCase().includes('important')
    )
      color = 'bg-red-500';
    if (
      title.toLowerCase().includes('cours') ||
      title.toLowerCase().includes('formation')
    )
      color = 'bg-indigo-500';
    if (
      title.toLowerCase().includes('famille') ||
      title.toLowerCase().includes('ami')
    )
      color = 'bg-purple-500';
    if (
      title.toLowerCase().includes('rendez-vous') ||
      title.toLowerCase().includes('appointment')
    )
      color = 'bg-purple-500';
    if (
      title.toLowerCase().includes('présentation') ||
      title.toLowerCase().includes('presentation')
    )
      color = 'bg-pink-500';

    return {
      title,
      date: eventDate,
      startTime,
      endTime,
      description,
      location,
      color,
    };
  };

  // Fonction pour extraire les informations de règle à partir de la réponse de l'IA
  const extractRuleInfoFromAIResponse = (
    aiResponse: string,
  ): ExtractedRuleInfo | null => {
    // Expression régulière pour extraire les informations structurées
    const nameRegex = /\*\*Règle :\*\*\s*([^\n]+)/i;
    const descriptionRegex = /\*\*Description :\*\*\s*([^\n]+)/i;
    const maxEventsPerDayRegex = /\*\*MaxEventsPerDay :\*\*\s*(\d+)/i;
    const minGapBetweenEventsRegex = /\*\*MinGapBetweenEvents :\*\*\s*(\d+)/i;
    const maxConsecutiveHoursRegex = /\*\*MaxConsecutiveHours :\*\*\s*(\d+)/i;
    const maxHoursPerWeekRegex = /\*\*MaxHoursPerWeek :\*\*\s*(\d+)/i;

    const nameMatch = aiResponse.match(nameRegex);
    const descriptionMatch = aiResponse.match(descriptionRegex);
    const maxEventsPerDayMatch = aiResponse.match(maxEventsPerDayRegex);
    const minGapBetweenEventsMatch = aiResponse.match(minGapBetweenEventsRegex);
    const maxConsecutiveHoursMatch = aiResponse.match(maxConsecutiveHoursRegex);
    const maxHoursPerWeekMatch = aiResponse.match(maxHoursPerWeekRegex);

    if (!nameMatch) {
      return null;
    }

    // Extraire les valeurs
    const name = nameMatch[1].trim();
    const description = descriptionMatch ? descriptionMatch[1].trim() : undefined;
    const maxEventsPerDay = maxEventsPerDayMatch 
      ? parseInt(maxEventsPerDayMatch[1]) 
      : 0;
    const minGapBetweenEvents = minGapBetweenEventsMatch 
      ? parseInt(minGapBetweenEventsMatch[1]) 
      : 0;
    const maxConsecutiveHours = maxConsecutiveHoursMatch 
      ? parseInt(maxConsecutiveHoursMatch[1]) 
      : 0;
    const maxHoursPerWeek = maxHoursPerWeekMatch 
      ? parseInt(maxHoursPerWeekMatch[1]) 
      : 0;

    return {
      name,
      description,
      maxEventsPerDay,
      minGapBetweenEvents,
      maxConsecutiveHours,
      maxHoursPerWeek
    };
  };

  // Fonction pour créer une règle en utilisant l'API
  const createRuleWithAPI = async (
    ruleInfo: ExtractedRuleInfo,
  ): Promise<boolean> => {
    try {
      setProcessingEvent(true);

      // Préparer les données pour l'API
      const ruleData = {
        name: ruleInfo.name,
        description: ruleInfo.description || "",
        maxEventsPerDay: ruleInfo.maxEventsPerDay,
        minGapBetweenEvents: ruleInfo.minGapBetweenEvents,
        maxConsecutiveHours: ruleInfo.maxConsecutiveHours,
        maxHoursPerWeek: ruleInfo.maxHoursPerWeek,
        timeBlocks: [] // Valeur par défaut vide
      };

      // Envoyer les données à l'API
      const response = await fetch('/api/rules/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(ruleData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`API error: ${errorData.error || response.statusText}`);
      }

      // Rafraîchir la liste des règles
      fetchRuleSets();

      // Afficher une notification
      toast({
        title: "Règle créée",
        description: `La règle "${ruleInfo.name}" a été créée avec succès.`,
      });

      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
      console.error(`Error creating rule: ${errorMessage}`);
      
      toast({
        title: "Erreur",
        description: `Impossible de créer la règle: ${errorMessage}`,
        variant: "destructive",
      });
      
      return false;
    } finally {
      setProcessingEvent(false);
    }
  };

  // Fonction pour créer un événement en utilisant les tool calls
  const createEventWithToolCall = async (
    info: ExtractedEventInfo,
  ): Promise<boolean> => {
    try {
      setProcessingEvent(true);

      // Valider les dates
      if (!info.startTime || !info.endTime) {
        const now = new Date();
        info.startTime = addHours(now, 1);
        info.startTime.setMinutes(0, 0, 0);
        info.endTime = addHours(info.startTime, 1);
      }

      const randomColor = getRandomEventColor();

      // Créer l'événement
      const newEvent: FrontEndEvent = {
        id: '',
        title: info.title,
        start: info.startTime,
        end: info.endTime,
        description: info.description || '',
        location: info.location,
        color: randomColor,
        attendees: [],
        type: 'OTHER',
      };

      console.log(
        'Créer un événement avec les données:',
        JSON.stringify(newEvent),
      );

      // Créer un tool call pour ajouter l'événement
      const toolCall: ToolCall = {
        type: 'function',
        name: 'createEvent',
        args: {
          event: newEvent,
        },
      };

      // Envoyer le toolCall à l'API de chat/tools
      const response = await fetch('/api/chat/tools', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          toolCall: toolCall,
          conversation_id: 'calendar-events',
        }),
      });

      const responseText = await response.text();
      console.log("Réponse brute de l'API:", responseText);

      let result;
      try {
        result = JSON.parse(responseText);
      } catch (e) {
        console.error('Impossible de parser la réponse JSON:', e);
        throw new Error('Format de réponse invalide du serveur');
      }

      if (!response.ok) {
        throw new Error(
          `Erreur lors de la création de l'événement: ${result.error || response.statusText}`,
        );
      }

      toast({
        title: 'Événement créé',
        description: `"${info.title}" a été ajouté à votre calendrier`,
        duration: 3000,
      });

      if (onEventCreated) {
        onEventCreated();
      }

      return true;
    } catch (error) {
      console.error("Erreur lors de la création de l'événement:", error);
      toast({
        title: 'Erreur',
        description: "Impossible de créer l'événement",
        variant: 'destructive',
        duration: 3000,
      });
      return false;
    } finally {
      setProcessingEvent(false);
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
        <SheetContent side="right" className="w-64 p-0 flex flex-col">
          <SheetHeader className="p-4 border-b flex-shrink-0">
            <SheetTitle>
              {showRules
                ? "Règles d'Agenda"
                : showChat
                  ? 'Chat Mistral AI'
                  : ''}
            </SheetTitle>
          </SheetHeader>
          <div className="p-4 border-b flex-shrink-0">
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
          </div>

          {showRules ? (
            <ScrollArea className="flex-1">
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
          ) : showChat ? (
            <div className="flex flex-col h-full flex-1">
              <ScrollArea className="flex-1 overflow-y-auto">
                <div className="p-4 space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${
                        message.role === 'user'
                          ? 'justify-end'
                          : 'justify-start'
                      }`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg p-3 ${
                          message.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        {message.content}
                      </div>
                    </div>
                  ))}
                  {isChatLoading && (
                    <div className="flex justify-start">
                      <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <p className="text-sm">
                          Assistant est en train d'écrire...
                        </p>
                      </div>
                    </div>
                  )}
                  {processingEvent && (
                    <div className="flex justify-start">
                      <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                        <Calendar className="w-4 h-4 animate-pulse text-primary" />
                        <p className="text-sm">
                          Création de l'événement en cours...
                        </p>
                      </div>
                    </div>
                  )}
                  {/* Élément invisible pour le défilement automatique */}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              <div className="p-2 border-t flex-shrink-0 bg-background sticky bottom-0 z-10">
                <form
                  onSubmit={handleChatSubmit}
                  className="flex items-center gap-1"
                >
                  <Input
                    placeholder="Posez-moi une question..."
                    value={input}
                    onChange={handleInputChange}
                    disabled={isChatLoading}
                    className="flex-1 h-8 text-sm"
                    autoComplete="off"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    variant="default"
                    disabled={isChatLoading || !input.trim()}
                    className="h-8 px-2 flex-shrink-0"
                  >
                    <SendHorizontal className="w-4 h-4" />
                  </Button>
                </form>
              </div>
            </div>
          ) : null}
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
