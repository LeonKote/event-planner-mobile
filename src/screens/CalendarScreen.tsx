import { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
import EventCard from '../components/EventCard';
import FilterModal from '../components/FilterModal';
import { eventsService, mapApiEventToAppEvent } from '../services/events';
import { Event } from '../types';
import { getEventTypeColor } from '../utils/colors';
import styles from './CalendarScreen.module.css';

interface CalendarScreenProps {
  onEventClick: (id: string) => void;
}

const monthNames = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

export default function CalendarScreen({ onEventClick }: CalendarScreenProps) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState(0);
  const [currentFilters, setCurrentFilters] = useState<{ Categories?: string[]; Types?: string[]; VenueFormat?: string; Organizators?: string[]; Start?: string; End?: string; Name?: string }>({});
  const [rawFilterState, setRawFilterState] = useState<{ format: string | null, types: string[], tags: string[], organizers: string[], date: string | null }>({
    format: null, types: [], tags: [], organizers: [], date: null
  });
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [events, setEvents] = useState<Event[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await eventsService.getEvents(currentFilters);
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

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
  // Adjust for Monday as first day of week (0 = Sunday, 1 = Monday, etc.)
  const startingDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

  const daysInPrevMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 0).getDate();

  const renderDays = () => {
    const days = [];
    
    // Previous month days
    for (let i = 0; i < startingDay; i++) {
      days.push(
        <div key={`prev-${i}`} className={styles.calDayMuted}>
          {daysInPrevMonth - startingDay + i + 1}
        </div>
      );
    }

    // Current month days
    const todayDate = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
      const isToday = 
        cellDate.getDate() === todayDate.getDate() && 
        cellDate.getMonth() === todayDate.getMonth() && 
        cellDate.getFullYear() === todayDate.getFullYear();

      // Find events for this day
      const dayEvents = events.filter(e => {
        if (!e.dateISO) return false;
        const eDate = new Date(e.dateISO);
        return eDate.getDate() === day && 
               eDate.getMonth() === currentMonth.getMonth() && 
               eDate.getFullYear() === currentMonth.getFullYear();
      });

      days.push(
        <div 
          key={`day-${day}`} 
          className={isToday ? styles.calDayActive : (dayEvents.length > 0 ? styles.calDayHasEvent : styles.calDay)}
        >
          {day}
          {dayEvents.length > 0 && (
            <div className={styles.dots}>
              {dayEvents.slice(0, 3).map((e, i) => (
                <div key={i} className={styles.dot} style={{ backgroundColor: getEventTypeColor(e.types && e.types.length > 0 ? e.types[0] : e.type) }} />
              ))}
            </div>
          )}
        </div>
      );
    }

    // Next month days to fill the grid
    const totalCells = Math.ceil((startingDay + daysInMonth) / 7) * 7;
    const remainingCells = totalCells - (startingDay + daysInMonth);
    for (let i = 1; i <= remainingCells; i++) {
      days.push(
        <div key={`next-${i}`} className={styles.calDayMuted}>
          {i}
        </div>
      );
    }

    return days;
  };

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

      <div className={styles.calendar}>
        <div className={styles.calendarHeader}>
          <button className={styles.calNavBtn} onClick={prevMonth}><ChevronLeft size={20} /></button>
          <div className={styles.calMonth}>
            {monthNames[currentMonth.getMonth()]} <span className={styles.calYear}>{currentMonth.getFullYear()}</span>
          </div>
          <button className={styles.calNavBtn} onClick={nextMonth}><ChevronRight size={20} /></button>
        </div>
        
        <div className={styles.calGrid}>
          {['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'].map(day => (
            <div key={day} className={styles.calDayName}>{day}</div>
          ))}
          {renderDays()}
        </div>
      </div>

      <div className={styles.eventsList}>
        <div className={styles.eventsContent}>
          {events.map(event => (
            <EventCard key={event.id} event={event} onClick={onEventClick} showBlueLine={true} />
          ))}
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
            setCurrentFilters({ ...filters, Name: searchQuery });
            setRawFilterState(rawState);
            setIsFilterOpen(false);
          }} 
        />
      )}
    </div>
  );
}
