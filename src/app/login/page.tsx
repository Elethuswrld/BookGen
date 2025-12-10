'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@/firebase';
import { signInAnonymously } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { User as UserIcon, Loader2 } from 'lucide-react';
import { AppHeader } from '../components/app-header';

export default function LoginPage() {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  const handleAnonymousSignIn = async () => {
    if (!auth) return;
    setIsSigningIn(true);
    try {
      await signInAnonymously(auth);
      // The onAuthStateChanged listener in the provider will handle the redirect
    } catch (error) {
      console.error('Error signing in anonymously:', error);
      setIsSigningIn(false);
    }
  };

  if (isUserLoading || user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
        <AppHeader />
        <div className="flex-1 flex items-center justify-center bg-background">
            <Card className="w-full max-w-sm">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl font-headline">Welcome to BookGen</CardTitle>
                    <CardDescription>Sign in to continue to your library</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                    <Button onClick={handleAnonymousSignIn} disabled={isSigningIn}>
                        {isSigningIn ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <UserIcon className="mr-2 h-4 w-4" />
                        )}
                        {isSigningIn ? 'Signing in...' : 'Sign in as Guest'}
                    </Button>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
