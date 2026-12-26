import { Link } from 'react-router-dom';
import { Pencil, Trash2, Receipt } from 'lucide-react';
import { formatMoney, toCents } from '../../utils/currency';
import { formatDate } from '../../utils/date';
import Badge from '../ui/Badge';

const SPLIT_LABELS = {
  equal: { text: 'Equal', tone: 'sky' },
  exact: { text: 'Exact', tone: 'violet' },
  percentage: { text: 'Percent', tone: 'amber' },
};

export default function ExpenseListItem({
  expense,
  groupName,
  usersById,
  currentUserId,
  currency = 'USD',
  onDelete,
  showGroup = true,
}) {
  const payer = usersById[expense.paidBy];
  const payerLabel = expense.paidBy === currentUserId ? 'You' : payer?.name || 'Unknown';
  const mySplit = (expense.splits || []).find((s) => s.userId === currentUserId);
  const myShare = mySplit ? mySplit.amount : 0;

  // How much the current user personally lent or borrowed on this expense
  const myDeltaCents =
    (expense.paidBy === currentUserId ? toCents(expense.amount) : 0) - toCents(myShare);
  const myDelta = myDeltaCents / 100;

  const splitBadge = SPLIT_LABELS[expense.splitType] || SPLIT_LABELS.equal;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 hover:bg-slate-50/80 transition-colors">
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 mt-0.5">
          <Receipt className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-semibold text-slate-900 truncate">
              {expense.description}
            </h4>
            <Badge tone={splitBadge.tone}>{splitBadge.text}</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span>{formatDate(expense.date)}</span>
            <span>•</span>
            <span>
              Paid by <strong className="text-slate-700">{payerLabel}</strong>
            </span>
            {showGroup && groupName && (
              <>
                <span>•</span>
                <Link
                  to={`/groups/${expense.groupId}`}
                  className="text-sky-600 hover:underline font-medium"
                >
                  {groupName}
                </Link>
              </>
            )}
            <span>•</span>
            <span>{(expense.splits || []).length} participants</span>
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-4 pl-13 sm:pl-0 shrink-0">
        <div className="text-left sm:text-right">
          <p className="text-sm font-bold text-slate-900 tabular-nums">
            {formatMoney(expense.amount, currency)}
          </p>
          <p
            className={`text-xs font-medium tabular-nums ${
              myDelta > 0
                ? 'text-emerald-600'
                : myDelta < 0
                  ? 'text-rose-600'
                  : 'text-slate-400'
            }`}
          >
            {myDelta > 0
              ? `You lent ${formatMoney(myDelta, currency)}`
              : myDelta < 0
                ? `You owe ${formatMoney(Math.abs(myDelta), currency)}`
                : mySplit
                  ? 'Even'
                  : 'Not involved'}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <Link
            to={`/expenses/${expense.id}/edit`}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-200/70 transition-colors"
            title="Edit expense"
            aria-label={`Edit ${expense.description}`}
          >
            <Pencil className="w-4 h-4" />
          </Link>
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(expense)}
              className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              title="Delete expense"
              aria-label={`Delete ${expense.description}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
