import { createSelector } from '@reduxjs/toolkit';
import { computeGroupBalanceSummary, computeUserOverallStats } from '../utils/balances';

// Auth selectors
export const selectUsersById = (state) => state.auth.usersById;
export const selectUserIds = (state) => state.auth.userIds;
export const selectCurrentUserId = (state) => state.auth.currentUserId;
export const selectCurrency = (state) => state.auth.preferredCurrency || 'USD';

export const selectCurrentUser = createSelector(
  [selectUsersById, selectCurrentUserId],
  (usersById, currentUserId) => (currentUserId ? usersById[currentUserId] || null : null)
);

export const selectAllUsers = createSelector(
  [selectUsersById, selectUserIds],
  (usersById, userIds) => userIds.map((id) => usersById[id]).filter(Boolean)
);

// Groups selectors
export const selectGroupsById = (state) => state.groups.byId;
export const selectGroupIds = (state) => state.groups.allIds;

export const selectAllGroups = createSelector(
  [selectGroupsById, selectGroupIds],
  (byId, allIds) => allIds.map((id) => byId[id]).filter(Boolean)
);

export const selectMyGroups = createSelector(
  [selectAllGroups, selectCurrentUserId],
  (groups, currentUserId) =>
    currentUserId ? groups.filter((g) => (g.memberIds || []).includes(currentUserId)) : []
);

export const selectDiscoverableGroups = createSelector(
  [selectAllGroups, selectCurrentUserId],
  (groups, currentUserId) =>
    currentUserId
      ? groups.filter((g) => !(g.memberIds || []).includes(currentUserId))
      : []
);

// Expenses selectors
export const selectExpensesById = (state) => state.expenses.byId;
export const selectExpenseIds = (state) => state.expenses.allIds;

export const selectAllExpenses = createSelector(
  [selectExpensesById, selectExpenseIds],
  (byId, allIds) =>
    allIds
      .map((id) => byId[id])
      .filter(Boolean)
      .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || '').localeCompare(a.createdAt || ''))
);

export const selectMyExpenses = createSelector(
  [selectAllExpenses, selectMyGroups],
  (expenses, myGroups) => {
    const myGroupIdSet = new Set(myGroups.map((g) => g.id));
    return expenses.filter((e) => myGroupIdSet.has(e.groupId));
  }
);

// Settlements selectors
export const selectSettlementsById = (state) => state.settlements.byId;
export const selectSettlementIds = (state) => state.settlements.allIds;

export const selectAllSettlements = createSelector(
  [selectSettlementsById, selectSettlementIds],
  (byId, allIds) =>
    allIds
      .map((id) => byId[id])
      .filter(Boolean)
      .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || '').localeCompare(a.createdAt || ''))
);

export const selectMySettlements = createSelector(
  [selectAllSettlements, selectMyGroups],
  (settlements, myGroups) => {
    const myGroupIdSet = new Set(myGroups.map((g) => g.id));
    return settlements.filter((s) => myGroupIdSet.has(s.groupId));
  }
);

// Derived balance selectors
export const selectGroupSummariesMap = createSelector(
  [selectAllGroups, selectAllExpenses, selectAllSettlements],
  (groups, expenses, settlements) => {
    const map = {};
    groups.forEach((group) => {
      map[group.id] = computeGroupBalanceSummary(group, expenses, settlements);
    });
    return map;
  }
);

export const selectOverallStats = createSelector(
  [selectCurrentUserId, selectAllGroups, selectAllExpenses, selectAllSettlements],
  (currentUserId, groups, expenses, settlements) => {
    if (!currentUserId) {
      return {
        totalBalance: 0,
        youAreOwed: 0,
        youOwe: 0,
        totalGroups: 0,
        groupBalances: {},
      };
    }
    return computeUserOverallStats(currentUserId, groups, expenses, settlements);
  }
);
