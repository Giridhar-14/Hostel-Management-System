import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Hostel } from '../../types';
import { mockHostels } from '../mockData';

interface HostelsState {
  hostels: Hostel[];
  loading: boolean;
  error: string | null;
}

const initialState: HostelsState = {
  hostels: mockHostels,
  loading: false,
  error: null,
};

const hostelsSlice = createSlice({
  name: 'hostels',
  initialState,
  reducers: {
    addHostel(state, action: PayloadAction<Omit<Hostel, 'id'>>) {
      const newId = `hostel-${state.hostels.length + 1}`;
      state.hostels.push({
        ...action.payload,
        id: newId,
      });
    },
    editHostel(state, action: PayloadAction<Hostel>) {
      const index = state.hostels.findIndex(h => h.id === action.payload.id);
      if (index !== -1) {
        state.hostels[index] = action.payload;
      }
    },
    toggleHostelActive(state, action: PayloadAction<string>) {
      const hostel = state.hostels.find(h => h.id === action.payload);
      if (hostel) {
        hostel.isActive = !hostel.isActive;
      }
    },
  },
});

export const { addHostel, editHostel, toggleHostelActive } = hostelsSlice.actions;
export default hostelsSlice.reducer;
