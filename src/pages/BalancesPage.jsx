import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ArrowLeftRight,
  CheckCircle2,
  Sparkles,
  Users,
} from 'lucide-react';
import { selectMyGroups } from '../app/selectors';
import { formatMoney } from '../utils/currency';
import { useAuth } from '../hooks/useAuth';
import { useBalances } from '../hooks/useBalances';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import SimplifiedDebtCard from '../components/settlements/SimplifiedDebtCard';
import SettleUpModal from '../components/settlements/SettleUpModal';

export default function BalancesPage() {
  const { usersById, currentUserId, currency } = useAuth();
  const myGroups = useSelector(selectMyGroups);
  const { summariesMap, overallStats, allMySimplifiedDebts } = useBalances();

  const [settleModal, setSettleModal] = useState({ open: false, debt: null });

  const totalRawDebtsCount = myGroups.reduce(
    (sum, g) => sum + (summariesMap[g.id]?.pairwiseDebts?.length || 0),
    0
  );
  const savedTransfers = Math.max(0, totalRawDebtsCount - allMySimplifiedDebts.length);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Balances</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Track individual balances and use debt simplification to minimize total payments.
          </p>
        </div>
        <Button variant="success" onClick={() => setSettleModal({ open: true, debt: null })}>
          <ArrowLeftRight className="w-4 h-4" />
          Settle Up
        </Button>
      </div>

      {/* Overall Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Net Balance
              </p>
              <p
                className={`text-2xl font-bold tabular-nums ${
                  overallStats.totalBalance > 0
                    ? 'text-emerald-600'
                    : overallStats.totalBalance < 0
                      ? 'text-rose-600'
                      : 'text-slate-900'
                }`}
              >
                {formatMoney(overallStats.totalBalance, currency, {
                  showSign: overallStats.totalBalance !== 0,
                })}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                You Are Owed
              </p>
              <p className="text-2xl font-bold text-emerald-600 tabular-nums">
                {formatMoney(overallStats.youAreOwed, currency)}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <TrendingDown className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                You Owe
              </p>
              <p className="text-2xl font-bold text-rose-600 tabular-nums">
                {formatMoney(overallStats.youOwe, currency)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Debt Simplification Highlight */}
      <Card className="border-emerald-200/80 bg-gradient-to-br from-emerald-50/40 via-white to-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Simplified Settlement Suggestions
              </h3>
              <p className="text-xs text-slate-500">
                Greedy algorithm matches the largest debtor with the largest creditor in each group.
              </p>
            </div>
          </div>
          {savedTransfers > 0 && (
            <Badge tone="emerald">
              Saved {savedTransfers} {savedTransfers === 1 ? 'transaction' : 'transactions'}
            </Badge>
          )}
        </div>

        {allMySimplifiedDebts.length === 0 ? (
          <div className="flex items-center gap-2.5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>Every group you belong to is completely settled up!</span>
          </div>
        ) : (
          <div className="space-y-2.5">
            {allMySimplifiedDebts.map((debt) => (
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
        )}
      </Card>

      {/* Per-Group Member Balances Breakdown */}
      {myGroups.length === 0 ? (
        <Card>
          <EmptyState
            icon={Users}
            title="No groups yet"
            description="Create or join a group to inspect individual member balances."
            action={
              <Link to="/groups">
                <Button variant="success" size="sm">
                  Explore Groups
                </Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-slate-900">Breakdown by Group</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {myGroups.map((group) => {
              const summary = summariesMap[group.id];
              const members = (group.memberIds || []).map((id) => usersById[id]).filter(Boolean);

              return (
                <Card key={group.id}>
                  <div className="flex items-start justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
                    <div>
                      <Link
                        to={`/groups/${group.id}`}
                        className="text-base font-bold text-slate-900 hover:text-emerald-600 transition-colors"
                      >
                        {group.name}
                      </Link>
                      <p className="text-xs text-slate-500">
                        Total spent: {formatMoney(summary?.totalSpent ?? 0, currency)} • Settled:{' '}
                        {formatMoney(summary?.totalSettled ?? 0, currency)}
                      </p>
                    </div>
                    <Badge tone={summary?.simplifiedDebts?.length ? 'amber' : 'emerald'}>
                      {summary?.simplifiedDebts?.length
                        ? `${summary.simplifiedDebts.length} pending`
                        : 'Settled'}
                    </Badge>
                  </div>

                  <div className="space-y-2.5">
                    {members.map((member) => {
                      const bal = summary?.netBalances?.[member.id] ?? 0;
                      return (
                        <div
                          key={member.id}
                          className="flex items-center justify-between gap-3 py-1.5"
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
                                  ? 'Receives'
                                  : bal < 0
                                    ? 'Owes'
                                    : 'Even'}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`text-sm font-bold tabular-nums shrink-0 ${
                              bal > 0
                                ? 'text-emerald-600'
                                : bal < 0
                                  ? 'text-rose-600'
                                  : 'text-slate-400'
                            }`}
                          >
                            {bal === 0
                              ? formatMoney(0, currency)
                              : formatMoney(bal, currency, { showSign: true })}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {summary?.pairwiseDebts?.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                        Direct Unsimplified Debts ({summary.pairwiseDebts.length}) vs Simplified ({summary.simplifiedDebts.length})
                      </p>
                      <ul className="space-y-1 text-xs text-slate-600">
                        {summary.pairwiseDebts.map((d, i) => (
                          <li key={i}>
                            {usersById[d.fromUserId]?.name || 'Member'} directly owes{' '}
                            {usersById[d.toUserId]?.name || 'Member'}{' '}
                            <strong>{formatMoney(d.amount, currency)}</strong>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      <SettleUpModal
        isOpen={settleModal.open}
        onClose={() => setSettleModal({ open: false, debt: null })}
        defaultGroupId={settleModal.debt?.groupId || ''}
        defaultFromUserId={settleModal.debt?.fromUserId || ''}
        defaultToUserId={settleModal.debt?.toUserId || ''}
        defaultAmount={settleModal.debt?.amount}
      />
    </div>
  );
}
