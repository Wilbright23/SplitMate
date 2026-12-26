import { createSlice } from '@reduxjs/toolkit';
import { normalizeEmail, generateId } from '../../utils/validation';
import { AVATAR_COLORS } from '../../utils/seedData';
import { getTodayISO } from '../../utils/date';

const initialState = {
  usersById: {},
  userIds: [],
  currentUserId: null,
  preferredCurrency: 'USD',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    registerUser(state, action) {
      const { id, name, email, password } = action.payload;
      const cleanEmail = normalizeEmail(email);

      // If this email already exists as a placeholder (invited before registering),
      // upgrade that user record instead of duplicating it!
      const existingId = state.userIds.find(
        (uid) => normalizeEmail(state.usersById[uid]?.email) === cleanEmail
      );

      if (existingId && !state.usersById[existingId].isRegistered) {
        state.usersById[existingId] = {
          ...state.usersById[existingId],
          name: name.trim(),
          email: cleanEmail,
          password,
          isRegistered: true,
        };
        state.currentUserId = existingId;
        return;
      }

      const newId = id || generateId('usr');
      const color = AVATAR_COLORS[state.userIds.length % AVATAR_COLORS.length];
      state.usersById[newId] = {
        id: newId,
        name: name.trim(),
        email: cleanEmail,
        password,
        avatarColor: color,
        currency: state.preferredCurrency || 'USD',
        isRegistered: true,
        createdAt: getTodayISO(),
      };
      if (!state.userIds.includes(newId)) {
        state.userIds.push(newId);
      }
      state.currentUserId = newId;
    },

    loginUser(state, action) {
      const { userId } = action.payload;
      if (state.usersById[userId]) {
        state.currentUserId = userId;
        if (state.usersById[userId].currency) {
          state.preferredCurrency = state.usersById[userId].currency;
        }
      }
    },

    logoutUser(state) {
      state.currentUserId = null;
    },

    // Creates a placeholder member record when adding someone by email who hasn't signed up yet.
    ensureUserByEmail(state, action) {
      const { id, email, name } = action.payload;
      const cleanEmail = normalizeEmail(email);
      const exists = state.userIds.some(
        (uid) => normalizeEmail(state.usersById[uid]?.email) === cleanEmail
      );
      if (exists) return;

      const newId = id || generateId('usr');
      const derivedName =
        (name && name.trim()) ||
        cleanEmail
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (ch) => ch.toUpperCase());

      state.usersById[newId] = {
        id: newId,
        name: derivedName,
        email: cleanEmail,
        password: '',
        avatarColor: AVATAR_COLORS[state.userIds.length % AVATAR_COLORS.length],
        currency: 'USD',
        isRegistered: false,
        createdAt: getTodayISO(),
      };
      state.userIds.push(newId);
    },

    updateProfile(state, action) {
      const { name, email, avatarColor, currency } = action.payload;
      const user = state.usersById[state.currentUserId];
      if (!user) return;
      if (name !== undefined) user.name = name.trim();
      if (email !== undefined) user.email = normalizeEmail(email);
      if (avatarColor !== undefined) user.avatarColor = avatarColor;
      if (currency !== undefined) {
        user.currency = currency;
        state.preferredCurrency = currency;
      }
    },

    updatePassword(state, action) {
      const { newPassword } = action.payload;
      const user = state.usersById[state.currentUserId];
      if (!user) return;
      user.password = newPassword;
    },

    resetAuthState(_state, action) {
      return action.payload;
    },
  },
});

export const {
  registerUser,
  loginUser,
  logoutUser,
  ensureUserByEmail,
  updateProfile,
  updatePassword,
  resetAuthState,
} = authSlice.actions;

export default authSlice.reducer;
