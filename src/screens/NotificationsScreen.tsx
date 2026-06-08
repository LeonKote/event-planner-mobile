import { mockNotifications } from '../mockData';
import { Bell, ArrowRight } from 'lucide-react';
import styles from './NotificationsScreen.module.css';

interface NotificationsScreenProps {
  onBack: () => void;
}

export default function NotificationsScreen({ onBack }: NotificationsScreenProps) {
  const newNotifs = mockNotifications.filter(n => n.isNew);
  const readNotifs = mockNotifications.filter(n => !n.isNew);

  return (
    <div className={styles.container}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Новые</h2>
        <button className={styles.readAllBtn}>Прочитать все</button>
      </div>

      <div className={styles.list}>
        {newNotifs.map(notif => (
          <div key={notif.id} className={styles.notifCard}>
            <div className={styles.iconWrapper}>
              {notif.type === 'alert' ? (
                <div className={styles.alertIcon}><Bell size={20} color="#FF9500" /></div>
              ) : (
                <img src={notif.image} alt="" className={styles.taskImage} />
              )}
            </div>
            <div className={styles.content}>
              <div className={styles.titleRow}>
                <h3 className={styles.title}>{notif.title}</h3>
                {notif.isNew && <div className={styles.newDot}></div>}
              </div>
              <p className={styles.description}>{notif.description}</p>
              <span className={styles.time}>{notif.time}</span>
            </div>
            {notif.type === 'task' && <ArrowRight size={16} className={styles.arrow} />}
          </div>
        ))}
      </div>

      <div className={styles.sectionHeader} style={{ marginTop: 24 }}>
        <h2 className={styles.sectionTitle}>Прочитанные</h2>
      </div>

      <div className={styles.list}>
        {readNotifs.map(notif => (
          <div key={notif.id} className={styles.notifCard}>
            <div className={styles.iconWrapper}>
              <img src={notif.image} alt="" className={styles.taskImage} />
            </div>
            <div className={styles.content}>
              <h3 className={styles.title}>{notif.title}</h3>
              <p className={styles.description}>{notif.description}</p>
              <span className={styles.time}>{notif.time}</span>
            </div>
            <ArrowRight size={16} className={styles.arrow} />
          </div>
        ))}
      </div>
    </div>
  );
}
