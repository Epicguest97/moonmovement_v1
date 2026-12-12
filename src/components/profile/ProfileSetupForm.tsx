import { API_BASE_URL } from '@/config';
import Logo from '@/components/brand/Logo';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';

const ProfileSetupForm = () => {
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  useEffect(() => {
    // If username is stored from signup, use it
    const storedUsername = localStorage.getItem('username');
    if (storedUsername) {
      setUsername(storedUsername);
    } else if (user?.username) {
      setUsername(user.username);
    }
  }, [user]);

  const handleProfilePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfilePhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const formData = new FormData();
      // Use displayName instead of name to match your schema
      formData.append('displayName', name);
      formData.append('bio', bio);
      if (profilePhoto) formData.append('profileImage', profilePhoto);

      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication token not found');

      const res = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
          // Don't set Content-Type when using FormData
        },
        body: formData
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create profile');

      updateUser({
        bio,
        displayName: name,
        profileImage: data.user?.profileImage || data.profileImage,
      });
      
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Brand side: the launch scene */}
      <aside className="relative hidden overflow-hidden border-r border-sidebar-border md:flex md:w-1/2 lg:w-3/5">
        <img
          src="/art/launch.svg"
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: '70% center' }}
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-background/80 via-transparent to-background/70" />
        <div className="relative flex w-full flex-col justify-between p-10 lg:p-14">
          <Logo />
          <div className="max-w-md">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-primary">Step 2 of 2</p>
            <h1 className="text-[2.4rem] leading-[1.08] lg:text-[3rem]">Tell the community who's building.</h1>
            <p className="mt-4 text-foreground/75">
              A name, a line about what you're working on and your city. That's enough for people nearby to find you.
            </p>
          </div>
        </div>
      </aside>

      {/* Form side */}
      <div className="relative z-10 flex w-full">
        <div className="flex w-full items-center justify-center px-4 py-12 md:px-8">
          <Card className="panel w-full max-w-md border-sidebar-border bg-sidebar">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold text-foreground">Complete your profile</CardTitle>
              <CardDescription className="text-muted-foreground">
                Let's set up your profile before you start exploring
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name field */}
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-foreground">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-sidebar-accent border-sidebar-border text-foreground"
                  />
                </div>
                
                {/* Bio field */}
                <div className="space-y-2">
                  <Label htmlFor="bio" className="text-foreground">Bio</Label>
                  <Textarea
                    id="bio"
                    placeholder="Tell us about yourself..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="bg-sidebar-accent border-sidebar-border text-foreground min-h-[80px]"
                  />
                </div>

                {/* Profile photo upload */}
                <div className="space-y-2">
                  <Label htmlFor="profilePhoto" className="text-foreground">Profile Photo</Label>
                  <div className="flex items-center gap-4">
                    {profilePhotoPreview && (
                      <div className="w-16 h-16 rounded-full overflow-hidden">
                        <img 
                          src={profilePhotoPreview} 
                          alt="Profile preview" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <Input
                      id="profilePhoto"
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePhotoChange}
                      className="bg-sidebar-accent border-sidebar-border text-foreground"
                    />
                  </div>
                </div>

                {error && <div className="text-destructive text-sm">{error}</div>}
                
                <Button 
                  type="submit" 
                  className="w-full bg-sidebar-primary hover:bg-sidebar-primary/90"
                  disabled={isLoading}
                >
                  {isLoading ? 'Saving…' : 'Finish setup'}
                </Button>
                
                <div className="text-center">
                  <Button
                    variant="ghost" 
                    onClick={() => navigate('/')}
                    className="text-muted-foreground hover:text-foreground text-sm"
                  >
                    Skip for now
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProfileSetupForm;