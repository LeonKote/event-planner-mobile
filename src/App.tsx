import { useState, useEffect } from 'react';
import CalendarScreen from './screens/CalendarScreen';
import EventsScreen from './screens/EventsScreen';
import NotificationsScreen from './screens/NotificationsScreen';
import EventDetailsScreen from './screens/EventDetailsScreen';
import CreateEventScreen from './screens/CreateEventScreen';
import AuthScreen from './screens/AuthScreen';
import BottomNav from './components/BottomNav';
import TopBar from './components/TopBar';
import { mockEvents, mockMyEvents } from './mockData';
import styles from './App.module.css';
import { userService, User } from './services/user';

import TasksScreen from './screens/TasksScreen';
import ArchiveScreen from './screens/ArchiveScreen';

export default function App() {
  const [currentTab, setCurrentTab] = useState('calendar');
  const [currentScreen, setCurrentScreen] = useState('auth');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('accessToken');
      if (token) {
        try {
          const userData = await userService.getMe();
          setUser(userData);
          setCurrentScreen('main');
        } catch (e) {
          // Failure to fetch user likely means token expired and refresh failed
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
        }
      }
      setIsInitializing(false);
    };

    initAuth();
  }, []);

  const handleLogin = async () => {
    try {
      const userData = await userService.getMe();
      setUser(userData);
      setCurrentScreen('main');
    } catch (e) {
      console.error('Failed to get user after login', e);
    }
  };

  const handleEventClick = (id: string) => {
    setSelectedEventId(id);
  };

  const handleBackFromEvent = () => {
    setSelectedEventId(null);
  };

  if (isInitializing) {
    return <div className={styles.appContainer} style={{justifyContent: 'center', alignItems: 'center', display: 'flex', color: 'white', background: 'var(--bg-dark)'}}>Загрузка...</div>;
  }

  if (selectedEventId) {
    return (
      <div className={styles.appContainer}>
        <EventDetailsScreen eventId={selectedEventId} onBack={handleBackFromEvent} />
      </div>
    );
  }

  if (currentScreen === 'createEvent') {
    return (
      <div className={styles.appContainer}>
        <CreateEventScreen 
          onClose={() => setCurrentScreen('main')} 
          onEventCreated={(id) => {
            setSelectedEventId(id);
            setCurrentScreen('main');
          }}
        />
      </div>
    );
  }

  if (currentScreen === 'auth') {
    return (
      <div className={styles.appContainer}>
        <AuthScreen onLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div className={styles.appContainer}>
      {currentScreen === 'main' && (
        <TopBar 
          tab={currentTab} 
          screen={currentScreen} 
          user={user}
          onNotifications={() => setCurrentScreen('notifications')} 
          onCreateEvent={() => setCurrentScreen('createEvent')}
        />
      )}
      {currentScreen === 'notifications' && (
        <TopBar 
          tab={currentTab} 
          screen={currentScreen} 
          onBack={() => setCurrentScreen('main')} 
        />
      )}
      
      <div className={styles.contentArea}>
        {currentScreen === 'main' && currentTab === 'calendar' && <CalendarScreen onEventClick={handleEventClick} />}
        {currentScreen === 'main' && currentTab === 'events' && <EventsScreen onEventClick={handleEventClick} />}
        {currentScreen === 'main' && currentTab === 'tasks' && <TasksScreen />}
        {currentScreen === 'main' && currentTab === 'archive' && <ArchiveScreen onEventClick={handleEventClick} />}
        {currentScreen === 'notifications' && <NotificationsScreen onBack={() => setCurrentScreen('main')} />}
      </div>

      {currentScreen === 'main' && <BottomNav currentTab={currentTab} onChange={setCurrentTab} />}
    </div>
  );
}
