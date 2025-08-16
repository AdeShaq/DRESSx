'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Chrome } from 'lucide-react';

export function AuthModal() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authView, setAuthView] = useState<'sign_in' | 'sign_up'>('sign_in');
  const { toast } = useToast();
  const router = useRouter();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      toast({ title: 'Signed in successfully!' });
      // The dialog should close automatically as the parent component will re-render.
    } catch (error) {
      if (error instanceof Error) {
        toast({ title: 'Sign In Error', description: error.message, variant: 'destructive' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      toast({ title: 'Check your email!', description: 'We sent a confirmation link to your email. Please verify your account before choosing a plan.' });
      router.push('/subscribe');
    } catch (error) {
      if (error instanceof Error) {
        toast({ title: 'Sign Up Error', description: error.message, variant: 'destructive' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/auth/callback`,
            },
        });
        if (error) throw error;
    } catch (error) {
        if (error instanceof Error) {
            toast({ title: 'Google Sign In Error', description: error.message, variant: 'destructive' });
        }
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Login</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{authView === 'sign_in' ? 'Sign In' : 'Create an Account'}</DialogTitle>
          <DialogDescription>
            {authView === 'sign_in'
              ? 'Enter your credentials to access your account.'
              : 'Sign up to start creating your virtual outfits.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={authView === 'sign_in' ? handleSignIn : handleSignUp} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="m@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {authView === 'sign_in' ? 'Sign In' : 'Sign Up'}
          </Button>
        </form>
        <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
            </div>
        </div>
        <Button variant="outline" className="w-full" onClick={handleGoogleSignIn}>
            <Chrome className="mr-2 h-4 w-4" />
            Google
        </Button>
        <div className="mt-4 text-center text-sm">
          {authView === 'sign_in' ? (
            <>
              Don&apos;t have an account?{' '}
              <Button variant="link" className="p-0 h-auto" onClick={() => setAuthView('sign_up')}>
                Sign Up
              </Button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <Button variant="link" className="p-0 h-auto" onClick={() => setAuthView('sign_in')}>
                Sign In
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
