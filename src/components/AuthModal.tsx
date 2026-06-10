import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { useAuth } from '../AuthContext';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AuthModal({ open, onOpenChange }: Props) {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function reset() {
    setUsername('');
    setPassword('');
    setError('');
  }

  async function handleSubmit(endpoint: '/api/signup' | '/api/signin') {
    setError('');
    if (!username.trim() || !password) {
      setError('Username and password are required');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong');
        return;
      }
      login(data.user, data.token);
      reset();
      onOpenChange(false);
    } catch {
      setError('Could not reach the server');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { reset(); onOpenChange(v); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-amber-900">Welcome, Treasure Hunter!</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="signin" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>

          {(['signin', 'signup'] as const).map((tab) => (
            <TabsContent key={tab} value={tab} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor={`${tab}-username`}>Username</Label>
                <Input
                  id={`${tab}-username`}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit(tab === 'signin' ? '/api/signin' : '/api/signup')}
                  autoComplete="username"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${tab}-password`}>Password</Label>
                <Input
                  id={`${tab}-password`}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit(tab === 'signin' ? '/api/signin' : '/api/signup')}
                  autoComplete={tab === 'signup' ? 'new-password' : 'current-password'}
                />
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <Button
                className="w-full bg-amber-600 hover:bg-amber-700 text-white"
                onClick={() => handleSubmit(tab === 'signin' ? '/api/signin' : '/api/signup')}
                disabled={loading}
              >
                {loading ? 'Loading...' : tab === 'signin' ? 'Sign In' : 'Sign Up'}
              </Button>
            </TabsContent>
          ))}
        </Tabs>

        <div className="relative my-2">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-amber-300" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-amber-600">or</span>
          </div>
        </div>

        <Button
          variant="outline"
          className="w-full border-amber-400 text-amber-800 hover:bg-amber-50"
          onClick={() => { reset(); onOpenChange(false); }}
        >
          Play as Guest
        </Button>
      </DialogContent>
    </Dialog>
  );
}
