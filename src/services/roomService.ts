import store from '../redux/store';
import { addRoom, editRoom } from '../redux/slices/roomsSlice';
import { addLog } from '../redux/slices/logsSlice';
import { Room } from '../types';

export const roomService = {
  getRooms: async (): Promise<Room[]> => {
    return store.getState().rooms.rooms;
  },

  createRoom: async (room: Omit<Room, 'id' | 'occupiedCount'>): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    store.dispatch(addRoom(room));
    
    const owner = store.getState().auth.user;
    const hostel = store.getState().hostels.hostels.find(h => h.id === room.hostelId);
    store.dispatch(addLog({
      userId: owner?.id || 'system',
      userName: owner?.name || 'Owner',
      action: `Created Room ${room.roomNumber} on floor ${room.floorNumber}`,
      hostelName: hostel?.name,
    }));
  },

  updateRoom: async (room: Room): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    store.dispatch(editRoom(room));
    
    const owner = store.getState().auth.user;
    const hostel = store.getState().hostels.hostels.find(h => h.id === room.hostelId);
    store.dispatch(addLog({
      userId: owner?.id || 'system',
      userName: owner?.name || 'Owner',
      action: `Modified Room ${room.roomNumber} details`,
      hostelName: hostel?.name,
    }));
  }
};
