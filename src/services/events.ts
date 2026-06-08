import { apiFetch } from './api';
import { Event } from '../types';
import { getAvatarUrl } from '../utils/avatar';

export interface ApiEvent {
  id: string;
  name: string;
  avatar: string | null;
  description: string;
  startDate: string;
  endDate: string;
  location: string | null;
  auditorium: string | null;
  venueFormat: string;
  lifecycleState: string;
  isCancelled: boolean;
  cancelledAt: string | null;
  bufferDays: number;
  eventStart24hNotificationSentAt: string | null;
  eventStart1hNotificationSentAt: string | null;
  bufferEnding3dNotificationSentAt: string | null;
  responsiblePersonId: string;
  maxParticipants: number;
  color: string;
  categories: string[];
  eventTypes: string[];
  previewPhotos: string[];
  status: string;
  myParticipantRole?: string;
}

export interface ApiEventDetailParticipant {
  id: string;
  lastName: string | null;
  firstName: string | null;
  profession: string | null;
  avatarUrl: string | null;
  isContact: boolean;
  participantRole?: string;
}

export interface ApiEventDetail {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  location: string | null;
  auditorium: string | null;
  venueFormat: string;
  types: string[];
  responsiblePersonId: string;
  maxParticipants: number;
  color: string;
  categories: string[];
  previewPhotos: string[];
  lifecycleState: string;
  isCancelled: boolean;
  bufferDays: number;
  participants: ApiEventDetailParticipant[];
  participantsCount: number;
  avatar: string | null;
  status?: string;
  myParticipantRole?: string;
}

export interface GetEventsParams {
  Start?: string;
  End?: string;
  Name?: string;
  Organizators?: string[];
  VenueFormat?: string;
  Format?: string;
  HasFreePlaces?: boolean;
  Categories?: string[];
  Types?: string[];
  Offset?: number;
  Count?: number;
}

const monthNames = [
  'Января', 'Февраля', 'Марта', 'Апреля', 'Мая', 'Июня', 
  'Июля', 'Августа', 'Сентября', 'Октября', 'Ноября', 'Декабря'
];

const typesMapReverse: Record<string, any> = {
  'Hackathon': 'Хакатон', 'Lecture': 'Лекция', 'PP': 'ПП',
  'SpecialCourse': 'Спецкурс', 'Practice': 'Практика', 'CareerEvent': 'Карьерное мероприятие'
};

const mapParticipantRole = (role?: string): 'Организатор' | 'Редактор' | 'Помощник' | 'Наблюдатель' | undefined => {
  switch (role) {
    case 'Organizer': return 'Организатор';
    case 'Editor': return 'Редактор';
    case 'Assistant': return 'Помощник';
    case 'Observer': return 'Наблюдатель';
    default: return undefined;
  }
};

export const mapApiEventToAppEvent = (apiEvent: ApiEvent): Event => {
  const dateObj = new Date(apiEvent.startDate);
  const time = apiEvent.startDate && apiEvent.endDate 
    ? `${new Date(apiEvent.startDate).toLocaleTimeString('ru-RU', {hour: '2-digit', minute:'2-digit'})} - ${new Date(apiEvent.endDate).toLocaleTimeString('ru-RU', {hour: '2-digit', minute:'2-digit'})}` 
    : '';
  const dateStr = apiEvent.startDate ? `${dateObj.getDate()} ${monthNames[dateObj.getMonth()]} ${time}` : '';
  
  const rawType = apiEvent.eventTypes?.[0] || 'Hackathon';
  const type = typesMapReverse[rawType] || rawType;
  const mappedTypes = (apiEvent.eventTypes || []).map(t => typesMapReverse[t] || t);

  return {
    id: apiEvent.id,
    title: apiEvent.name,
    type: type as any,
    types: mappedTypes,
    userRole: mapParticipantRole(apiEvent.myParticipantRole),
    date: dateStr,
    dateISO: apiEvent.startDate,
    location: apiEvent.location || 'Онлайн',
    completedTasks: 0,
    totalTasks: 0,
    attendees: [],
    image: apiEvent.avatar ? `https://cpbeventplanner.ru${apiEvent.avatar}` : 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    description: apiEvent.description,
    tags: apiEvent.categories || [],
    maxAttendees: apiEvent.maxParticipants,
    media: apiEvent.previewPhotos ? apiEvent.previewPhotos.map(p => `https://cpbeventplanner.ru${p}`) : [],
    color: apiEvent.color,
    status: apiEvent.status
  };
};

export const mapApiEventDetailToAppEvent = (apiEvent: ApiEventDetail): Event => {
  const dateObj = new Date(apiEvent.startDate);
  const time = apiEvent.startDate && apiEvent.endDate 
    ? `${new Date(apiEvent.startDate).toLocaleTimeString('ru-RU', {hour: '2-digit', minute:'2-digit'})} - ${new Date(apiEvent.endDate).toLocaleTimeString('ru-RU', {hour: '2-digit', minute:'2-digit'})}` 
    : '';
  const dateStr = apiEvent.startDate ? `${dateObj.getDate()} ${monthNames[dateObj.getMonth()]} ${time}` : '';

  const rawType = apiEvent.types?.[0] || 'Hackathon';
  const type = typesMapReverse[rawType] || rawType;
  const mappedTypes = (apiEvent.types || []).map((t: string) => typesMapReverse[t] || t);

  return {
    id: apiEvent.id,
    title: apiEvent.name,
    type: type as any,
    types: mappedTypes,
    userRole: mapParticipantRole(apiEvent.myParticipantRole),
    date: dateStr,
    dateISO: apiEvent.startDate,
    location: apiEvent.location || 'Онлайн',
    completedTasks: 0,
    totalTasks: 0,
    attendees: apiEvent.participants.map(p => getAvatarUrl(p.avatarUrl, p.firstName, p.lastName)),
    attendeesList: apiEvent.participants.map(p => ({
      id: p.id,
      name: `${p.firstName || ''} ${p.lastName || ''}`.trim(),
      avatar: getAvatarUrl(p.avatarUrl, p.firstName, p.lastName),
      status: p.profession || ''
    })),
    organizersList: apiEvent.participants.map(p => ({
      id: p.id,
      name: `${p.firstName || ''} ${p.lastName || ''}`.trim() || 'Пользователь',
      avatar: getAvatarUrl(p.avatarUrl, p.firstName, p.lastName),
      role: mapParticipantRole(p.participantRole)
    })),
    image: apiEvent.avatar ? `https://cpbeventplanner.ru${apiEvent.avatar}` : 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    description: apiEvent.description,
    tags: apiEvent.categories || [],
    maxAttendees: apiEvent.maxParticipants,
    media: apiEvent.previewPhotos ? apiEvent.previewPhotos.map(p => `https://cpbeventplanner.ru${p}`) : [],
    color: apiEvent.color,
    status: apiEvent.status
  };
};

export interface CreateEventParams {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  location: string;
  auditorium?: string;
  venueFormat: string;
  categories: string[];
  types: string[];
  color: string;
  participants?: { userId: string, role: string }[];
}

const typesMap: Record<string, string> = {
  'Хакатон': 'Hackathon', 'Лекция': 'Lecture', 'ПП': 'PP',
  'Спецкурс': 'SpecialCourse', 'Практика': 'Practice', 'Карьерное мероприятие': 'CareerEvent'
};

export const eventsService = {
  async getEventById(id: string): Promise<ApiEventDetail> {
    const res = await apiFetch(`/api/events/${id}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch event ${id}`);
    }
    const data = await res.json();
    return data.result;
  },

  async createEvent(params: CreateEventParams): Promise<ApiEvent> {
    const res = await apiFetch('/api/events', {
      method: 'POST',
      body: JSON.stringify(params)
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || errorData.message || 'Failed to create event');
    }
    const data = await res.json();
    return data.result;
  },

  async uploadEventAvatar(eventId: string, file: File): Promise<{ avatar: string }> {
    const formData = new FormData();
    formData.append('avatar', file);

    const res = await apiFetch(`/api/events/${eventId}/avatar`, {
      method: 'POST',
      body: formData
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || errorData.message || 'Failed to upload event avatar');
    }
    return await res.json();
  },

  async getEvents(params: GetEventsParams = {}): Promise<ApiEvent[]> {
    const urlParams = new URLSearchParams();
    
    if (params.Start) urlParams.append('Start', params.Start);
    if (params.End) urlParams.append('End', params.End);
    if (params.Name) urlParams.append('Name', params.Name);
    if (params.VenueFormat) urlParams.append('VenueFormat', params.VenueFormat);
    if (params.Format) urlParams.append('Format', params.Format);
    if (params.HasFreePlaces !== undefined) urlParams.append('HasFreePlaces', params.HasFreePlaces.toString());
    
    const offset = params.Offset !== undefined ? params.Offset : 0;
    const count = params.Count !== undefined ? params.Count : 100;
    urlParams.append('Offset', offset.toString());
    urlParams.append('Count', count.toString());
    
    if (params.Organizators) {
      params.Organizators.forEach(org => urlParams.append('Organizators', org));
    }
    if (params.Categories) {
      params.Categories.forEach(cat => urlParams.append('Categories', cat));
    }
    if (params.Types) {
      params.Types.forEach(type => urlParams.append('Types', type));
    }

    const queryString = urlParams.toString();
    const url = `/api/events${queryString ? `?${queryString}` : ''}`;
    
    const res = await apiFetch(url);
    if (!res.ok) {
      throw new Error('Failed to fetch events');
    }
    const data = await res.json();
    return data.result || [];
  },

  async getArchivedEvents(params: GetEventsParams = {}): Promise<ApiEvent[]> {
    const urlParams = new URLSearchParams();
    
    if (params.Start) urlParams.append('Start', params.Start);
    if (params.End) urlParams.append('End', params.End);
    if (params.Name) urlParams.append('Name', params.Name);
    if (params.VenueFormat) urlParams.append('VenueFormat', params.VenueFormat);
    if (params.Format) urlParams.append('Format', params.Format);
    if (params.HasFreePlaces !== undefined) urlParams.append('HasFreePlaces', params.HasFreePlaces.toString());
    
    const offset = params.Offset !== undefined ? params.Offset : 0;
    const count = params.Count !== undefined ? params.Count : 100;
    urlParams.append('Offset', offset.toString());
    urlParams.append('Count', count.toString());
    
    if (params.Organizators) {
      params.Organizators.forEach(org => urlParams.append('Organizators', org));
    }
    if (params.Categories) {
      params.Categories.forEach(cat => urlParams.append('Categories', cat));
    }
    if (params.Types) {
      params.Types.forEach(type => urlParams.append('Types', type));
    }

    const queryString = urlParams.toString();
    const url = `/api/events/archive${queryString ? `?${queryString}` : ''}`;
    
    const res = await apiFetch(url);
    if (!res.ok) {
      throw new Error('Failed to fetch archived events');
    }
    const data = await res.json();
    return data.result || [];
  },

  async getCategories(): Promise<string[]> {
    const res = await apiFetch('/api/categories');
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || errorData.message || 'Failed to fetch categories');
    }
    const data = await res.json();
    return (data.result || []).map((cat: any) => cat.name);
  },

  async getEventPhotos(eventId: string, offset: number, count: number): Promise<{ id: string, filePath: string }[]> {
    const res = await apiFetch(`/api/events/${eventId}/photos?offset=${offset}&count=${count}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch photos for event ${eventId}`);
    }
    const data = await res.json();
    return data.result || [];
  },

  async uploadEventPhoto(eventId: string, file: File): Promise<{ path: string }> {
    const formData = new FormData();
    formData.append('file', file);

    const res = await apiFetch(`/api/events/${eventId}/photos`, {
      method: 'POST',
      body: formData
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || errorData.message || 'Failed to upload event photo');
    }
    return await res.json();
  },

  async deleteEventPhotos(eventId: string, photoIds: string[]): Promise<boolean> {
    const res = await apiFetch(`/api/events/${eventId}/photos`, {
      method: 'DELETE',
      body: JSON.stringify(photoIds)
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || errorData.message || 'Failed to delete event photos');
    }
    const data = await res.json();
    return data.result === true;
  },

  async getEventAttachments(eventId: string) {
    const res = await apiFetch(`/api/events/${eventId}/attachments`);
    if (!res.ok) {
      throw new Error(`Failed to fetch attachments for event ${eventId}`);
    }
    const data = await res.json();
    return data.result || [];
  },

  async getEventNotes(eventId: string) {
    const res = await apiFetch(`/api/events/${eventId}/notes`);
    if (!res.ok) {
      throw new Error(`Failed to fetch notes for event ${eventId}`);
    }
    const data = await res.json();
    return data.result || [];
  },

  async getEventBoard(eventId: string) {
    const res = await apiFetch(`/api/events/${eventId}/board`);
    if (!res.ok) {
      throw new Error(`Failed to fetch board for event ${eventId}`);
    }
    const data = await res.json();
    return data[0] || null;
  },

  async createEventNote(eventId: string, text: string) {
    const res = await apiFetch(`/api/events/${eventId}/notes`, {
      method: 'POST',
      body: JSON.stringify({ text })
    });
    if (!res.ok) {
      throw new Error(`Failed to create note for event ${eventId}`);
    }
    const data = await res.json();
    return data.result;
  },

  async updateEventNote(eventId: string, noteId: string, text: string) {
    const res = await apiFetch(`/api/events/${eventId}/notes/${noteId}`, {
      method: 'PUT',
      body: JSON.stringify({ text })
    });
    if (!res.ok) {
      throw new Error(`Failed to update note for event ${eventId}`);
    }
    const data = await res.json();
    return data.result;
  },

  async getEventChatMessages(eventId: string, offset: number, count: number) {
    const res = await apiFetch(`/api/events/${eventId}/chat/messages?offset=${offset}&count=${count}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch chat messages for event ${eventId}`);
    }
    const data = await res.json();
    return data.result || [];
  },

  async sendEventChatMessage(eventId: string, text: string) {
    const res = await apiFetch(`/api/events/${eventId}/chat/messages`, {
      method: 'POST',
      body: JSON.stringify({ text })
    });
    if (!res.ok) {
      throw new Error(`Failed to send chat message for event ${eventId}`);
    }
    const data = await res.json();
    return data.result;
  },

  async sendEventChatMessageWithFiles(eventId: string, text: string, files: File[]) {
    if (files.length === 0) {
      return this.sendEventChatMessage(eventId, text);
    }
    
    const formData = new FormData();
    formData.append('Text', text);
    for (const file of files) {
      formData.append('Files', file);
    }
    
    // We should not set Content-Type header when using FormData with fetch,
    // as it will automatically set the correct boundary. Let's make sure our apiFetch handles this.
    // If apiFetch uses JSON by default, we need it to NOT set json headers for FormData body.
    // wait, apiFetch in this app might be overriding headers. Let's check apiFetch.
    const res = await apiFetch(`/api/events/${eventId}/chat/messages/with-files`, {
      method: 'POST',
      body: formData
    });
    if (!res.ok) {
      throw new Error(`Failed to send chat message with files for event ${eventId}`);
    }
    const data = await res.json();
    return data.result;
  },

  async updateParticipantRole(eventId: string, userId: string, role: string) {
    const apiRole = role === 'Организатор' ? 'Organizer' :
                    role === 'Редактор' ? 'Editor' :
                    role === 'Помощник' ? 'Assistant' : 'Observer';
                    
    const res = await apiFetch(`/api/events/${eventId}/users/${userId}/roles`, {
      method: 'POST',
      body: JSON.stringify({ participantRole: apiRole })
    });
    if (!res.ok) {
      throw new Error(`Failed to update role for participant ${userId} in event ${eventId}`);
    }
    const data = await res.json();
    return data.result;
  },

  async uploadEventAttachmentFile(eventId: string, file: File) {
    const formData = new FormData();
    formData.append('file', file);

    const res = await apiFetch(`/api/events/${eventId}/attachments/file`, {
      method: 'POST',
      body: formData
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || errorData.message || 'Failed to upload event attachment file');
    }
    const data = await res.json();
    return data.result;
  },

  async uploadEventAttachmentLink(eventId: string, title: string, url: string) {
    const res = await apiFetch(`/api/events/${eventId}/attachments/link`, {
      method: 'POST',
      body: JSON.stringify({ title, url })
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || errorData.message || 'Failed to upload event attachment link');
    }
    const data = await res.json();
    return data.result;
  },

  async deleteEvent(id: string): Promise<boolean> {
    const res = await apiFetch(`/api/events/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || errorData.message || `Failed to delete event ${id}`);
    }
    const data = await res.json();
    return data.result === true;
  }
};
