import store from '../redux/store';
import { addHostel, editHostel, toggleHostelActive } from '../redux/slices/hostelsSlice';
import { addOwner, editOwner } from '../redux/slices/ownersSlice';
import { addLog } from '../redux/slices/logsSlice';
import { setActiveHostel } from '../redux/slices/authSlice';
import { Hostel } from '../types';

const syncOwnerForHostel = (hostelId: string, ownerName: string, ownerEmail: string, ownerPhone: string) => {
  const state = store.getState();
  const owners = state.owners.owners;
  const cleanEmail = ownerEmail.trim().toLowerCase();
  
  // Find owner by email (case-insensitive)
  const existingOwner = owners.find(o => o.email.trim().toLowerCase() === cleanEmail);
  
  if (existingOwner) {
    const hostelsAssigned = existingOwner.hostelsAssigned.includes(hostelId)
      ? existingOwner.hostelsAssigned
      : [...existingOwner.hostelsAssigned, hostelId];
      
    store.dispatch(editOwner({
      ...existingOwner,
      name: ownerName,
      phone: ownerPhone,
      hostelsAssigned,
    }));
  } else {
    store.dispatch(addOwner({
      name: ownerName,
      email: cleanEmail,
      phone: ownerPhone,
      hostelsAssigned: [hostelId],
      isActive: true,
      photoUrl: null,
    }));
  }
  
  // Clean up other owners (remove hostelId from their assigned list if their email is different)
  owners.forEach(o => {
    if (o.email.trim().toLowerCase() !== cleanEmail && o.hostelsAssigned.includes(hostelId)) {
      store.dispatch(editOwner({
        ...o,
        hostelsAssigned: o.hostelsAssigned.filter(id => id !== hostelId),
      }));
    }
  });
};

export const hostelService = {
  getHostels: async (): Promise<Hostel[]> => {
    return store.getState().hostels.hostels;
  },

  createHostel: async (hostel: Omit<Hostel, 'id'>): Promise<Hostel> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    store.dispatch(addHostel(hostel));
    const createdHostel = store.getState().hostels.hostels.at(-1)!;
    
    // Sync owner details
    syncOwnerForHostel(createdHostel.id, hostel.ownerName, hostel.ownerEmail, hostel.ownerPhone);

    const admin = store.getState().auth.user;
    store.dispatch(addLog({
      userId: admin?.id || 'system',
      userName: admin?.name || 'Admin',
      action: `Created new hostel: ${hostel.name}`,
    }));
    return createdHostel;
  },

  updateHostel: async (hostel: Hostel): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    store.dispatch(editHostel(hostel));
    
    // Sync owner details
    syncOwnerForHostel(hostel.id, hostel.ownerName, hostel.ownerEmail, hostel.ownerPhone);

    const admin = store.getState().auth.user;
    store.dispatch(addLog({
      userId: admin?.id || 'system',
      userName: admin?.name || 'Admin',
      action: `Updated hostel details: ${hostel.name}`,
    }));
  },

  toggleHostelStatus: async (hostelId: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const hostel = store.getState().hostels.hostels.find(h => h.id === hostelId);
    if (hostel) {
      store.dispatch(toggleHostelActive(hostelId));
      const admin = store.getState().auth.user;
      store.dispatch(addLog({
        userId: admin?.id || 'system',
        userName: admin?.name || 'Admin',
        action: `${hostel.isActive ? 'Deactivated' : 'Activated'} hostel: ${hostel.name}`,
      }));
    }
  },

  selectActiveHostel: (hostelId: string): void => {
    store.dispatch(setActiveHostel(hostelId));
  }
};
