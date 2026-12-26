import { configureStore } from '@reduxjs/toolkit';
import authReducer, { resetAuthState } from '../features/auth/authSlice';
import groupsReducer, { resetGroupsState } from '../features/groups/groupsSlice';
import expensesReducer, { resetExpensesState } from '../features/expenses/expensesSlice';
import settlementsReducer, { resetSettlementsState } from '../features/settlements/settlementsSlice';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '../utils/storage';
import { createSeedState } from '../utils/seedData';

function getInitialPreloadedState() {
  const saved = loadFromStorage(STORAGE_KEYS.STATE, null);
  if (
    saved &&
    saved.auth &&
    saved.auth.usersById &&
    saved.groups &&
    saved.expenses &&
    saved.settlements
  ) {
    return saved;
  }
  const seed = createSeedState();
  saveToStorage(STORAGE_KEYS.STATE, seed);
  return seed;
}

export const store = configureStore({
  reducer: {
    auth: authReducer,
    groups: groupsReducer,
    expenses: expensesReducer,
    settlements: settlementsReducer,
  },
  preloadedState: getInitialPreloadedState(),
});

// Persist the normalized Redux state to Local Storage whenever it changes.
store.subscribe(() => {
  const state = store.getState();
  saveToStorage(STORAGE_KEYS.STATE, {
    auth: state.auth,
    groups: state.groups,
    expenses: state.expenses,
    settlements: state.settlements,
  });
});

// Helper to restore the fresh demo dataset (optionally keeping current user logged in).
export function resetDemoData(dispatch, { keepLoggedIn = false } = {}) {
  const seed = createSeedState();
  if (keepLoggedIn) {
    seed.auth.currentUserId = 'usr_alex';
  }
  dispatch(resetAuthState(seed.auth));
  dispatch(resetGroupsState(seed.groups));
  dispatch(resetExpensesState(seed.expenses));
  dispatch(resetSettlementsState(seed.settlements));
  saveToStorage(STORAGE_KEYS.STATE, seed);
}
