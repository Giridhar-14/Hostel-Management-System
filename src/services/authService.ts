import store from '../redux/store';
import { loginStart, loginSuccess, loginFailure, logout, changePasswordSuccess } from '../redux/slices/authSlice';
import { addLog } from '../redux/slices/logsSlice';
import { User } from '../types';

export const authService = {
  login: async (email: string, password: string): Promise<User> => {
    store.dispatch(loginStart());
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const cleanEmail = email.trim().toLowerCase();
    
    // Super admin credentials
    if (cleanEmail === 'admin@hostel.com' && password === 'admin123') {
      const user: User = {
        id: 'super-admin',
        name: 'Super Admin',
        email: cleanEmail,
        phone: '9999999999',
        role: 'super_admin',
      };
      
      store.dispatch(loginSuccess({ user, token: 'mock-jwt-token-superadmin' }));
      store.dispatch(addLog({
        userId: user.id,
        userName: user.name,
        action: 'Logged in to Super Admin Panel',
      }));
      return user;
    }
    
    // Owner credentials check against redux state
    const state = store.getState();
    const foundOwner = state.owners.owners.find(o => o.email.trim().toLowerCase() === cleanEmail);
    
    if (foundOwner && password === 'owner123') {
      if (!foundOwner.isActive) {
        const err = 'Your account has been disabled. Please contact admin.';
        store.dispatch(loginFailure(err));
        throw new Error(err);
      }

      const user: User = {
        id: foundOwner.id,
        name: foundOwner.name,
        email: cleanEmail,
        phone: foundOwner.phone,
        role: 'owner',
        hostelsAssigned: foundOwner.hostelsAssigned,
      };

      // Filter active hostels linked to this owner
      const activeHostels = state.hostels.hostels.filter(h => foundOwner.hostelsAssigned.includes(h.id) && h.isActive);
      const activeHostelId = activeHostels.length === 1 ? activeHostels[0].id : null;

      store.dispatch(loginSuccess({
        user,
        token: `mock-jwt-token-${foundOwner.id}`,
        activeHostelId
      }));

      store.dispatch(addLog({
        userId: user.id,
        userName: user.name,
        action: 'Logged in to Owner Panel',
        hostelName: activeHostels.length === 1 ? activeHostels[0].name : undefined,
      }));

      return user;
    }
    
    const err = 'Invalid email or password';
    store.dispatch(loginFailure(err));
    throw new Error(err);
  },

  logout: async (): Promise<void> => {
    const user = store.getState().auth.user;
    if (user) {
      store.dispatch(addLog({
        userId: user.id,
        userName: user.name,
        action: 'Logged out of system',
      }));
    }
    store.dispatch(logout());
  },

  changePassword: async (oldPassword: string, newPassword: string): Promise<void> => {
    store.dispatch(loginStart());
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const user = store.getState().auth.user;
    if (!user) {
      store.dispatch(loginFailure('User not authenticated'));
      throw new Error('Not authenticated');
    }
    
    store.dispatch(changePasswordSuccess());
    store.dispatch(addLog({
      userId: user.id,
      userName: user.name,
      action: 'Changed password successfully',
    }));
  }
};
