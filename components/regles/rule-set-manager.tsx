'use client';

import { useState } from 'react';
import { useRules } from '@/context/rules-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from '@/components/ui/use-toast';
import {
  Plus,
  Save,
  ChevronDown,
  Trash2,
  Edit,
  FileText,
  RotateCcw,
  ArrowLeft,
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { format } from 'date-fns';

export function RuleSetManager() {
  const {
    activeRuleSet,
    ruleSets,
    createNewRuleSet,
    updateRuleSetName,
    deleteRuleSet,
    setActiveRuleSet,
    saveActiveRuleSet,
    resetActiveRuleSet,
    hasUnsavedChanges,
  } = useRules();

  const [newRuleSetName, setNewRuleSetName] = useState('');
  const [editRuleSetName, setEditRuleSetName] = useState('');
  const [isNewDialogOpen, setIsNewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isUnsavedDialogOpen, setIsUnsavedDialogOpen] = useState(false);
  const [pendingRuleSetId, setPendingRuleSetId] = useState<string | null>(null);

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
    setIsNewDialogOpen(false);

    toast({
      title: 'Rule set created',
      description: `"${newRuleSetName}" has been created.`,
    });
  };

  const handleSaveChanges = () => {
    saveActiveRuleSet();
    toast({
      title: 'Rule set saved',
      description: `"${activeRuleSet?.name}" has been saved.`,
    });
  };

  const handleUpdateName = () => {
    if (!activeRuleSet) return;

    if (!editRuleSetName.trim()) {
      toast({
        title: 'Name required',
        description: 'Please enter a name for your rule set.',
        variant: 'destructive',
      });
      return;
    }

    updateRuleSetName(activeRuleSet.id, editRuleSetName);
    setIsEditDialogOpen(false);

    toast({
      title: 'Name updated',
      description: `Rule set name has been updated to "${editRuleSetName}".`,
    });
  };

  const handleDelete = () => {
    if (!activeRuleSet) return;

    const name = activeRuleSet.name;
    deleteRuleSet(activeRuleSet.id);
    setIsDeleteDialogOpen(false);

    toast({
      title: 'Rule set deleted',
      description: `"${name}" has been deleted.`,
    });
  };

  const handleReset = () => {
    resetActiveRuleSet();
    toast({
      title: 'Changes discarded',
      description: 'All unsaved changes have been discarded.',
    });
  };

  const handleSelectRuleSet = (id: string) => {
    if (hasUnsavedChanges) {
      setPendingRuleSetId(id);
      setIsUnsavedDialogOpen(true);
    } else {
      setActiveRuleSet(id);
    }
  };

  const confirmSwitchRuleSet = (save: boolean) => {
    if (save && activeRuleSet) {
      saveActiveRuleSet();
    }

    if (pendingRuleSetId) {
      setActiveRuleSet(pendingRuleSetId);
      setPendingRuleSetId(null);
    }

    setIsUnsavedDialogOpen(false);
  };

  return (
    <div className="flex items-center gap-2">
      {activeRuleSet ? (
        <>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                {activeRuleSet.name}
                <ChevronDown className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Rule Sets</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {ruleSets.map((ruleSet: any) => (
                <DropdownMenuItem
                  key={ruleSet.id}
                  onClick={() => handleSelectRuleSet(ruleSet.id)}
                  className={activeRuleSet.id === ruleSet.id ? 'bg-muted' : ''}
                >
                  {ruleSet.name}
                  <span className="ml-2 text-xs text-muted-foreground">
                    {format(new Date(ruleSet.updatedAt), 'MMM d, yyyy')}
                  </span>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <Dialog open={isNewDialogOpen} onOpenChange={setIsNewDialogOpen}>
                <DialogTrigger asChild>
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                    <Plus className="w-4 h-4 mr-2" />
                    New Rule Set
                  </DropdownMenuItem>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Rule Set</DialogTitle>
                    <DialogDescription>
                      Enter a name for your new rule set.
                    </DialogDescription>
                  </DialogHeader>
                  <Input
                    value={newRuleSetName}
                    onChange={(e) => setNewRuleSetName(e.target.value)}
                    placeholder="Rule Set Name"
                    className="mt-4"
                  />
                  <DialogFooter className="mt-4">
                    <Button
                      variant="outline"
                      onClick={() => setIsNewDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button onClick={handleCreateNew}>Create</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <DropdownMenuItem onClick={() => setActiveRuleSet(null)}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Listing
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" title="Rename Rule Set">
                <Edit className="w-4 h-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Rename Rule Set</DialogTitle>
                <DialogDescription>
                  Enter a new name for &quot;{activeRuleSet.name}&quot;.
                </DialogDescription>
              </DialogHeader>
              <Input
                value={editRuleSetName}
                onChange={(e) => setEditRuleSetName(e.target.value)}
                placeholder="Rule Set Name"
                className="mt-4"
                onFocus={() => setEditRuleSetName(activeRuleSet.name)}
              />
              <DialogFooter className="mt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsEditDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button onClick={handleUpdateName}>Update</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <AlertDialog
            open={isDeleteDialogOpen}
            onOpenChange={setIsDeleteDialogOpen}
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsDeleteDialogOpen(true)}
              title="Delete Rule Set"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Rule Set</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete &quot;{activeRuleSet.name}
                  &quot;? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-destructive text-destructive-foreground"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          {hasUnsavedChanges && (
            <>
              <Button
                variant="outline"
                size="icon"
                onClick={handleReset}
                title="Discard Changes"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>

              <Button
                onClick={handleSaveChanges}
                className="flex items-center gap-2"
                title="Save Changes"
              >
                <Save className="w-4 h-4" />
                Save Changes
              </Button>
            </>
          )}
        </>
      ) : (
        <Dialog open={isNewDialogOpen} onOpenChange={setIsNewDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Create Rule Set
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Rule Set</DialogTitle>
              <DialogDescription>
                Enter a name for your new rule set.
              </DialogDescription>
            </DialogHeader>
            <Input
              value={newRuleSetName}
              onChange={(e) => setNewRuleSetName(e.target.value)}
              placeholder="Rule Set Name"
              className="mt-4"
            />
            <DialogFooter className="mt-4">
              <Button
                variant="outline"
                onClick={() => setIsNewDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleCreateNew}>Create</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      <AlertDialog
        open={isUnsavedDialogOpen}
        onOpenChange={setIsUnsavedDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unsaved Changes</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved changes in the current rule set. Would you like
              to save them before switching?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => confirmSwitchRuleSet(false)}>
              Discard Changes
            </AlertDialogCancel>
            <AlertDialogAction onClick={() => confirmSwitchRuleSet(true)}>
              Save Changes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
