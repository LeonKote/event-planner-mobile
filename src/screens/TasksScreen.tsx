import React, { useState, useEffect } from 'react';
import { Calendar } from 'lucide-react';
import { MyTask } from '../types';
import { userService } from '../services/user';
import { getAvatarUrl } from '../utils/avatar';
import styles from './TasksScreen.module.css';

export default function TasksScreen() {
  const [tasks, setTasks] = useState<MyTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const fetchedTasks = await userService.getMyTasks();
        setTasks(fetchedTasks || []);
      } catch (e) {
        console.error('Failed to fetch tasks', e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTasks();
  }, []);

  if (isLoading) {
    return <div className={styles.container} style={{justifyContent: 'center', alignItems: 'center', color: '#8E9299'}}>Загрузка...</div>;
  }

  // Group tasks by status
  const columnsMap = new Map<string, MyTask[]>();
  tasks.forEach(task => {
    const status = task.status || 'Без статуса';
    if (!columnsMap.has(status)) {
      columnsMap.set(status, []);
    }
    columnsMap.get(status)!.push(task);
  });

  const columns = Array.from(columnsMap.entries()).map(([name, tsks]) => ({
    name,
    tasks: tsks
  }));

  // Sort columns just in case (e.g., alphabetically or if we had order)
  columns.sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className={styles.container}>
      <div className={styles.kanbanBoard}>
        {columns.map(col => (
          <div key={col.name} className={styles.kanbanColumn}>
            <div className={styles.kanbanColumnHeader}>
              <div className={styles.kanbanColumnTitleGroup}>
                <div className={styles.kanbanDot} />
                <h3 className={styles.kanbanColumnTitle}>{col.name}</h3>
                <span className={styles.kanbanColumnCount}>{col.tasks.length}</span>
              </div>
            </div>

            <div className={styles.kanbanTasks}>
              {col.tasks.map(task => (
                <div key={task.id} className={styles.kanbanTask}>
                  <div className={styles.eventHeader}>
                    <img src={getAvatarUrl(task.eventAvatarUrl, task.eventName)} alt="" className={styles.eventAvatar} />
                    <span className={styles.eventName}>{task.eventName}</span>
                  </div>

                  <div className={styles.kanbanTaskPriority}>
                    {task.priority === 'Urgent' ? 'Срочно' : task.priority === 'Medium' ? 'Средний' : task.priority}
                  </div>
                  <h4 className={styles.kanbanTaskTitle}>{task.title}</h4>
                  {task.description && (
                    <p className={styles.kanbanTaskDesc}>
                      {task.description}
                    </p>
                  )}
                  
                  <div className={styles.kanbanTaskFooter}>
                    <div className={styles.kanbanTaskAssignee}>
                      <img src={getAvatarUrl(task.assigneeAvatarUrl, task.assigneeDisplayName)} alt="" className={styles.kanbanAvatar} />
                      <span className={styles.kanbanAssigneeName}>{task.assigneeDisplayName || 'Не назначен'}</span>
                    </div>
                    <div className={styles.kanbanTaskDate}>
                      <Calendar size={14} />
                      <span>{task.dueDate ? `До ${new Date(task.dueDate).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}` : 'Нет срока'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
