'use client';

import { useState } from 'react';
import { useRules } from '@/context/rules-context';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';
import { RulesModal } from './rules-modal';
import {
  ChevronDown,
  ChevronRight,
  Edit,
  Eye,
  Plus,
  Trash2,
  Clock,
  Calendar,
  LayoutGrid,
  Repeat,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function RulesListing() {
  const { ruleSets, createNewRuleSet, deleteRuleSet, setActiveRuleSet } =
    useRules();
  const [expandedSections, setExpandedSections] = useState<
    Record<string, Set<string>>
  >({});
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [newRuleSetName, setNewRuleSetName] = useState('');
  const [selectedRuleSet, setSelectedRuleSet] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'view' | 'edit'>('view');

  const handleCreateNew = () => {
    if (!newRuleSetName.trim()) {
      toast({
        title: 'Name required',
        description: 'Please enter a name for your rule set.',
        variant: 'destructive',
      });
      return;
    }

    createNewRuleSet(newRuleSetName);
    setNewRuleSetName('');
    setIsCreateModalOpen(false);

    toast({
      title: 'Rule set created',
      description: `"${newRuleSetName}" has been created.`,
    });
  };

  const handleDeleteRuleSet = (ruleSetId: string, name: string) => {
    deleteRuleSet(ruleSetId);
    toast({
      title: 'Rule set deleted',
      description: `"${name}" has been deleted.`,
    });
  };

  const toggleSection = (ruleSetId: string, section: string) => {
    setExpandedSections((prev) => {
      const newState = { ...prev };
      if (!newState[ruleSetId]) {
        newState[ruleSetId] = new Set();
      }

      if (newState[ruleSetId].has(section)) {
        newState[ruleSetId].delete(section);
      } else {
        newState[ruleSetId].add(section);
      }

      return newState;
    });
  };

  const isSectionExpanded = (ruleSetId: string, section: string): boolean => {
    return expandedSections[ruleSetId]?.has(section) || false;
  };

  const formatTime = (time: string) => {
    if (!time) return 'Not set';
    return time;
  };

  const openViewModal = (ruleSet: any) => {
    setSelectedRuleSet(ruleSet);
    setViewMode('view');
    setIsViewModalOpen(true);
  };

  const openEditModal = (ruleSet: any) => {
    setSelectedRuleSet(ruleSet);
    setViewMode('edit');
    setIsEditModalOpen(true);
  };

  const refreshRuleSets = () => {
    // This will be called after saving to refresh the view
    setIsEditModalOpen(false);
    setIsViewModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">My Rule Sets</h2>
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Create Rule Set
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Rule Set</DialogTitle>
              <p className="text-sm text-muted-foreground">
                Enter a name for your new rule set and configure it.
              </p>
            </DialogHeader>
            <div className="py-4 space-y-4">
              <div className="space-y-2">
                <Input
                  placeholder="Rule Set Name"
                  value={newRuleSetName}
                  onChange={(e) => setNewRuleSetName(e.target.value)}
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setIsCreateModalOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleCreateNew}>Create & Configure</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {ruleSets.length === 0 ? (
        <Card className="bg-muted/50">
          <CardContent className="flex flex-col items-center justify-center py-8 text-center">
            <p className="mb-4 text-muted-foreground">
              You don't have any rule sets yet. Create one to get started.
            </p>
            <Button
              variant="outline"
              onClick={() => setIsCreateModalOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Rule Set
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {ruleSets.map((ruleSet: any) => (
            <Card key={ruleSet.id} className="overflow-hidden">
              <CardHeader className="pb-3 bg-muted/20">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{ruleSet.name}</CardTitle>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openViewModal(ruleSet)}
                      title="View Rule Set"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditModal(ruleSet)}
                      title="Edit Rule Set"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <ChevronDown className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => openViewModal(ruleSet)}
                        >
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => openEditModal(ruleSet)}
                        >
                          Edit Rule Set
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() =>
                            handleDeleteRuleSet(ruleSet.id, ruleSet.name)
                          }
                        >
                          Delete Rule Set
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <CardDescription className="text-xs">
                  Last updated{' '}
                  {new Date(ruleSet.updatedAt).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Collapsible className="border-t">
                  <CollapsibleTrigger
                    className="flex items-center justify-between w-full p-4 text-left"
                    onClick={() => toggleSection(ruleSet.id, 'summary')}
                  >
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-primary" />
                      <span className="font-medium">Résumé des règles</span>
                    </div>
                    {isSectionExpanded(ruleSet.id, 'summary') ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </CollapsibleTrigger>
                  <CollapsibleContent className="p-4 pt-0 border-t bg-muted/20">
                    <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">
                          Max Events Per Day
                        </dt>
                        <dd className="text-sm font-semibold">
                          {ruleSet.maxEventsPerDay || 'Not set'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">
                          Min Gap Between Events
                        </dt>
                        <dd className="text-sm font-semibold">
                          {ruleSet.minGapBetweenEvents
                            ? `${ruleSet.minGapBetweenEvents} minutes`
                            : 'Not set'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">
                          Max Consecutive Hours
                        </dt>
                        <dd className="text-sm font-semibold">
                          {ruleSet.maxConsecutiveHours || 'Not set'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">
                          Max Hours Per Week
                        </dt>
                        <dd className="text-sm font-semibold">
                          {ruleSet.maxHoursPerWeek || 'Not set'}
                        </dd>
                      </div>
                    </dl>
                  </CollapsibleContent>
                </Collapsible>

                <Collapsible className="border-t">
                  <CollapsibleTrigger
                    className="flex items-center justify-between w-full p-4 text-left"
                    onClick={() => toggleSection(ruleSet.id, 'availability')}
                  >
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" />
                      <span className="font-medium">Disponibilité</span>
                    </div>
                    {isSectionExpanded(ruleSet.id, 'availability') ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </CollapsibleTrigger>
                  <CollapsibleContent className="p-4 pt-0 border-t bg-muted/20">
                    {ruleSet.timeBlocks && ruleSet.timeBlocks.length > 0 ? (
                      <div className="space-y-2">
                        {ruleSet.timeBlocks.map((block: any, index: number) => (
                          <div key={index} className="flex justify-between">
                            <span className="capitalize">{block.day}</span>
                            <span>
                              {formatTime(block.startTime)} -{' '}
                              {formatTime(block.endTime)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Aucune plage horaire définie
                      </p>
                    )}
                  </CollapsibleContent>
                </Collapsible>
              </CardContent>
              <CardFooter className="p-2 border-t bg-muted/20"></CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* View-only Modal */}
      <RulesModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        ruleSet={selectedRuleSet}
        onSave={refreshRuleSets}
        readOnly={true}
      />

      {/* Edit Modal */}
      <RulesModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        ruleSet={selectedRuleSet}
        onSave={refreshRuleSets}
        readOnly={false}
      />
    </div>
  );
}
