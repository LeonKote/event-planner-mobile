import { useEffect, useState } from 'react';
import EventCard from '../components/EventCard';
import { userService } from '../services/user';
import { mapApiEventToAppEvent } from '../services/events';
import { Event } from '../types';
import styles from './EventsScreen.module.css';

interface EventsScreenProps {
  onEventClick: (id: string) => void;
}

export default function EventsScreen({ onEventClick }: EventsScreenProps) {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await userService.getMyEvents();
        setEvents(data.map(mapApiEventToAppEvent));
      } catch (e) {
        console.error('Failed to fetch events:', e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchEvents();
  }, []);

  return (
    <div className={styles.container}>
      {isLoading ? (
        <div style={{ color: 'white', padding: 20 }}>Загрузка...</div>
      ) : (
        <div className={styles.eventsList}>
          {events.map(event => (
            <EventCard key={event.id} event={event} onClick={onEventClick} />
          ))}
        </div>
      )}
    </div>
  );
}
