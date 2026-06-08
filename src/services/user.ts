import { apiFetch } from './api';

export interface User {
  id: string;
  lastName: string | null;
  firstName: string | null;
  profession: string | null;
  phoneNumber: string | null;
  telegram: string | null;
  vk: string | null;
  city: string | null;
  userPrivilege: string;
  avatarUrl: string | null;
  theme: string;
  notificationChannel: string;
  notifyTaskAssigned: boolean;
  notifyTaskDeadline: boolean;
  notifyEventStart: boolean;
  notifyEventCancelled: boolean;
}

export const userService = {
  async getMe(): Promise<User> {
    const res = await apiFetch('/api/users/me');
    if (!res.ok) {
      throw new Error('Failed to fetch user');
    }
    const data = await res.json();
    return data;
  },
  
  async getMyTasks(): Promise<any[]> {
    const res = await apiFetch('/api/users/me/board/my-tasks');
    if (!res.ok) {
      throw new Error('Failed to fetch my tasks');
    }
    const data = await res.json();
    return data;
  },
  
  async getMyEvents(): Promise<any[]> {
    const res = await apiFetch('/api/users/me/events');
    if (!res.ok) {
      throw new Error('Failed to fetch my events');
    }
    const data = await res.json();
    return data;
  },
  async getUsersList(q: string = '', offset: number = 0, count: number = 5): Promise<User[]> {
    const urlParams = new URLSearchParams();
    if (q) urlParams.append('Q', q);
    urlParams.append('Offset', offset.toString());
    urlParams.append('Count', count.toString());

    const queryString = urlParams.toString();
    const url = `/api/users/me/list${queryString ? `?${queryString}` : ''}`;

    const res = await apiFetch(url);
    if (!res.ok) {
      throw new Error('Failed to fetch users list');
    }
    const data = await res.json();
    return data.result || [];
  }
};
