import { createSlice } from '@reduxjs/toolkit';
import { generateId } from '../../utils/validation';
import { getTodayISO } from '../../utils/date';

const initialState = {
  byId: {},
  allIds: [],
};

const groupsSlice = createSlice({
  name: 'groups',
  initialState,
  reducers: {
    createGroup(state, action) {
      const { id, name, description, category, memberIds, createdBy } = action.payload;
      const newId = id || generateId('grp');
      const uniqueMembers = Array.from(new Set(memberIds || []));
      state.byId[newId] = {
        id: newId,
        name: name.trim(),
        description: (description || '').trim(),
        category: category || 'other',
        memberIds: uniqueMembers,
        createdBy,
        createdAt: getTodayISO(),
        isMockDiscoverable: false,
      };
      state.allIds.unshift(newId);
    },

    updateGroup(state, action) {
      const { id, name, description, category } = action.payload;
      const group = state.byId[id];
      if (!group) return;
      if (name !== undefined) group.name = name.trim();
      if (description !== undefined) group.description = description.trim();
      if (category !== undefined) group.category = category;
    },

    deleteGroup(state, action) {
      const groupId = action.payload;
      delete state.byId[groupId];
      state.allIds = state.allIds.filter((id) => id !== groupId);
    },

    addMemberToGroup(state, action) {
      const { groupId, userId } = action.payload;
      const group = state.byId[groupId];
      if (!group || !userId) return;
      if (!group.memberIds.includes(userId)) {
        group.memberIds.push(userId);
      }
    },

    removeMemberFromGroup(state, action) {
      const { groupId, userId } = action.payload;
      const group = state.byId[groupId];
      if (!group) return;
      group.memberIds = group.memberIds.filter((id) => id !== userId);
    },

    joinGroup(state, action) {
      const { groupId, userId } = action.payload;
      const group = state.byId[groupId];
      if (!group || !userId) return;
      if (!group.memberIds.includes(userId)) {
        group.memberIds.push(userId);
      }
    },

    resetGroupsState(_state, action) {
      return action.payload;
    },
  },
});

export const {
  createGroup,
  updateGroup,
  deleteGroup,
  addMemberToGroup,
  removeMemberFromGroup,
  joinGroup,
  resetGroupsState,
} = groupsSlice.actions;

export default groupsSlice.reducer;
