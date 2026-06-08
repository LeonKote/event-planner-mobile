import { useState, useEffect } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import EventCard from '../components/EventCard';
import FilterModal from '../components/FilterModal';
import { eventsService, mapApiEventToAppEvent } from '../services/events';
import { Event } from '../types';
import styles from './ArchiveScreen.module.css';

interface ArchiveScreenProps {
  onEventClick: (id: string) => void;
}

export default function ArchiveScreen({ onEventClick }: ArchiveScreenProps) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState(0);
  const [currentFilters, setCurrentFilters] = useState<{ Categories?: string[]; Types?: string[]; VenueFormat?: string; Organizators?: string[]; Start?: string; End?: string; Name?: string }>({});
  const [rawFilterState, setRawFilterState] = useState<{ format: string | null, types: string[], tags: string[], organizers: string[], date: string | null }>({
    format: null, types: [], tags: [], organizers: [], date: null
  });
  const [events, setEvents] = useState<Event[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await eventsService.getArchivedEvents(currentFilters);
        setEvents(data.map(mapApiEventToAppEvent));
      } catch (e) {
        console.error('Failed to fetch events:', e);
      }
    };
    fetchEvents();
  }, [currentFilters]);

  // Handle search by name
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setCurrentFilters(prev => ({ ...prev, Name: searchQuery }));
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  return (
    <div className={styles.container}>
      <div className={styles.searchRow}>
        <div className={styles.searchBar}>
          <Search size={20} className={styles.searchIcon} />
          <input 
            type="text" 
            placeholder="Название мероприятия..." 
            className={styles.searchInput} 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button className={styles.filterBtn} onClick={() => setIsFilterOpen(true)}>
          <SlidersHorizontal size={20} />
          {activeFilters > 0 && <span className={styles.filterBadge}>{activeFilters}</span>}
        </button>
      </div>

      <div className={styles.eventsList}>
        <div className={styles.eventsContent}>
          {events.map(event => (
            <EventCard key={event.id} event={event} onClick={onEventClick} />
          ))}
          {events.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#8E9299' }}>
              Ничего не найдено
            </div>
          )}
        </div>
      </div>

      {isFilterOpen && (
        <FilterModal 
          onClose={() => setIsFilterOpen(false)} 
          initialFormat={rawFilterState.format}
          initialTypes={rawFilterState.types}
          initialTags={rawFilterState.tags}
          initialOrganizers={rawFilterState.organizers}
          initialDate={rawFilterState.date}
          onApply={(count, filters, rawState) => {
            setActiveFilters(count);
            // keep name filter when applying other filters
            setCurrentFilters({ ...filters, Name: searchQuery });
            setRawFilterState(rawState);
            setIsFilterOpen(false);
          }} 
        />
      )}
    </div>
  );
}
