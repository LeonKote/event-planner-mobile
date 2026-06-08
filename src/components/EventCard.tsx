import React from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { Event } from '../types';
import { getEventTypeColor, getEventTypeBg } from '../utils/colors';
import styles from './EventCard.module.css';

interface EventCardProps {
  event: Event;
  onClick?: (id: string) => void;
  showBlueLine?: boolean;
}

const EventCard: React.FC<EventCardProps> = ({ event, onClick, showBlueLine = false }) => {
  const isParticipant = event.userRole === 'Наблюдатель' || event.userRole === 'Помощник';
  const roleClass = isParticipant ? styles.roleParticipant : styles.roleEditor;

  const progressPercentage = (event.completedTasks / event.totalTasks) * 100;
  
  const typeToUse = event.types && event.types.length > 0 ? event.types[0] : (event.type || 'Хакатон');
  const typeColor = getEventTypeColor(typeToUse);
  const typeBg = getEventTypeBg(typeToUse);

  return (
    <div className={styles.cardWrapper} onClick={() => onClick?.(event.id)} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      {showBlueLine && <div className={styles.typeLine} style={{ backgroundColor: typeColor }}></div>}
      <div className={styles.card}>
        <div className={styles.tags}>
          {(event.types && event.types.length > 0 ? event.types : [event.type]).map((typeStr, idx) => (
            <span key={idx} className={styles.typeTag} style={{ color: getEventTypeColor(typeStr), backgroundColor: getEventTypeBg(typeStr) }}>{typeStr}</span>
          ))}
          {event.status === 'Archived' && (
            <span className={styles.typeTag} style={{ color: '#1A1A1A', backgroundColor: '#F3F4F6' }}>Окончено</span>
          )}
          {event.userRole && event.status !== 'Archived' && (
            <span className={`${styles.roleTag} ${roleClass}`}>{event.userRole}</span>
          )}
        </div>

        <div className={styles.mainInfo}>
          <img src={event.image} alt={event.title} className={styles.image} />
          <h3 className={styles.title}>{event.title}</h3>
        </div>

        <div className={styles.details}>
          <div className={styles.detailItem}>
            <Calendar size={16} className={styles.icon} />
            <span>{event.date}</span>
          </div>
          <div className={styles.detailItem}>
            <MapPin size={16} className={styles.icon} />
            <span>{event.location}</span>
          </div>
        </div>

        <div className={styles.footer}>
          <div className={styles.attendees}>
            {event.attendees.map((avatar, i) => (
              <img key={i} src={avatar} alt="attendee" className={styles.attendeeAvatar} style={{ zIndex: 10 - i }} />
            ))}
          </div>
          <div className={styles.progressContainer}>
            <span className={styles.progressText}>Выполнено задач</span>
            <div className={styles.progressBar}>
              <div className={styles.progressFill} style={{ width: `${progressPercentage}%` }}></div>
            </div>
            <span className={styles.progressNumbers}>5/43</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
