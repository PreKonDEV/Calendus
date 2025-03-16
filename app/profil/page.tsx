'use client';

import type React from 'react';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Calendar, ArrowLeft, Save, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import ClipLoader from 'react-spinners/ClipLoader';
import { SignOutButton } from '@clerk/nextjs';

export default function ProfilePage() {
  const { user, isLoaded, isSignedIn } = useUser();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
  });

  useEffect(() => {
    if (!isSignedIn) {
      router.push('/landing');
    }
  }, [isSignedIn, router]);

  useEffect(() => {
    if (isLoaded) {
      if (user) {
        setFormData({
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          email: user.primaryEmailAddress?.emailAddress || '',
        });
      }
      setLoading(false);
    }
  }, [isLoaded, isSignedIn, user, router]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    setError(null);

    try {
      // Update user data with Clerk
      await user?.update({
        firstName: formData.firstName,
        lastName: formData.lastName,
      });

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError('Échec de la mise à jour du profil. Veuillez réessayer.');
      console.error('Error updating profile:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleConnectAccount = async (
    strategy: 'oauth_google' | 'oauth_microsoft',
  ) => {
    try {
      const redirectUrl = `${window.location.origin}/profil`;
      const externalAccount = await user?.createExternalAccount({
        strategy,
        redirectUrl,
      });
      if (externalAccount?.verification?.externalVerificationRedirectURL) {
        const newWindow = window.open(
          externalAccount.verification.externalVerificationRedirectURL,
          '_blank',
          'width=500,height=600',
        );
        const interval = setInterval(() => {
          if (newWindow?.location.href.includes('/profil')) {
            newWindow.close();
            clearInterval(interval);
          }
        }, 1000);
      }
    } catch (err) {
      console.error(`Error connecting ${strategy} account:`, err);
    }
  };

  const handleDisconnectAccount = async (accountId: string) => {
    try {
      await user?.externalAccounts
        .find((account) => account.id === accountId)
        ?.destroy();
    } catch (err) {
      console.error(`Error disconnecting account:`, err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-background">
        <ClipLoader color="#4A90E2" loading={loading} size={150} />
        <p className="mt-4 text-lg text-muted-foreground">
          Loading, please wait...
        </p>
      </div>
    );
  }

  return (
    <div className="container max-w-5xl py-8">
      <div className="flex-grow text-center">
        <h1 className="text-3xl font-bold">Paramètres du Profil</h1>
      </div>
      <div className="flex items-center mb-8">
        <Button
          variant="ghost"
          onClick={() => router.push('/calendar')}
          className="mr-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour au Calendrier
        </Button>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="mb-8">
          <TabsTrigger value="profile">Profil</TabsTrigger>
          <TabsTrigger value="connections">Connexions</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations du Profil</CardTitle>
              <CardDescription>
                Mettez à jour vos informations personnelles.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-8">
                <div className="flex flex-col items-center space-y-4 md:w-1/3">
                  <Avatar className="h-32 w-32">
                    <AvatarImage
                      src={user?.imageUrl}
                      alt={user?.fullName || 'User'}
                    />
                    <AvatarFallback className="text-4xl">
                      {user?.firstName?.[0]}
                      {user?.lastName?.[0]}q
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-center">
                    <h3 className="text-xl font-medium">{user?.fullName}</h3>
                    <p className="text-sm text-muted-foreground">
                      {user?.primaryEmailAddress?.emailAddress}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <Badge
                      variant="outline"
                      className="flex items-center gap-1"
                    >
                      <Calendar className="h-3 w-3" />
                      Inscrit le{' '}
                      {new Date(user?.createdAt || '').toLocaleDateString()}
                    </Badge>
                  </div>
                </div>

                <Separator orientation="vertical" className="hidden md:block" />

                <form onSubmit={handleSubmit} className="space-y-6 md:w-2/3">
                  {success && (
                    <Alert className="bg-green-50 text-green-800 border-green-200">
                      <AlertDescription>
                        Profil mis à jour avec succès !
                      </AlertDescription>
                    </Alert>
                  )}

                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>
                        {error
                          ? 'Échec de la mise à jour du profil. Veuillez réessayer.'
                          : ''}
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">Prénom</Label>
                      <Input
                        id="firstName"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Nom</Label>
                      <Input
                        id="lastName"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      value={formData.email}
                      disabled
                      className="bg-muted"
                    />
                  </div>
                </form>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <div className="flex-grow">
                <SignOutButton>
                  <Button className="mr-2" variant="destructive">
                    Déconnexion
                  </Button>
                </SignOutButton>
                <Button
                  variant="outline"
                  onClick={() => router.push('/calendar')}
                >
                  Annuler
                </Button>
              </div>
              <Button onClick={handleSubmit} disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Enregistrement...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Enregistrer
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="connections" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Connections</CardTitle>
              <CardDescription>
                Connecter vos comptes (un seul compte de chaque fournisseur peut
                être lié pour l&apos;instant)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {user?.externalAccounts.map((account) => (
                  <div
                    key={account.id}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src={
                            account.provider === 'google'
                              ? '/google-icon.svg'
                              : '/microsoft-icon.svg'
                          }
                          alt={account.provider}
                        />
                        <AvatarFallback>
                          {account.provider.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">
                          {account.emailAddress}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {account.provider}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDisconnectAccount(account.id)}
                    >
                      Déconnecter
                    </Button>
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <Button
                  onClick={() => handleConnectAccount('oauth_google')}
                  className="mr-2"
                >
                  Lier un compte Google
                </Button>
                <Button onClick={() => handleConnectAccount('oauth_microsoft')}>
                  Lier un compte Microsoft
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
