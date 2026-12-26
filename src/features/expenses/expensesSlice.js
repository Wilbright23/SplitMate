import { createSlice } from '@reduxjs/toolkit';
import { generateId } from '../../utils/validation';
import { round2 } from '../../utils/currency';
import { getTodayISO } from '../../utils/date';
import { deleteGroup } from '../groups/groupsSlice';

const initialState = {
  byId: {},
  allIds: [],
};

const expensesSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    addExpense(state, action) {
      const {
        id,
        groupId,
        description,
        amount,
        date,
        paidBy,
        splitType,
        splits,
        createdBy,
      } = action.payload;
      const newId = id || generateId('exp');
      state.byId[newId] = {
        id: newId,
        groupId,
        description: description.trim(),
        amount: round2(amount),
        date: date || getTodayISO(),
        paidBy,
        splitType: splitType || 'equal',
        splits: splits.map((s) => ({
          userId: s.userId,
          amount: round2(s.amount),
          ...(s.percentage !== undefined ? { percentage: round2(s.percentage) } : {}),
        })),
        createdBy,
        createdAt: getTodayISO(),
      };
      state.allIds.unshift(newId);
    },

    updateExpense(state, action) {
      const { id, groupId, description, amount, date, paidBy, splitType, splits } = action.payload;
      const existing = state.byId[id];
      if (!existing) return;
      state.byId[id] = {
        ...existing,
        groupId: groupId ?? existing.groupId,
        description: description !== undefined ? description.trim() : existing.description,
        amount: amount !== undefined ? round2(amount) : existing.amount,
        date: date ?? existing.date,
        paidBy: paidBy ?? existing.paidBy,
        splitType: splitType ?? existing.splitType,
        splits: splits
          ? splits.map((s) => ({
              userId: s.userId,
              amount: round2(s.amount),
              ...(s.percentage !== undefined ? { percentage: round2(s.percentage) } : {}),
            }))
          : existing.splits,
      };
    },

    deleteExpense(state, action) {
      const expenseId = action.payload;
      delete state.byId[expenseId];
      state.allIds = state.allIds.filter((id) => id !== expenseId);
    },

    resetExpensesState(_state, action) {
      return action.payload;
    },
  },
  extraReducers: (builder) => {
    // Cascade-delete expenses belonging to a deleted group to keep normalized state consistent.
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

export const { addExpense, updateExpense, deleteExpense, resetExpensesState } = expensesSlice.actions;

export default expensesSlice.reducer;
