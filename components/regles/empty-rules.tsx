'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Book, Plus } from 'lucide-react';

export function EmptyRules({ onCreate }: { onCreate: () => void }) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Aucune Règle Définie</CardTitle>
        <CardDescription>
          Vous n&apos;avez pas encore défini de règles de planification
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center py-10 space-y-6">
        <div className="flex flex-col items-center justify-center">
          <div className="p-4 mb-4 rounded-full bg-primary/10">
            <Book className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-lg font-medium">Commencez avec vos Règles</h3>
          <p className="max-w-md mt-2 text-center text-muted-foreground">
            Les règles d&apos;agenda vous aident à automatiser votre
            planification en définissant vos préférences et contraintes.
          </p>
        </div>
      </CardContent>
      <CardFooter className="flex justify-center">
        <Button onClick={onCreate} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Créer mes Règles
        </Button>
      </CardFooter>
    </Card>
  );
}
