import { apiFetch } from './api';
import { User } from './user';

export interface Category {
  id: string;
  name: string;
  eventCategories: any;
}

export const dictionaryService = {
  async getCategories(): Promise<Category[]> {
    const res = await apiFetch('/api/categories');
    if (!res.ok) {
      throw new Error('Failed to fetch categories');
    }
    const data = await res.json();
    return data.result || [];
  },

  async getOrganizers(): Promise<User[]> {
    const res = await apiFetch('/api/users/organizers');
    if (!res.ok) {
      throw new Error('Failed to fetch organizers');
    }
    const data = await res.json();
    return data || [];
  }
};
