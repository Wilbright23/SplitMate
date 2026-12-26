import { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Equal, DollarSign, Percent, Check, Sparkles, AlertCircle } from 'lucide-react';
import { selectMyGroups } from '../../app/selectors';
import { addExpense, updateExpense } from '../../features/expenses/expensesSlice';
import {
  calculateEqualSplits,
  calculatePercentageSplits,
  buildEvenExactAmounts,
  buildEvenPercentages,
  validateAndBuildSplits,
} from '../../utils/splitMath';
import { formatMoney, toCents, fromCents, getCurrencySymbol } from '../../utils/currency';
import { getTodayISO } from '../../utils/date';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import Avatar from '../ui/Avatar';

const SPLIT_TABS = [
  { id: 'equal', label: 'Equal Split', icon: Equal, desc: 'Divide evenly' },
  { id: 'exact', label: 'Exact Amounts', icon: DollarSign, desc: 'Specify amounts' },
  { id: 'percentage', label: 'Percentages', icon: Percent, desc: 'Split by %' },
];

export default function ExpenseForm({
  editingExpense = null,
  defaultGroupId = '',
  onSuccess,
  onCancel,
}) {
  const dispatch = useDispatch();
  const { usersById, currentUserId, currency } = useAuth();
  const myGroups = useSelector(selectMyGroups);
  const toast = useToast();
  const symbol = getCurrencySymbol(currency);

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [groupId, setGroupId] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [splitType, setSplitType] = useState('equal');
  const [participantIds, setParticipantIds] = useState([]);
  const [exactAmounts, setExactAmounts] = useState({});
  const [percentages, setPercentages] = useState({});
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Initialize form for either Add or Edit mode
  useEffect(() => {
    if (editingExpense) {
      setDescription(editingExpense.description || '');
      setAmount(editingExpense.amount !== undefined ? String(editingExpense.amount) : '');
      setDate(editingExpense.date || getTodayISO());
      setGroupId(editingExpense.groupId || '');
      setPaidBy(editingExpense.paidBy || currentUserId || '');
      setSplitType(editingExpense.splitType || 'equal');

      const ids = (editingExpense.splits || []).map((s) => s.userId);
      setParticipantIds(ids);

      const exactMap = {};
      const pctMap = {};
      (editingExpense.splits || []).forEach((s) => {
        exactMap[s.userId] = Number(s.amount).toFixed(2);
        if (s.percentage !== undefined) {
          pctMap[s.userId] = String(s.percentage);
        }
      });
      setExactAmounts(exactMap);
      setPercentages(
        Object.keys(pctMap).length > 0 ? pctMap : buildEvenPercentages(ids)
      );
      setErrors({});
    } else {
      const initialGroupId = defaultGroupId || myGroups[0]?.id || '';
      const group = myGroups.find((g) => g.id === initialGroupId);
      const members = group?.memberIds || [];
      setDescription('');
      setAmount('');
      setDate(getTodayISO());
      setGroupId(initialGroupId);
      setPaidBy(members.includes(currentUserId) ? currentUserId : members[0] || '');
      setSplitType('equal');
      setParticipantIds(members);
      setExactAmounts({});
      setPercentages(buildEvenPercentages(members));
      setErrors({});
    }
  }, [editingExpense, defaultGroupId]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedGroup = myGroups.find((g) => g.id === groupId);
  const groupMembers = useMemo(
    () => (selectedGroup?.memberIds || []).map((id) => usersById[id]).filter(Boolean),
    [selectedGroup, usersById]
  );

  // When switching group manually in Add mode, reset participants & payer to that group's members.
  const handleGroupChange = (newGroupId) => {
    setGroupId(newGroupId);
    const group = myGroups.find((g) => g.id === newGroupId);
    const members = group?.memberIds || [];
    setPaidBy(members.includes(currentUserId) ? currentUserId : members[0] || '');
    setParticipantIds(members);
    setExactAmounts(buildEvenExactAmounts(Number(amount) || 0, members));
    setPercentages(buildEvenPercentages(members));
    setErrors((prev) => ({ ...prev, groupId: '', splits: '' }));
  };

  const toggleParticipant = (userId) => {
    setParticipantIds((prev) => {
      const next = prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId];

      // Keep percentage and exact helpers synced cleanly if user toggles
      if (!prev.includes(userId)) {
        setExactAmounts((old) => ({ ...old, [userId]: old[userId] ?? '' }));
        setPercentages((old) => ({ ...old, [userId]: old[userId] ?? '' }));
      }
      return next;
    });
    setErrors((prev) => ({ ...prev, splits: '' }));
  };

  const selectAllParticipants = () => {
    const allIds = groupMembers.map((m) => m.id);
    setParticipantIds(allIds);
    if (splitType === 'exact') {
      setExactAmounts(buildEvenExactAmounts(Number(amount) || 0, allIds));
    } else if (splitType === 'percentage') {
      setPercentages(buildEvenPercentages(allIds));
    }
    setErrors((prev) => ({ ...prev, splits: '' }));
  };

  const handleAutoFillEven = () => {
    if (splitType === 'exact') {
      setExactAmounts(buildEvenExactAmounts(Number(amount) || 0, participantIds));
    } else if (splitType === 'percentage') {
      setPercentages(buildEvenPercentages(participantIds));
    }
    setErrors((prev) => ({ ...prev, splits: '' }));
  };

  const handleSplitTabChange = (nextType) => {
    setSplitType(nextType);
    if (nextType === 'exact') {
      const hasAnyValue = participantIds.some((id) => exactAmounts[id] !== undefined && exactAmounts[id] !== '');
      if (!hasAnyValue && Number(amount) > 0) {
        setExactAmounts(buildEvenExactAmounts(Number(amount), participantIds));
      }
    } else if (nextType === 'percentage') {
      const hasAnyValue = participantIds.some((id) => percentages[id] !== undefined && percentages[id] !== '');
      if (!hasAnyValue) {
        setPercentages(buildEvenPercentages(participantIds));
      }
    }
    setErrors((prev) => ({ ...prev, splits: '' }));
  };

  // Live preview calculations
  const totalCents = toCents(amount);
  const equalPreview = useMemo(
    () => calculateEqualSplits(amount, participantIds),
    [amount, participantIds]
  );
  const exactSumCents = useMemo(
    () =>
      participantIds.reduce((sum, id) => {
        const val = Number(exactAmounts[id]);
        return sum + (Number.isFinite(val) && val >= 0 ? toCents(val) : 0);
      }, 0),
    [participantIds, exactAmounts]
  );
  const pctBasisSum = useMemo(
    () =>
      participantIds.reduce((sum, id) => {
        const val = Number(percentages[id]);
        return sum + (Number.isFinite(val) && val >= 0 ? Math.round((val + Number.EPSILON) * 100) : 0);
      }, 0),
    [participantIds, percentages]
  );
  const pctPreview = useMemo(
    () => calculatePercentageSplits(amount, participantIds, percentages),
    [amount, participantIds, percentages]
  );

  const previewByUser = useMemo(() => {
    const map = {};
    if (splitType === 'equal') {
      equalPreview.forEach((s) => {
        map[s.userId] = s.amount;
      });
    } else if (splitType === 'percentage') {
      pctPreview.forEach((s) => {
        map[s.userId] = s.amount;
      });
    } else {
      participantIds.forEach((id) => {
        map[id] = Number(exactAmounts[id]) || 0;
      });
    }
    return map;
  }, [splitType, equalPreview, pctPreview, participantIds, exactAmounts]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!description.trim()) nextErrors.description = 'Description is required.';
    if (totalCents <= 0) nextErrors.amount = 'Enter an amount greater than 0.';
    if (!date) nextErrors.date = 'Date is required.';
    if (!groupId) nextErrors.groupId = 'Select a group.';
    if (!paidBy) nextErrors.paidBy = 'Select who paid.';

    const { splits, error: splitError } = validateAndBuildSplits({
      amount,
      splitType,
      participantIds,
      exactAmountsByUser: exactAmounts,
      percentagesByUser: percentages,
    });

    if (splitError) nextErrors.splits = splitError;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error(Object.values(nextErrors)[0]);
      return;
    }

    setSubmitting(true);
    const payload = {
      groupId,
      description: description.trim(),
      amount: fromCents(totalCents),
      date,
      paidBy,
      splitType,
      splits,
      createdBy: currentUserId,
    };

    if (editingExpense) {
      dispatch(updateExpense({ id: editingExpense.id, ...payload }));
      toast.success('Expense updated and balances recalculated.');
    } else {
      dispatch(addExpense(payload));
      toast.success(`Expense "${payload.description}" added!`);
    }

    setSubmitting(false);
    onSuccess?.(groupId);
  };

  const exactDiffCents = totalCents - exactSumCents;
  const pctDiffBasis = 10000 - pctBasisSum;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <h2 className="text-base font-bold text-slate-900 mb-4">Expense Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Description"
            placeholder="e.g., Dinner, Grocery Run, Hotel Booking"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (errors.description) setErrors((p) => ({ ...p, description: '' }));
            }}
            error={errors.description}
            containerClassName="sm:col-span-2"
            required
          />

          <Input
            label={`Amount (${symbol})`}
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              if (errors.amount) setErrors((p) => ({ ...p, amount: '' }));
            }}
            error={errors.amount}
            required
          />

          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              if (errors.date) setErrors((p) => ({ ...p, date: '' }));
            }}
            error={errors.date}
            required
          />

          <Select
            label="Group"
            value={groupId}
            onChange={(e) => handleGroupChange(e.target.value)}
            error={errors.groupId}
            required
          >
            {myGroups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.memberIds.length} members)
              </option>
            ))}
          </Select>

          <Select
            label="Paid By"
            value={paidBy}
            onChange={(e) => setPaidBy(e.target.value)}
            error={errors.paidBy}
            required
          >
            {groupMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} {m.id === currentUserId ? '(You)' : ''}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Split Method & Participants</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Choose who is included and how the total is divided.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {splitType !== 'equal' && (
              <Button type="button" variant="subtle" size="sm" onClick={handleAutoFillEven}>
                <Sparkles className="w-3.5 h-3.5" />
                Split Evenly
              </Button>
            )}
            <Button type="button" variant="outline" size="sm" onClick={selectAllParticipants}>
              Select All
            </Button>
          </div>
        </div>

        {/* Split type tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5">
          {SPLIT_TABS.map(({ id, label, icon: Icon, desc }) => {
            const active = splitType === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSplitTabChange(id)}
                className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'border-emerald-500 bg-emerald-50/70 ring-1 ring-emerald-500/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    active ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <div>
                  <p className={`text-sm font-semibold ${active ? 'text-emerald-900' : 'text-slate-900'}`}>
                    {label}
                  </p>
                  <p className="text-xs text-slate-500">{desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Participant split rows */}
        <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
          {groupMembers.map((member) => {
            const selected = participantIds.includes(member.id);
            const share = previewByUser[member.id] ?? 0;

            return (
              <div
                key={member.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 transition-colors ${
                  selected ? 'bg-white' : 'bg-slate-50/70 opacity-75'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleParticipant(member.id)}
                  className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                >
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      selected
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <Avatar name={member.name} color={member.avatarColor} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {member.name} {member.id === currentUserId && <span className="text-xs text-slate-400">(You)</span>}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{member.email}</p>
                  </div>
                </button>

                {selected && (
                  <div className="flex items-center justify-end gap-3 pl-8 sm:pl-0 shrink-0">
                    {splitType === 'equal' && (
                      <span className="text-sm font-bold text-slate-900 tabular-nums">
                        {formatMoney(share, currency)}
                      </span>
                    )}

                    {splitType === 'exact' && (
                      <div className="relative w-32">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                          {symbol}
                        </span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={exactAmounts[member.id] ?? ''}
                          onChange={(e) => {
                            setExactAmounts((prev) => ({
                              ...prev,
                              [member.id]: e.target.value,
                            }));
                            setErrors((prev) => ({ ...prev, splits: '' }));
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white pl-7 pr-2.5 py-1.5 text-sm font-medium text-slate-900 text-right tabular-nums focus:outline-none focus:ring-2 focus:border-emerald-600 focus:ring-emerald-600/20"
                        />
                      </div>
                    )}

                    {splitType === 'percentage' && (
                      <div className="flex items-center gap-2.5">
                        <div className="relative w-24">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            max="100"
                            placeholder="0"
                            value={percentages[member.id] ?? ''}
                            onChange={(e) => {
                              setPercentages((prev) => ({
                                ...prev,
                                [member.id]: e.target.value,
                              }));
                              setErrors((prev) => ({ ...prev, splits: '' }));
                            }}
                            className="w-full rounded-lg border border-slate-300 bg-white pl-2.5 pr-6 py-1.5 text-sm font-medium text-slate-900 text-right tabular-nums focus:outline-none focus:ring-2 focus:border-emerald-600 focus:ring-emerald-600/20"
                          />
                          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                            %
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-slate-600 w-20 text-right tabular-nums">
                          {formatMoney(share, currency)}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Live split reconciliation bar */}
        <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-sm">
          <div className="text-slate-600">
            <span>Selected: </span>
            <strong className="text-slate-900">{participantIds.length}</strong>
            <span> of {groupMembers.length}</span>
          </div>

          {splitType === 'equal' && (
            <div className="text-emerald-700 font-medium">
              {totalCents > 0 && participantIds.length > 0
                ? `Auto-rounded exactly to ${formatMoney(fromCents(totalCents), currency)}`
                : 'Enter an amount to preview equal shares'}
            </div>
          )}

          {splitType === 'exact' && (
            <div
              className={`font-semibold tabular-nums ${
                totalCents > 0 && exactDiffCents === 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              Allocated: {formatMoney(fromCents(exactSumCents), currency)} /{' '}
              {formatMoney(fromCents(totalCents), currency)}
              {totalCents > 0 && exactDiffCents !== 0 && (
                <span className="ml-2 text-xs">
                  ({exactDiffCents > 0 ? `${formatMoney(fromCents(exactDiffCents), currency)} left` : `${formatMoney(fromCents(Math.abs(exactDiffCents)), currency)} over`})
                </span>
              )}
            </div>
          )}

          {splitType === 'percentage' && (
            <div
              className={`font-semibold tabular-nums ${
                pctDiffBasis === 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              Total: {(pctBasisSum / 100).toFixed(2)}% / 100.00%
              {pctDiffBasis !== 0 && (
                <span className="ml-2 text-xs">
                  ({pctDiffBasis > 0 ? `${(pctDiffBasis / 100).toFixed(2)}% left` : `${(Math.abs(pctDiffBasis) / 100).toFixed(2)}% over`})
                </span>
              )}
            </div>
          )}
        </div>

        {errors.splits && (
          <div className="mt-3 flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm font-medium text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errors.splits}</span>
          </div>
        )}
      </Card>

      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="success" size="lg" loading={submitting}>
          {editingExpense ? 'Save Expense Changes' : 'Save Expense'}
        </Button>
      </div>
    </form>
  );
}
