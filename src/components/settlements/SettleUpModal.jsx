import { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { selectMyGroups, selectGroupSummariesMap } from '../../app/selectors';
import { recordSettlement } from '../../features/settlements/settlementsSlice';
import { getMaxSettleableAmount } from '../../utils/balances';
import { formatMoney, toCents, fromCents } from '../../utils/currency';
import { getTodayISO } from '../../utils/date';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import Modal from '../ui/Modal';
import Select from '../ui/Select';
import Input from '../ui/Input';
import Button from '../ui/Button';

export default function SettleUpModal({
  isOpen,
  onClose,
  defaultGroupId = '',
  defaultFromUserId = '',
  defaultToUserId = '',
  defaultAmount = '',
}) {
  const dispatch = useDispatch();
  const { usersById, currentUserId, currency } = useAuth();
  const myGroups = useSelector(selectMyGroups);
  const summariesMap = useSelector(selectGroupSummariesMap);
  const toast = useToast();

  const [groupId, setGroupId] = useState('');
  const [fromUserId, setFromUserId] = useState('');
  const [toUserId, setToUserId] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    const initialGroup = defaultGroupId || myGroups[0]?.id || '';
    setGroupId(initialGroup);

    const summary = summariesMap[initialGroup];
    const firstSuggestion = summary?.simplifiedDebts?.[0];

    const initialFrom =
      defaultFromUserId ||
      firstSuggestion?.fromUserId ||
      currentUserId ||
      '';
    const initialTo =
      defaultToUserId ||
      (firstSuggestion && firstSuggestion.fromUserId === initialFrom
        ? firstSuggestion.toUserId
        : firstSuggestion?.toUserId) ||
      '';

    setFromUserId(initialFrom);
    setToUserId(initialTo);

    if (defaultAmount !== '' && defaultAmount !== undefined) {
      setAmount(Number(defaultAmount).toFixed(2));
    } else if (summary && initialFrom && initialTo) {
      const { suggestedAmount } = getMaxSettleableAmount(summary, initialFrom, initialTo);
      setAmount(suggestedAmount > 0 ? suggestedAmount.toFixed(2) : '');
    } else {
      setAmount('');
    }

    setDate(getTodayISO());
    setNote('');
    setError('');
  }, [isOpen, defaultGroupId, defaultFromUserId, defaultToUserId, defaultAmount, myGroups, currentUserId]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedGroup = myGroups.find((g) => g.id === groupId);
  const groupMembers = useMemo(
    () => (selectedGroup?.memberIds || []).map((id) => usersById[id]).filter(Boolean),
    [selectedGroup, usersById]
  );
  const groupSummary = summariesMap[groupId] || null;

  const { maxAmount, suggestedAmount, reason } = useMemo(
    () => getMaxSettleableAmount(groupSummary, fromUserId, toUserId),
    [groupSummary, fromUserId, toUserId]
  );

  const handleGroupChange = (newGroupId) => {
    setGroupId(newGroupId);
    const summary = summariesMap[newGroupId];
    const suggestion = summary?.simplifiedDebts?.[0];
    if (suggestion) {
      setFromUserId(suggestion.fromUserId);
      setToUserId(suggestion.toUserId);
      setAmount(suggestion.amount.toFixed(2));
    } else {
      setFromUserId('');
      setToUserId('');
      setAmount('');
    }
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!groupId) {
      setError('Please select a group.');
      return;
    }
    if (!fromUserId || !toUserId) {
      setError('Please select both payer and receiver.');
      return;
    }
    if (fromUserId === toUserId) {
      setError('Payer and receiver cannot be the same person.');
      return;
    }

    const amountCents = toCents(amount);
    if (amountCents <= 0) {
      setError('Settlement amount must be greater than zero.');
      return;
    }

    const maxCents = toCents(maxAmount);
    if (maxCents <= 0) {
      setError(reason || 'No outstanding balance exists between these members.');
      return;
    }

    if (amountCents > maxCents) {
      setError(
        `Amount cannot exceed the outstanding settleable balance of ${formatMoney(fromCents(maxCents), currency)}.`
      );
      return;
    }

    dispatch(
      recordSettlement({
        groupId,
        fromUserId,
        toUserId,
        amount: fromCents(amountCents),
        date: date || getTodayISO(),
        note,
        createdBy: currentUserId,
      })
    );

    const payerName = usersById[fromUserId]?.name || 'Payer';
    const receiverName = usersById[toUserId]?.name || 'Receiver';
    toast.success(
      `Recorded payment: ${payerName} paid ${formatMoney(fromCents(amountCents), currency)} to ${receiverName}.`
    );
    onClose();
  };

  const noDebtsInGroup = groupSummary && groupSummary.simplifiedDebts.length === 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Settle Up"
      description="Record a payment to reduce or clear an outstanding balance."
      size="md"
    >
      {myGroups.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-sm text-slate-600">Join or create a group before recording settlements.</p>
          <Button variant="outline" className="mt-4" onClick={onClose}>
            Close
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Group"
            value={groupId}
            onChange={(e) => handleGroupChange(e.target.value)}
            required
          >
            {myGroups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </Select>

          {noDebtsInGroup && (
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
              <CheckCircle2 className="w-4.5 h-4.5 shrink-0" />
              <span>Everyone in this group is completely settled up!</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
            <Select
              label="Payer (Who paid)"
              value={fromUserId}
              onChange={(e) => {
                setFromUserId(e.target.value);
                setError('');
              }}
              required
            >
              <option value="">Select payer...</option>
              {groupMembers.map((m) => {
                const bal = groupSummary?.netBalances?.[m.id] ?? 0;
                return (
                  <option key={m.id} value={m.id}>
                    {m.name} ({bal < 0 ? `owes ${formatMoney(Math.abs(bal), currency)}` : bal > 0 ? `+${formatMoney(bal, currency)}` : 'settled'})
                  </option>
                );
              })}
            </Select>

            <div className="hidden sm:flex items-center justify-center pb-2.5 text-slate-400">
              <ArrowRight className="w-5 h-5" />
            </div>

            <Select
              label="Receiver (Paid to)"
              value={toUserId}
              onChange={(e) => {
                setToUserId(e.target.value);
                setError('');
              }}
              required
            >
              <option value="">Select receiver...</option>
              {groupMembers.map((m) => {
                const bal = groupSummary?.netBalances?.[m.id] ?? 0;
                return (
                  <option key={m.id} value={m.id}>
                    {m.name} ({bal > 0 ? `owed ${formatMoney(bal, currency)}` : bal < 0 ? formatMoney(bal, currency) : 'settled'})
                  </option>
                );
              })}
            </Select>
          </div>

          {fromUserId && toUserId && fromUserId !== toUserId && (
            <div
              className={`flex items-start justify-between gap-2 p-3 rounded-xl text-xs border ${
                maxAmount > 0
                  ? 'bg-sky-50 border-sky-200 text-sky-800'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  {maxAmount > 0 ? (
                    <>
                      Maximum valid settlement:{' '}
                      <strong>{formatMoney(maxAmount, currency)}</strong>
                      {suggestedAmount > 0 && suggestedAmount !== maxAmount && (
                        <> (suggested: {formatMoney(suggestedAmount, currency)})</>
                      )}
                    </>
                  ) : (
                    reason
                  )}
                </span>
              </div>
              {maxAmount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setAmount(maxAmount.toFixed(2));
                    setError('');
                  }}
                  className="font-semibold underline shrink-0 hover:text-sky-950 cursor-pointer"
                >
                  Use Max
                </button>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (error) setError('');
              }}
              required
            />
            <Input
              label="Date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <Input
            label="Note (optional)"
            placeholder="e.g., Bank transfer, cash, Venmo..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="success" disabled={noDebtsInGroup || maxAmount <= 0}>
              Record Payment
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
