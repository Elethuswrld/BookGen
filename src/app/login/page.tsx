'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@/firebase';
import { 
  signInAnonymously, 
  signInWithPopup, 
  GoogleAuthProvider,
  signInWithEmailAndPassword
} from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { User as UserIcon, Loader2, KeyRound } from 'lucide-react';
import { AppHeader } from '../components/app-header';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { GoogleIcon } from '../components/google-icon';

export default function LoginPage() {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [signInMethod, setSignInMethod] = useState<'google' | 'email' | 'guest' | null>(null);

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  const handleSignIn = async (method: 'google' | 'email' | 'guest') => {
    if (!auth) return;
    setIsSigningIn(true);
    setSignInMethod(method);
    try {
      if (method === 'google') {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
      } else if (method === 'email') {
        if (!email || !password) {
            toast({ title: "Email and password are required", variant: 'destructive' });
            setIsSigningIn(false);
            return;
        }
        await signInWithEmailAndPassword(auth, email, password);
      } else if (method === 'guest') {
        await signInAnonymously(auth);
      }
      // The onAuthStateChanged listener in the provider will handle the redirect
    } catch (error: any) {
      console.error(`Error signing in with ${method}:`, error);
      toast({
        title: "Sign-in Failed",
        description: error.message || "An unexpected error occurred.",
        variant: "destructive"
      });
      setIsSigningIn(false);
      setSignInMethod(null);
    }
  };
  
  if (isUserLoading || user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const getButtonContent = (method: 'google' | 'email' | 'guest') => {
    if (isSigningIn && signInMethod === method) {
      return (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Signing in...
        </>
      );
    }
    if (method === 'google') {
        return <><GoogleIcon className="mr-2 h-4 w-4" /> Sign in with Google</>
    }
    if (method === 'email') {
        return <><KeyRound className="mr-2 h-4 w-4" /> Sign in with Email</>
    }
    return <><UserIcon className="mr-2 h-4 w-4" /> Continue as Guest</>;
  };

  return (
    <div className="min-h-screen flex flex-col">
        <AppHeader />
        <div className="flex-1 flex items-center justify-center bg-background p-4">
            <Card className="w-full max-w-sm">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl font-headline">Welcome Back</CardTitle>
                    <CardDescription>Sign in to continue to your library</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                    <Button onClick={() => handleSignIn('google')} disabled={isSigningIn} variant="outline">
                        {getButtonContent('google')}
                    </Button>
                    
                    <div className="relative">
                        <Separator />
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-2 bg-card text-xs text-muted-foreground">OR</div>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" placeholder="m@example.com" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSigningIn} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={isSigningIn} />
                        </div>
                        <Button onClick={() => handleSignIn('email')} disabled={isSigningIn} className="w-full">
                            {getButtonContent('email')}
                        </Button>
                    </div>

                    <Separator />

                    <Button onClick={() => handleSignIn('guest')} disabled={isSigningIn} variant="secondary">
                        {getButtonContent('guest')}
                    </Button>
                </CardContent>
                <CardFooter className="justify-center text-sm">
                    <p>Don't have an account? <Link href="/signup" className="font-semibold underline">Sign up</Link></p>
                </CardFooter>
            </Card>
        </div>
    </div>
  );
}
