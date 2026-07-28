import store from '../redux/store';
import { addHosteler, editHosteler, vacateHosteler, transferHostelerRoom } from '../redux/slices/hostelersSlice';
import { allocateBed, vacateBed, transferOccupant } from '../redux/slices/roomsSlice';
import { addLog } from '../redux/slices/logsSlice';
import { addNotification } from '../redux/slices/notificationsSlice';
import { Hosteler } from '../types';

export const hostelerService = {
  getHostelers: async (): Promise<Hosteler[]> => {
    return store.getState().hostelers.hostelers;
  },

  createHosteler: async (hosteler: Omit<Hosteler, 'id'>): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // 1. Allocate bed slot in room
    const targetRoom = store.getState().rooms.rooms.find(r => r.id === hosteler.roomId);
    if (!targetRoom) throw new Error('Room not found');
    if (targetRoom.occupiedCount >= targetRoom.capacity) {
      throw new Error('Room is already at full capacity');
    }
    
    // 2. Dispatch actions
    store.dispatch(allocateBed(hosteler.roomId));
    store.dispatch(addHosteler(hosteler));
    
    // 3. Log activity
    const owner = store.getState().auth.user;
    const hostel = store.getState().hostels.hostels.find(h => h.id === hosteler.hostelId);
    store.dispatch(addLog({
      userId: owner?.id || 'system',
      userName: owner?.name || 'Owner',
      action: `Registered hosteler ${hosteler.name} to Room ${targetRoom.roomNumber}`,
      hostelName: hostel?.name,
    }));

    // 4. Check if room is now full and trigger notification
    const updatedRoom = store.getState().rooms.rooms.find(r => r.id === hosteler.roomId);
    if (updatedRoom && updatedRoom.occupiedCount === updatedRoom.capacity) {
      store.dispatch(addNotification({
        hostelId: hosteler.hostelId,
        title: 'Room Occupancy Alert',
        body: `Room ${updatedRoom.roomNumber} has reached full capacity.`,
        type: 'occupancy',
      }));
    }
  },

  updateHosteler: async (hosteler: Hosteler): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    store.dispatch(editHosteler(hosteler));
    
    const owner = store.getState().auth.user;
    const hostel = store.getState().hostels.hostels.find(h => h.id === hosteler.hostelId);
    store.dispatch(addLog({
      userId: owner?.id || 'system',
      userName: owner?.name || 'Owner',
      action: `Updated details for hosteler ${hosteler.name}`,
      hostelName: hostel?.name,
    }));
  },

  vacateHosteler: async (hostelerId: string, vacateDate: string, vacateReason: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const hosteler = store.getState().hostelers.hostelers.find(h => h.id === hostelerId);
    if (!hosteler) throw new Error('Hosteler not found');
    
    const roomId = hosteler.roomId;
    
    // 1. Vacate bed slot
    if (roomId) {
      store.dispatch(vacateBed(roomId));
    }
    
    // 2. Mark hosteler vacated
    store.dispatch(vacateHosteler({ hostelerId, vacateDate, vacateReason }));
    
    // 3. Log activity
    const owner = store.getState().auth.user;
    const hostel = store.getState().hostels.hostels.find(h => h.id === hosteler.hostelId);
    store.dispatch(addLog({
      userId: owner?.id || 'system',
      userName: owner?.name || 'Owner',
      action: `Marked hosteler ${hosteler.name} as Vacated. Reason: ${vacateReason}`,
      hostelName: hostel?.name,
    }));
  },

  transferHosteler: async (hostelerId: string, newRoomId: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 600));
    
    const hosteler = store.getState().hostelers.hostelers.find(h => h.id === hostelerId);
    if (!hosteler) throw new Error('Hosteler not found');
    
    const oldRoomId = hosteler.roomId;
    if (oldRoomId === newRoomId) return;

    // Check if new room is full
    const newRoom = store.getState().rooms.rooms.find(r => r.id === newRoomId);
    if (!newRoom) throw new Error('New room not found');
    if (newRoom.occupiedCount >= newRoom.capacity) {
      throw new Error('New room is at full capacity');
    }

    // 1. Transfer occupant in rooms state
    store.dispatch(transferOccupant({ oldRoomId, newRoomId }));
    
    // 2. Update hosteler profile
    store.dispatch(transferHostelerRoom({ hostelerId, newRoomId }));
    
    // 3. Log activity
    const owner = store.getState().auth.user;
    const hostel = store.getState().hostels.hostels.find(h => h.id === hosteler.hostelId);
    const oldRoom = store.getState().rooms.rooms.find(r => r.id === oldRoomId);
    store.dispatch(addLog({
      userId: owner?.id || 'system',
      userName: owner?.name || 'Owner',
      action: `Transferred hosteler ${hosteler.name} from Room ${oldRoom?.roomNumber || 'None'} to Room ${newRoom.roomNumber}`,
      hostelName: hostel?.name,
    }));
  }
};
