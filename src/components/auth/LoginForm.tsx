import { API_BASE_URL } from '@/config';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import AuthAside from './AuthAside';
import Logo from '@/components/brand/Logo';

interface LoginFormProps {
  onSwitchToSignup: () => void;
}

// Declare Google type
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          renderButton: (element: HTMLElement, options: any) => void;
          prompt: () => void;
        }
      }
    }
  }
}

const LoginForm = ({ onSwitchToSignup }: LoginFormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login, logout } = useAuth();

  // Ensure we're starting with a fresh session
  useEffect(() => {
    // Log out existing user to prevent session conflicts
    logout();
  }, [logout]);

  useEffect(() => {
    // Initialize Google Sign-In
    if (window.google) {
      window.google.accounts.id.initialize({
        client_id: '971351411666-mq31r82qcak4iarqdq5gfr4k4741f4cq.apps.googleusercontent.com',
        callback: handleGoogleResponse,
        ux_mode: 'popup', // Use popup to avoid redirect issues
        cancel_on_tap_outside: true
      });
      
      // Render the button
      window.google.accounts.id.renderButton(
        document.getElementById("googleSignInButton")!,
        { theme: "outline", size: "large", width: 250 }
      );
    }
  }, []);

  const handleGoogleResponse = async (response: any) => {
    setIsLoading(true);
    setError('');
    
    try {
      // Make sure credential is available
      if (!response.credential) {
        throw new Error('No credential received from Google');
      }
      
      const res = await fetch(`${API_BASE_URL}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          googleToken: response.credential,  
          tokenId: response.credential,
          credential: response.credential 
        })
      });
      
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || data.details || 'Google login failed');
      }
      
      const data = await res.json();
      
      if (!data.token || !data.user) {
        throw new Error('Invalid response from server');
      }
      
      handleLogin(data.user, data.token);
    } catch (err: any) {
      console.error('Auth error:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (userData: any, token: string) => {
    login(userData, token);
    
    // Check if user has a complete profile
    // You might want to check a specific field that indicates if profile setup is needed
    if (!userData.profileComplete) {
      navigate('/profile-setup');
    } else {
      navigate('/'); // Redirect to homepage if profile is complete
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      handleLogin(data.user, data.token);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-background">
      <div className="flex min-h-screen w-full">
        <AuthAside />
        
        {/* Right side - Login form */}
        <div className="flex w-full flex-1 flex-col items-center justify-center p-6 md:p-10">
          <Logo className="mb-10 self-start md:hidden" />
          <Card className="w-full max-w-sm border-0 bg-transparent shadow-none">
            <CardHeader className="px-0 text-left">
              <CardTitle className="font-display text-[1.75rem] font-normal text-foreground">Welcome back</CardTitle>
              <CardDescription className="text-muted-foreground">
                Log in to pick up where you left off.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-foreground">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-11 bg-sidebar border-sidebar-border text-foreground focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-primary"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-foreground">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-11 bg-sidebar border-sidebar-border text-foreground focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-primary"
                  />
                </div>

                {error && <div className="text-sm text-destructive">{error}</div>}
                
                <Button 
                  type="submit" 
                  className="h-11 w-full font-bold"
                  disabled={isLoading}
                >
                  {isLoading ? 'Logging in…' : 'Log in'}
                </Button>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-sidebar-border"></span>
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-background px-3 text-muted-foreground">or</span>
                  </div>
                </div>
                
                <div className="flex justify-center">
                  <div id="googleSignInButton"></div>
                </div>
              </form>
              
              <div className="mt-6 text-center">
                <p className="text-muted-foreground">
                  Don't have an account?{' '}
                  <button
                    onClick={onSwitchToSignup}
                    className="text-sidebar-primary hover:underline font-medium"
                  >
                    Sign up
                  </button>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
