import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Users,
  Plus,
  ArrowLeftRight,
  FolderPlus,
  Scale,
  ArrowRight,
  Receipt,
  CheckCircle2,
} from 'lucide-react';
import {
  selectMyGroups,
  selectMyExpenses,
  selectMySettlements,
  selectGroupsById,
} from '../app/selectors';
import { deleteExpense } from '../features/expenses/expensesSlice';
import { formatMoney } from '../utils/currency';
import { formatRelativeDate } from '../utils/date';
import { useAuth } from '../hooks/useAuth';
import { useBalances } from '../hooks/useBalances';
import { useToast } from '../hooks/useToast';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import ConfirmModal from '../components/ui/ConfirmModal';
import GroupFormModal from '../components/groups/GroupFormModal';
import SettleUpModal from '../components/settlements/SettleUpModal';
import ExpenseListItem from '../components/expenses/ExpenseListItem';
import SimplifiedDebtCard from '../components/settlements/SimplifiedDebtCard';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { currentUser, currentUserId, usersById, currency } = useAuth();
  const myGroups = useSelector(selectMyGroups);
  const groupsById = useSelector(selectGroupsById);
  const myExpenses = useSelector(selectMyExpenses);
  const mySettlements = useSelector(selectMySettlements);
  const { overallStats, allMySimplifiedDebts } = useBalances();
  const toast = useToast();

  const [createGroupOpen, setCreateGroupOpen] = useState(false);
  const [settleModal, setSettleModal] = useState({ open: false, debt: null });
  const [expenseToDelete, setExpenseToDelete] = useState(null);

  const recentExpenses = myExpenses.slice(0, 5);
  const recentSettlements = mySettlements.slice(0, 5);
  const topSuggestions = allMySimplifiedDebts.filter(
    (d) => d.fromUserId === currentUserId || d.toUserId === currentUserId
  ).slice(0, 3);

  const handleConfirmDeleteExpense = () => {
    if (!expenseToDelete) return;
    dispatch(deleteExpense(expenseToDelete.id));
    toast.success(`Deleted "${expenseToDelete.description}".`);
    setExpenseToDelete(null);
  };

  const statCards = [
    {
      label: 'Total Balance',
      value: formatMoney(overallStats.totalBalance, currency, {
        showSign: overallStats.totalBalance !== 0,
      }),
      sub:
        overallStats.totalBalance > 0
          ? 'Overall you are owed'
          : overallStats.totalBalance < 0
            ? 'Overall you owe'
            : 'All settled up',
      icon: Wallet,
      color:
        overallStats.totalBalance > 0
          ? 'text-emerald-600'
          : overallStats.totalBalance < 0
            ? 'text-rose-600'
            : 'text-slate-900',
      iconBg:
        overallStats.totalBalance > 0
          ? 'bg-emerald-50 text-emerald-600'
          : overallStats.totalBalance < 0
            ? 'bg-rose-50 text-rose-600'
            : 'bg-slate-100 text-slate-600',
    },
    {
      label: 'You Are Owed',
      value: formatMoney(overallStats.youAreOwed, currency),
      sub: 'Positive group balances',
      icon: TrendingUp,
      color: 'text-emerald-600',
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'You Owe',
      value: formatMoney(overallStats.youOwe, currency),
      sub: 'Negative group balances',
      icon: TrendingDown,
      color: 'text-rose-600',
      iconBg: 'bg-rose-50 text-rose-600',
    },
    {
      label: 'Total Groups',
      value: String(overallStats.totalGroups),
      sub: `${myExpenses.length} tracked expenses`,
      icon: Users,
      color: 'text-slate-900',
      iconBg: 'bg-sky-50 text-sky-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Welcome back, {currentUser?.name?.split(' ')[0] || 'there'}
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Here is your live summary across all your shared groups.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/expenses/new">
            <Button variant="success" size="sm">
              <Plus className="w-4 h-4" />
              Add Expense
            </Button>
          </Link>
          <Button variant="primary" size="sm" onClick={() => setCreateGroupOpen(true)}>
            <FolderPlus className="w-4 h-4" />
            Create Group
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSettleModal({ open: true, debt: null })}
          >
            <ArrowLeftRight className="w-4 h-4" />
            Settle Up
          </Button>
          <Link to="/balances">
            <Button variant="outline" size="sm">
              <Scale className="w-4 h-4" />
              Balances
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map(({ label, value, sub, icon: Icon, color, iconBg }) => (
          <Card key={label} className="hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {label}
                </p>
                <p className={`text-2xl font-bold mt-2 tabular-nums tracking-tight ${color}`}>
                  {value}
                </p>
                <p className="text-xs text-slate-400 mt-1">{sub}</p>
              </div>
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Actionable Debt Simplification Suggestions */}
      {topSuggestions.length > 0 && (
        <Card>
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Your Suggested Settlements</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Simplified payments involving you to settle balances quickly.
              </p>
            </div>
            <Link
              to="/balances"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {topSuggestions.map((debt) => (
              <SimplifiedDebtCard
                key={debt.id}
                debt={debt}
                fromUser={debt.fromUser}
                toUser={debt.toUser}
                currency={currency}
                currentUserId={currentUserId}
                groupName={debt.groupName}
                onSettle={(d) => setSettleModal({ open: true, debt: d })}
              />
            ))}
          </div>
        </Card>
      )}

      {/* Main Content Grid: Recent Expenses + Recent Settlements */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2" padding="p-0">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent Expenses</h3>
              <p className="text-xs text-slate-500">Latest expenses across your groups</p>
            </div>
            <Link
              to="/expenses"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
            >
              See all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentExpenses.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No expenses yet"
              description={
                myGroups.length === 0
                  ? 'Create or join a group first, then start adding shared expenses.'
                  : 'Add your first shared expense to automatically calculate balances.'
              }
              action={
                myGroups.length === 0 ? (
                  <Button variant="success" size="sm" onClick={() => setCreateGroupOpen(true)}>
                    Create a Group
                  </Button>
                ) : (
                  <Link to="/expenses/new">
                    <Button variant="success" size="sm">
                      Add First Expense
                    </Button>
                  </Link>
                )
              }
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentExpenses.map((exp) => (
                <ExpenseListItem
                  key={exp.id}
                  expense={exp}
                  groupName={groupsById[exp.groupId]?.name}
                  usersById={usersById}
                  currentUserId={currentUserId}
                  currency={currency}
                  onDelete={(item) => setExpenseToDelete(item)}
                />
              ))}
            </div>
          )}
        </Card>

        <Card padding="p-0">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent Settlements</h3>
              <p className="text-xs text-slate-500">Latest recorded payments</p>
            </div>
            <Link
              to="/settlements"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
            >
              History <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentSettlements.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No settlements recorded"
              description="When someone pays back a debt, record it here to update everyone's balance."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSettleModal({ open: true, debt: null })}
                >
                  Record Settlement
                </Button>
              }
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentSettlements.map((s) => {
                const fromName =
                  s.fromUserId === currentUserId ? 'You' : usersById[s.fromUserId]?.name || 'Unknown';
                const toName =
                  s.toUserId === currentUserId ? 'You' : usersById[s.toUserId]?.name || 'Unknown';
                return (
                  <div key={s.id} className="px-5 py-3.5 hover:bg-slate-50/70 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm text-slate-800">
                          <strong>{fromName}</strong> paid <strong>{toName}</strong>
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {groupsById[s.groupId]?.name || 'Group'} • {formatRelativeDate(s.date)}
                        </p>
                        {s.note && (
                          <p className="text-xs text-slate-400 italic mt-0.5 truncate">
                            &ldquo;{s.note}&rdquo;
                          </p>
                        )}
                      </div>
                      <span className="text-sm font-bold text-emerald-600 tabular-nums shrink-0">
                        {formatMoney(s.amount, currency)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Group Overview Pills */}
      {myGroups.length > 0 && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">Your Groups</h3>
            <Link
              to="/groups"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
            >
              Manage groups <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {myGroups.map((group) => {
              const bal = overallStats.groupBalances[group.id] ?? 0;
              return (
                <Link
                  key={group.id}
                  to={`/groups/${group.id}`}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{group.name}</p>
                    <p className="text-xs text-slate-500">{group.memberIds.length} members</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`text-sm font-bold tabular-nums ${
                        bal > 0
                          ? 'text-emerald-600'
                          : bal < 0
                            ? 'text-rose-600'
                            : 'text-slate-400'
                      }`}
                    >
                      {bal === 0 ? 'Settled' : formatMoney(bal, currency, { showSign: true })}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </Card>
      )}

      {/* Modals */}
      <GroupFormModal isOpen={createGroupOpen} onClose={() => setCreateGroupOpen(false)} />

      <SettleUpModal
        isOpen={settleModal.open}
        onClose={() => setSettleModal({ open: false, debt: null })}
        defaultGroupId={settleModal.debt?.groupId || ''}
        defaultFromUserId={settleModal.debt?.fromUserId || ''}
        defaultToUserId={settleModal.debt?.toUserId || ''}
        defaultAmount={settleModal.debt?.amount}
      />

      <ConfirmModal
        isOpen={Boolean(expenseToDelete)}
        onClose={() => setExpenseToDelete(null)}
        onConfirm={handleConfirmDeleteExpense}
        title="Delete Expense"
        message={`Are you sure you want to delete "${expenseToDelete?.description}"? Group balances will be recalculated automatically.`}
        confirmLabel="Delete Expense"
      />
    </div>
  );
}
