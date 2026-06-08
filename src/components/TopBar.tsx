import { Bell, Plus, ChevronLeft } from 'lucide-react';
import { currentUser } from '../mockData';
import styles from './TopBar.module.css';
import { User } from '../services/user';
import { getAvatarUrl } from '../utils/avatar';

interface TopBarProps {
  tab: string;
  screen: string;
  user?: User | null;
  onBack?: () => void;
  onNotifications?: () => void;
  onCreateEvent?: () => void;
}

export default function TopBar({ tab, screen, user, onBack, onNotifications, onCreateEvent }: TopBarProps) {
  if (screen === 'notifications') {
    return (
      <div className={styles.topBar}>
        <button onClick={onBack} className={styles.iconBtn}><ChevronLeft size={24} /></button>
        <h1 className={styles.title}>Уведомления</h1>
        <div style={{ width: 24 }}></div>
      </div>
    );
  }

  if (tab === 'events' || tab === 'archive' || tab === 'tasks') {
    const titles = {
      events: 'Мероприятия',
      archive: 'Архив',
      tasks: 'Задачи'
    };
    return (
      <div className={styles.topBar}>
        <div className={styles.userInfo}>
          <img src={user ? getAvatarUrl(user.avatarUrl, user.firstName, user.lastName) : currentUser.avatar} alt="avatar" className={styles.avatar} />
          <h1 className={styles.title}>{titles[tab as keyof typeof titles]}</h1>
        </div>
        {tab === 'events' ? <button className={styles.iconBtn} onClick={onCreateEvent}><Plus size={24} /></button> : <div style={{width: 24}}></div>}
      </div>
    );
  }

  return (
    <div className={styles.topBar}>
      <div className={styles.userInfo}>
        <img src={user ? getAvatarUrl(user.avatarUrl, user.firstName, user.lastName) : currentUser.avatar} alt="avatar" className={styles.avatar} />
        <div className={styles.textInfo}>
          <div className={styles.name}>{user?.firstName || user?.lastName ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : currentUser.name}</div>
          <div className={styles.role}>{user?.profession || currentUser.role}</div>
        </div>
      </div>
      <button onClick={onNotifications} className={styles.iconBtn}><Bell size={24} /></button>
    </div>
  );
}
