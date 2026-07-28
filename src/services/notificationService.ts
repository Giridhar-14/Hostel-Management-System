import store from '../redux/store';
import { markAsRead, markAllAsRead } from '../redux/slices/notificationsSlice';
import { AppNotification } from '../types';

export const notificationService = {
  getNotifications: async (): Promise<AppNotification[]> => {
    return store.getState().notifications.notifications;
  },

  markAsRead: async (notifId: string): Promise<void> => {
    store.dispatch(markAsRead(notifId));
  },

  markAllAsRead: async (hostelId?: string): Promise<void> => {
    store.dispatch(markAllAsRead(hostelId));
  }
};
