import { createSlice } from '@reduxjs/toolkit';
import { generateId } from '../../utils/validation';
import { round2 } from '../../utils/currency';
import { getTodayISO } from '../../utils/date';
import { deleteGroup } from '../groups/groupsSlice';

const initialState = {
  byId: {},
  allIds: [],
};

const settlementsSlice = createSlice({
  name: 'settlements',
  initialState,
  reducers: {
    recordSettlement(state, action) {
      const { id, groupId, fromUserId, toUserId, amount, date, note, createdBy } = action.payload;
      const newId = id || generateId('set');
      state.byId[newId] = {
        id: newId,
        groupId,
        fromUserId,
        toUserId,
        amount: round2(amount),
        date: date || getTodayISO(),
        note: (note || '').trim(),
        createdBy,
        createdAt: getTodayISO(),
      };
      state.allIds.unshift(newId);
    },

    deleteSettlement(state, action) {
      const settlementId = action.payload;
      delete state.byId[settlementId];
      state.allIds = state.allIds.filter((id) => id !== settlementId);
    },

    resetSettlementsState(_state, action) {
      return action.payload;
    },
  },
  extraReducers: (builder) => {
    // Cascade-delete settlements belonging to a deleted group.
    builder.addCase(deleteGroup, (state, action) => {
      const groupId = action.payload;
      state.allIds = state.allIds.filter((id) => {
        if (state.byId[id]?.groupId === groupId) {
          delete state.byId[id];
          return false;
        }
        return true;
      });
    });
  },
});

export const { recordSettlement, deleteSettlement, resetSettlementsState } =
  settlementsSlice.actions;

export default settlementsSlice.reducer;
