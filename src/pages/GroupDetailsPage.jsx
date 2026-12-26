import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  ArrowLeft,
  Plus,
  Users,
  ArrowLeftRight,
  Pencil,
  Trash2,
  Receipt,
  CheckCircle2,
  UserPlus,
} from 'lucide-react';
import { selectGroupsById, selectAllExpenses, selectAllSettlements } from '../app/selectors';
import { deleteGroup, joinGroup } from '../features/groups/groupsSlice';
import { deleteExpense } from '../features/expenses/expensesSlice';
import { deleteSettlement } from '../features/settlements/settlementsSlice';
import { getCategoryMeta } from '../utils/seedData';
import { formatMoney } from '../utils/currency';
import { formatDate } from '../utils/date';
import { useAuth } from '../hooks/useAuth';
import { useBalances } from '../hooks/useBalances';
import { useToast } from '../hooks/useToast';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import ConfirmModal from '../components/ui/ConfirmModal';
import GroupFormModal from '../components/groups/GroupFormModal';
import MemberManagerModal from '../components/groups/MemberManagerModal';
import SettleUpModal from '../components/settlements/SettleUpModal';
import SimplifiedDebtCard from '../components/settlements/SimplifiedDebtCard';
import ExpenseListItem from '../components/expenses/ExpenseListItem';

export default function GroupDetailsPage() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { usersById, currentUserId, currency } = useAuth();
  const groupsById = useSelector(selectGroupsById);
  const allExpenses = useSelector(selectAllExpenses);
  const allSettlements = useSelector(selectAllSettlements);
  const { groupSummary } = useBalances(groupId);
  const toast = useToast();

  const [editGroupOpen, setEditGroupOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const [settleModal, setSettleModal] = useState({ open: false, debt: null });
  const [deleteGroupOpen, setDeleteGroupOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [settlementToDelete, setSettlementToDelete] = useState(null);

  const group = groupsById[groupId];

  if (!group) {
    return (
      <Card>
        <EmptyState
          icon={Users}
          title="Group not found"
          description="This group may have been deleted or does not exist."
          action={
            <Link to="/groups">
              <Button variant="outline">Back to All Groups</Button>
            </Link>
          }
        />
      </Card>
    );
  }

  const isMember = (group.memberIds || []).includes(currentUserId);
  const category = getCategoryMeta(group.category);
  const members = (group.memberIds || []).map((id) => usersById[id]).filter(Boolean);
  const groupExpenses = allExpenses.filter((e) => e.groupId === groupId);
  const groupSettlements = allSettlements.filter((s) => s.groupId === groupId);
  const netBalances = groupSummary?.netBalances || {};
  const simplifiedDebts = groupSummary?.simplifiedDebts || [];
  const myBalance = netBalances[currentUserId] ?? 0;

  const handleDeleteGroup = () => {
    dispatch(deleteGroup(group.id));
    toast.success(`Group "${group.name}" and its records were deleted.`);
    navigate('/groups');
  };

  const handleDeleteExpense = () => {
    if (!expenseToDelete) return;
    dispatch(deleteExpense(expenseToDelete.id));
    toast.success(`Deleted "${expenseToDelete.description}".`);
    setExpenseToDelete(null);
  };

  const handleDeleteSettlement = () => {
    if (!settlementToDelete) return;
    dispatch(deleteSettlement(settlementToDelete.id));
    toast.info('Settlement entry removed and balances updated.');
    setSettlementToDelete(null);
  };

  return (
    <div className="space-y-6">
      <Link
        to="/groups"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to All Groups
      </Link>

      {/* Group Header Banner */}
      <Card>
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${category.color}`}>
                {category.label}
              </span>
              <span className="text-xs text-slate-400">Created {formatDate(group.createdAt)}</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{group.name}</h2>
            <p className="text-sm text-slate-500 max-w-2xl">
              {group.description || 'No description added for this group.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isMember ? (
              <>
                <Link to={`/expenses/new?groupId=${group.id}`}>
                  <Button variant="success" size="sm">
                    <Plus className="w-4 h-4" />
                    Add Expense
                  </Button>
                </Link>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setSettleModal({ open: true, debt: null })}
                >
                  <ArrowLeftRight className="w-4 h-4" />
                  Settle Up
                </Button>
                <Button variant="outline" size="sm" onClick={() => setMembersOpen(true)}>
                  <Users className="w-4 h-4" />
                  Members
                </Button>
                <Button variant="outline" size="sm" onClick={() => setEditGroupOpen(true)}>
                  <Pencil className="w-4 h-4" />
                  Edit
                </Button>
                <Button variant="danger" size="sm" onClick={() => setDeleteGroupOpen(true)}>
                  <Trash2 className="w-4 h-4" />
                  Delete
                </Button>
              </>
            ) : (
              <Button
                variant="success"
                onClick={() => {
                  dispatch(joinGroup({ groupId: group.id, userId: currentUserId }));
                  toast.success(`Joined "${group.name}"!`);
                }}
              >
                <UserPlus className="w-4 h-4" />
                Join Group
              </Button>
            )}
          </div>
        </div>

        {/* Summary metrics strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-5 border-t border-slate-100">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Group Spend</p>
            <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">
              {formatMoney(groupSummary?.totalSpent ?? 0, currency)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Settled</p>
            <p className="text-xl font-bold text-sky-600 mt-1 tabular-nums">
              {formatMoney(groupSummary?.totalSettled ?? 0, currency)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Your Net Balance</p>
            <p
              className={`text-xl font-bold mt-1 tabular-nums ${
                myBalance > 0
                  ? 'text-emerald-600'
                  : myBalance < 0
                    ? 'text-rose-600'
                    : 'text-slate-600'
              }`}
            >
              {myBalance === 0
                ? 'Settled'
                : formatMoney(myBalance, currency, { showSign: true })}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Members</p>
            <p className="text-xl font-bold text-slate-900 mt-1">{members.length}</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left: Expenses & Settlements */}
        <div className="xl:col-span-2 space-y-6">
          <Card padding="p-0">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Group Expenses ({groupExpenses.length})
                </h3>
                <p className="text-xs text-slate-500">All shared bills recorded in this group</p>
              </div>
              {isMember && (
                <Link to={`/expenses/new?groupId=${group.id}`}>
                  <Button variant="outline" size="sm">
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </Button>
                </Link>
              )}
            </div>

            {groupExpenses.length === 0 ? (
              <EmptyState
                icon={Receipt}
                title="No expenses yet"
                description="Add an expense to this group to start splitting bills."
                action={
                  isMember && (
                    <Link to={`/expenses/new?groupId=${group.id}`}>
                      <Button variant="success" size="sm">
                        Add First Expense
                      </Button>
                    </Link>
                  )
                }
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {groupExpenses.map((exp) => (
                  <ExpenseListItem
                    key={exp.id}
                    expense={exp}
                    usersById={usersById}
                    currentUserId={currentUserId}
                    currency={currency}
                    showGroup={false}
                    onDelete={isMember ? (item) => setExpenseToDelete(item) : undefined}
                  />
                ))}
              </div>
            )}
          </Card>

          {/* Settlements in this group */}
          <Card padding="p-0">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Settlements ({groupSettlements.length})
              </h3>
              <p className="text-xs text-slate-500">Recorded payments between members</p>
            </div>

            {groupSettlements.length === 0 ? (
              <p className="px-6 py-8 text-sm text-center text-slate-500">
                No settlements have been recorded in this group yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {groupSettlements.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-3 px-6 py-3.5 hover:bg-slate-50/70"
                  >
                    <div className="min-w-0">
                      <p className="text-sm text-slate-800">
                        <strong>{usersById[s.fromUserId]?.name || 'Unknown'}</strong> paid{' '}
                        <strong>{usersById[s.toUserId]?.name || 'Unknown'}</strong>
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatDate(s.date)}
                        {s.note ? ` • ${s.note}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-bold text-emerald-600 tabular-nums">
                        {formatMoney(s.amount, currency)}
                      </span>
                      {isMember && (
                        <button
                          type="button"
                          onClick={() => setSettlementToDelete(s)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Delete settlement"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right: Member Balances & Simplified Debts */}
        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">Member Balances</h3>
              {isMember && (
                <button
                  type="button"
                  onClick={() => setMembersOpen(true)}
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                >
                  Manage
                </button>
              )}
            </div>
            <div className="space-y-3">
              {members.map((member) => {
                const bal = netBalances[member.id] ?? 0;
                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-50"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={member.name} color={member.avatarColor} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {member.name}
                          {member.id === currentUserId && (
                            <span className="text-xs text-slate-400 ml-1">(You)</span>
                          )}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {bal > 0
                            ? 'Should receive'
                            : bal < 0
                              ? 'Owes money'
                              : 'Settled up'}
                        </p>
                      </div>
                    </div>
                    <Badge tone={bal > 0 ? 'emerald' : bal < 0 ? 'rose' : 'slate'}>
                      {bal === 0 ? '0.00' : formatMoney(bal, currency, { showSign: true })}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <h3 className="text-base font-bold text-slate-900 mb-1">Simplified Debts</h3>
            <p className="text-xs text-slate-500 mb-4">
              Minimum transactions required to settle this group.
            </p>

            {simplifiedDebts.length === 0 ? (
              <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-emerald-50 text-emerald-700 text-sm">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>All balances in this group are settled!</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {simplifiedDebts.map((debt, idx) => (
                  <SimplifiedDebtCard
                    key={`${debt.fromUserId}_${debt.toUserId}_${idx}`}
                    debt={debt}
                    fromUser={usersById[debt.fromUserId]}
                    toUser={usersById[debt.toUserId]}
                    currency={currency}
                    currentUserId={currentUserId}
                    onSettle={
                      isMember
                        ? (d) =>
                            setSettleModal({
                              open: true,
                              debt: { ...d, groupId: group.id },
                            })
                        : undefined
                    }
                  />
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Modals */}
      <GroupFormModal
        isOpen={editGroupOpen}
        onClose={() => setEditGroupOpen(false)}
        editingGroup={group}
      />

      <MemberManagerModal
        isOpen={membersOpen}
        onClose={() => setMembersOpen(false)}
        group={group}
        netBalances={netBalances}
      />

      <SettleUpModal
        isOpen={settleModal.open}
        onClose={() => setSettleModal({ open: false, debt: null })}
        defaultGroupId={group.id}
        defaultFromUserId={settleModal.debt?.fromUserId || ''}
        defaultToUserId={settleModal.debt?.toUserId || ''}
        defaultAmount={settleModal.debt?.amount}
      />

      <ConfirmModal
        isOpen={deleteGroupOpen}
        onClose={() => setDeleteGroupOpen(false)}
        onConfirm={handleDeleteGroup}
        title="Delete Group"
        message={`Deleting "${group.name}" will permanently remove all ${groupExpenses.length} expense(s) and ${groupSettlements.length} settlement(s) in this group.`}
        confirmLabel="Delete Group"
      />

      <ConfirmModal
        isOpen={Boolean(expenseToDelete)}
        onClose={() => setExpenseToDelete(null)}
        onConfirm={handleDeleteExpense}
        title="Delete Expense"
        message={`Are you sure you want to delete "${expenseToDelete?.description}"?`}
        confirmLabel="Delete Expense"
      />

      <ConfirmModal
        isOpen={Boolean(settlementToDelete)}
        onClose={() => setSettlementToDelete(null)}
        onConfirm={handleDeleteSettlement}
        title="Remove Settlement"
        message="Removing this payment record will restore the previous outstanding balance. Continue?"
        confirmLabel="Remove"
      />
    </div>
  );
}
