import { API_BASE_URL } from '@/config';

import React, { useState, useEffect } from 'react';
import { Calendar, Plus } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import PageHero from '@/components/layout/PageHero';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import CreateEventDialog from '@/components/events/CreateEventDialog';
import EventRegistrationDialog from '@/components/events/EventRegistrationDialog';
import EventsList from '@/components/events/EventsList';

interface Event {
  id: number;
  title: string;
  description: string;
  location: string;
  eventDate: string;
  eventTime: string;
  maxAttendees?: number;
  imageUrl?: string;
  category: string;
  organizer: {
    id: number;
    username: string;
  };
  registrations: Array<{
    user: {
      id: number;
      username: string;
    };
  }>;
  _count: {
    registrations: number;
  };
}

const Events = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showRegistrationDialog, setShowRegistrationDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { isLoggedIn, user } = useAuth();
  const { toast } = useToast();

  const fetchEvents = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/events`);
      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
      toast({
        title: "Error",
        description: "Failed to fetch events",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleRegisterEvent = async (eventId: number) => {
    if (!isLoggedIn) {
      toast({
        title: "Login Required",
        description: "Please login to register for events",
        variant: "destructive",
      });
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/events/${eventId}/register`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Successfully registered for event!",
        });
        fetchEvents(); // Refresh events
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to register for event",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error registering for event:', error);
      toast({
        title: "Error",
        description: "Failed to register for event",
        variant: "destructive",
      });
    }
  };

  const isUserRegistered = (event: Event) => {
    return event.registrations.some(reg => reg.user.id === parseInt(user?.id || '0'));
  };

  const filteredEvents = events.filter(event => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return event.title.toLowerCase().includes(query) ||
           event.description.toLowerCase().includes(query) ||
           event.location.toLowerCase().includes(query) ||
           event.category.toLowerCase().includes(query);
  });

  return (
    <MainLayout>
      <div className="w-full max-w-full space-y-5 overflow-x-hidden">
        <PageHero
          art="/art/events.svg"
          eyebrow="Events"
          kana="イベント"
          title="Meetups, demo days and late-night hackathons."
          description="Find what's on near you, or host something for founders in your city."
          loading={loading}
          stats={[{ label: 'upcoming', value: events.length, icon: Calendar }]}
          search={{ value: searchQuery, onChange: setSearchQuery, placeholder: 'Search events, cities, topics' }}
        />

        {/* Single Events Container */}
        <div className="space-y-0 w-full max-w-full">
          {/* Events Content */}
          <div className="panel p-5 sm:p-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg">All events</h2>
                  <p className="text-sm text-muted-foreground" aria-live="polite">
                    {loading ? 'Loading…' : searchQuery ? `${filteredEvents.length} match "${searchQuery}"` : `${filteredEvents.length} upcoming`}
                  </p>
                </div>
                {isLoggedIn && (
                  <Button onClick={() => setShowCreateDialog(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Event
                  </Button>
                )}
              </div>

              <EventsList 
                events={filteredEvents}
                onEventSelect={(event) => {
                  setSelectedEvent(event);
                  setShowRegistrationDialog(true);
                }}
                onRegister={handleRegisterEvent}
                isUserRegistered={isUserRegistered}
                isLoggedIn={isLoggedIn}
              />
            </div>
          </div>
        </div>

        {/* Create Event Dialog */}
        <CreateEventDialog
          open={showCreateDialog}
          onOpenChange={setShowCreateDialog}
          onEventCreated={fetchEvents}
        />

        {/* Event Registration Dialog */}
        <EventRegistrationDialog
          open={showRegistrationDialog}
          onOpenChange={setShowRegistrationDialog}
          event={selectedEvent}
          onRegister={handleRegisterEvent}
          isRegistered={selectedEvent ? isUserRegistered(selectedEvent) : false}
        />
      </div>
    </MainLayout>
  );
};

export default Events;
