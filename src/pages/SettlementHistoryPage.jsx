import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ArrowLeftRight, Trash2, Search, History, ArrowRight } from 'lucide-react';
import { selectMySettlements, selectMyGroups, selectGroupsById } from '../app/selectors';
import { deleteSettlement } from '../features/settlements/settlementsSlice';
import { formatMoney, toCents, fromCents } from '../utils/currency';
import { formatDate } from '../utils/date';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Avatar from '../components/ui/Avatar';
import EmptyState from '../components/ui/EmptyState';
import ConfirmModal from '../components/ui/ConfirmModal';
import SettleUpModal from '../components/settlements/SettleUpModal';

export default function SettlementHistoryPage() {
  const dispatch = useDispatch();
  const { usersById, currentUserId, currency } = useAuth();
  const mySettlements = useSelector(selectMySettlements);
  const myGroups = useSelector(selectMyGroups);
  const groupsById = useSelector(selectGroupsById);
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('all');
  const [settleOpen, setSettleOpen] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mySettlements.filter((s) => {
      if (groupFilter !== 'all' && s.groupId !== groupFilter) return false;
      if (q) {
        const fromName = (usersById[s.fromUserId]?.name || '').toLowerCase();
        const toName = (usersById[s.toUserId]?.name || '').toLowerCase();
        const grpName = (groupsById[s.groupId]?.name || '').toLowerCase();
        const note = (s.note || '').toLowerCase();
        return (
          fromName.includes(q) ||
          toName.includes(q) ||
          grpName.includes(q) ||
          note.includes(q)
        );
      }
      return true;
    });
  }, [mySettlements, search, groupFilter, usersById, groupsById]);

  const totalSettledCents = filtered.reduce((sum, s) => sum + toCents(s.amount), 0);

  const handleDelete = () => {
    if (!toDelete) return;
    dispatch(deleteSettlement(toDelete.id));
    toast.info('Settlement deleted and balances restored.');
    setToDelete(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Settlement History</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Review every payment recorded across your groups or record a new settlement.
          </p>
        </div>
        <Button variant="success" onClick={() => setSettleOpen(true)}>
          <ArrowLeftRight className="w-4 h-4" />
          Settle Up
        </Button>
      </div>

      {/* Filters */}
      <Card padding="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Input
            icon={Search}
            placeholder="Search by payer, receiver, group, or note..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)}>
            <option value="all">All Groups</option>
            {myGroups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-900">{filtered.length}</strong> payment(s)
          </span>
          <span>
            Total settled:{' '}
            <strong className="text-emerald-600">
              {formatMoney(fromCents(totalSettledCents), currency)}
            </strong>
          </span>
        </div>
      </Card>

      {/* Settlement list */}
      <Card padding="p-0">
        {filtered.length === 0 ? (
          <EmptyState
            icon={History}
            title={
              mySettlements.length === 0
                ? 'No settlements recorded yet'
                : 'No matching settlements'
            }
            description={
              mySettlements.length === 0
                ? 'Once someone pays back what they owe, record it with Settle Up.'
                : 'Try adjusting your search or group filter.'
            }
            action={
              <Button variant="success" size="sm" onClick={() => setSettleOpen(true)}>
                <ArrowLeftRight className="w-4 h-4" />
                Record Settlement
              </Button>
            }
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((s) => {
              const fromUser = usersById[s.fromUserId];
              const toUser = usersById[s.toUserId];
              const fromName = s.fromUserId === currentUserId ? 'You' : fromUser?.name || 'Unknown';
              const toName = s.toUserId === currentUserId ? 'You' : toUser?.name || 'Unknown';
              const groupName = groupsById[s.groupId]?.name || 'Group';

              return (
                <div
                  key={s.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="flex -space-x-2 shrink-0">
                      <Avatar
                        name={fromUser?.name}
                        color={fromUser?.avatarColor}
                        size="sm"
                        className="ring-2 ring-white"
                      />
                      <Avatar
                        name={toUser?.name}
                        color={toUser?.avatarColor}
                        size="sm"
                        className="ring-2 ring-white"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-slate-900 flex flex-wrap items-center gap-1.5">
                        <strong>{fromName}</strong>
                        <span className="text-slate-500">paid</span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 inline" />
                        <strong>{toName}</strong>
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-2">
                        <span>{formatDate(s.date)}</span>
                        <span>•</span>
                        <Link
                          to={`/groups/${s.groupId}`}
                          className="text-sky-600 hover:underline font-medium"
                        >
                          {groupName}
                        </Link>
                        {s.note && (
                          <>
                            <span>•</span>
                            <span className="italic text-slate-400">&ldquo;{s.note}&rdquo;</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 pl-14 sm:pl-0 shrink-0">
                    <span className="text-base font-bold text-emerald-600 tabular-nums">
                      {formatMoney(s.amount, currency)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setToDelete(s)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Remove settlement"
                      aria-label="Remove settlement"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <SettleUpModal isOpen={settleOpen} onClose={() => setSettleOpen(false)} />

      <ConfirmModal
        isOpen={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        title="Remove Settlement"
        message="Removing this payment record will restore the previous outstanding balance. Continue?"
        confirmLabel="Remove Settlement"
      />
    </div>
  );
}
