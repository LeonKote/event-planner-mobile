import { Calendar, FileText, Smile, Archive } from 'lucide-react';
import styles from './BottomNav.module.css';

interface BottomNavProps {
  currentTab: string;
  onChange: (tab: string) => void;
}

export default function BottomNav({ currentTab, onChange }: BottomNavProps) {
  const tabs = [
    { id: 'calendar', label: 'Календарь', icon: Calendar },
    { id: 'tasks', label: 'Задачи', icon: FileText },
    { id: 'events', label: 'Мероприятия', icon: Smile },
    { id: 'archive', label: 'Архив', icon: Archive },
  ];

  return (
    <div className={styles.bottomNav}>
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = currentTab === tab.id;
        return (
          <button
            key={tab.id}
            className={`${styles.navItem} ${isActive ? styles.active : ''}`}
            onClick={() => onChange(tab.id)}
          >
            <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
            <span className={styles.label}>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
