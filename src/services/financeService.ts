import store from '../redux/store';
import { addTransaction } from '../redux/slices/financeSlice';
import { payHostelerRent } from '../redux/slices/hostelersSlice';
import { addLog } from '../redux/slices/logsSlice';
import { Transaction } from '../types';

export const financeService = {
  getTransactions: async (): Promise<Transaction[]> => {
    return store.getState().finance.transactions;
  },

  recordTransaction: async (tx: Omit<Transaction, 'id'>): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // 1. Dispatch transaction entry
    store.dispatch(addTransaction(tx));
    
    // 2. If it is rent income, reduce/pay off hosteler rent dues in state
    if (tx.type === 'income' && tx.category === 'Rent' && tx.hostelerId) {
      store.dispatch(payHostelerRent({
        hostelerId: tx.hostelerId,
        amountPaid: tx.amount,
      }));
    }
    
    // 3. Log activity
    const owner = store.getState().auth.user;
    const hostel = store.getState().hostels.hostels.find(h => h.id === tx.hostelId);
    const actionMsg = tx.type === 'income'
      ? `Recorded Income: ₹${tx.amount.toLocaleString()} (${tx.category}) ${tx.hostelerName ? `from ${tx.hostelerName}` : ''}`
      : `Recorded Expense: ₹${tx.amount.toLocaleString()} (${tx.category}) - ${tx.description || ''}`;
      
    store.dispatch(addLog({
      userId: owner?.id || 'system',
      userName: owner?.name || 'Owner',
      action: actionMsg,
      hostelName: hostel?.name,
    }));
  }
};
