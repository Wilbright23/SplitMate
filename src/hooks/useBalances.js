import { useSelector } from 'react-redux';
import {
  selectGroupSummariesMap,
  selectOverallStats,
  selectMyGroups,
  selectUsersById,
} from '../app/selectors';

export function useBalances(groupId = null) {
  const summariesMap = useSelector(selectGroupSummariesMap);
  const overallStats = useSelector(selectOverallStats);
  const myGroups = useSelector(selectMyGroups);
  const usersById = useSelector(selectUsersById);

  const groupSummary = groupId ? summariesMap[groupId] || null : null;

  // All simplified debt suggestions across all groups the current user belongs to.
  const allMySimplifiedDebts = myGroups.flatMap((group) => {
    const summary = summariesMap[group.id];
    if (!summary) return [];
    return summary.simplifiedDebts.map((debt, idx) => ({
      id: `${group.id}_${debt.fromUserId}_${debt.toUserId}_${idx}`,
      groupId: group.id,
      groupName: group.name,
      fromUserId: debt.fromUserId,
      toUserId: debt.toUserId,
      fromUser: usersById[debt.fromUserId],
      toUser: usersById[debt.toUserId],
      amount: debt.amount,
      cents: debt.cents,
    }));
  });

  return {
    summariesMap,
    groupSummary,
    overallStats,
    allMySimplifiedDebts,
  };
}
