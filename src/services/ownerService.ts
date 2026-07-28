import store from '../redux/store';
import { addOwner, editOwner, toggleOwnerActive, assignHostelsToOwner } from '../redux/slices/ownersSlice';
import { addLog } from '../redux/slices/logsSlice';
import { Owner } from '../types';

export const ownerService = {
  getOwners: async (): Promise<Owner[]> => {
    return store.getState().owners.owners;
  },

  createOwner: async (owner: Omit<Owner, 'id'>): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    store.dispatch(addOwner(owner));
    
    const admin = store.getState().auth.user;
    store.dispatch(addLog({
      userId: admin?.id || 'system',
      userName: admin?.name || 'Admin',
      action: `Created new Owner account: ${owner.name}`,
    }));
  },

  updateOwner: async (owner: Owner): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    store.dispatch(editOwner(owner));
    
    const admin = store.getState().auth.user;
    store.dispatch(addLog({
      userId: admin?.id || 'system',
      userName: admin?.name || 'Admin',
      action: `Updated Owner profile: ${owner.name}`,
    }));
  },

  toggleOwnerStatus: async (ownerId: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const owner = store.getState().owners.owners.find(o => o.id === ownerId);
    if (owner) {
      store.dispatch(toggleOwnerActive(ownerId));
      const admin = store.getState().auth.user;
      store.dispatch(addLog({
        userId: admin?.id || 'system',
        userName: admin?.name || 'Admin',
        action: `${owner.isActive ? 'Disabled' : 'Enabled'} access for Owner: ${owner.name}`,
      }));
    }
  },

  assignHostels: async (ownerId: string, hostelIds: string[]): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    store.dispatch(assignHostelsToOwner({ ownerId, hostelIds }));
    
    const owner = store.getState().owners.owners.find(o => o.id === ownerId);
    const admin = store.getState().auth.user;
    store.dispatch(addLog({
      userId: admin?.id || 'system',
      userName: admin?.name || 'Admin',
      action: `Updated hostel assignments for Owner ${owner?.name || ownerId}`,
    }));
  }
};
