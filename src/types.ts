export interface User {
  id: string;
  name: string;
  role: string;
  avatar: string;
}

export interface EventParticipant {
  id: string;
  name: string;
  avatar: string;
  role?: 'Организатор' | 'Редактор' | 'Помощник' | 'Наблюдатель';
  status?: string;
}

export interface EventDocument {
  id: string;
  name: string;
  type: 'miro' | 'word' | 'powerpoint' | 'figma' | 'other';
  url?: string;
}

export interface EventAttachment {
  id: string;
  eventId: string;
  authorId: string;
  kind: 'File' | 'Link';
  title: string;
  resource: string;
  originalFileName: string | null;
  contentType: string | null;
  size: number | null;
  createdAt: string;
  authorDisplayName: string;
  authorAvatarUrl: string | null;
  fileExtension: string | null;
  linkSiteKey: string | null;
}

export interface EventNote {
  id: string;
  eventId: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
  updatedAt: string | null;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  assignedUserId: string | null;
  assigneeDisplayName: string | null;
  assigneeAvatarUrl: string | null;
  creatorId: string;
  dueDate: string | null;
  priority: string;
  commentCount: number;
  order: number;
  createdAt: string;
  updatedAt: string | null;
  status: string;
}

export interface MyTask extends Task {
  eventId: string;
  eventName: string;
  eventAvatarUrl: string | null;
  columnId: string;
}

export interface Column {
  id: string;
  name: string;
  order: number;
  tasks: Task[];
}

export interface Board {
  eventId: string;
  columns: Column[];
}

export interface Event {
  id: string;
  title: string;
  type: 'Хакатон' | 'Лекция' | 'ПП' | 'Спецкурс' | 'Практика' | 'Карьерное мероприятие' | string;
  types?: string[];
  userRole?: 'Организатор' | 'Редактор' | 'Помощник' | 'Наблюдатель';
  date: string;
  dateISO?: string;
  location: string;
  completedTasks: number;
  totalTasks: number;
  attendees: string[];
  image: string;
  description?: string;
  tags?: string[];
  maxAttendees?: number;
  organizersList?: EventParticipant[];
  attendeesList?: EventParticipant[];
  media?: string[];
  documents?: EventDocument[];
  notes?: EventNote[];
  color?: string;
  status?: string;
}

export interface Notification {
  id: string;
  title: string;
  description: string;
  time: string;
  isNew: boolean;
  type: 'alert' | 'task';
  image?: string;
}
