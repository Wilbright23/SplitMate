import { ArrowRight } from 'lucide-react';
import { formatMoney } from '../../utils/currency';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';

export default function SimplifiedDebtCard({
  debt,
  fromUser,
  toUser,
  currency = 'USD',
  currentUserId,
  groupName,
  onSettle,
}) {
  const fromName = fromUser?.id === currentUserId ? 'You' : fromUser?.name || 'Unknown';
  const toName = toUser?.id === currentUserId ? 'You' : toUser?.name || 'Unknown';
  const isUserDebtor = fromUser?.id === currentUserId;
  const isUserCreditor = toUser?.id === currentUserId;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-200/80 bg-white hover:border-slate-300 transition-colors">
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center -space-x-2 shrink-0">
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
          <p className="text-sm text-slate-800 flex flex-wrap items-center gap-1.5">
            <strong className={isUserDebtor ? 'text-rose-600' : 'text-slate-900'}>
              {fromName}
            </strong>
            <span className="text-slate-500">{isUserDebtor ? 'pay' : 'pays'}</span>
            <strong
              className={
                isUserCreditor
                  ? 'text-emerald-600'
                  : isUserDebtor
                    ? 'text-rose-600'
                    : 'text-slate-900'
              }
            >
              {formatMoney(debt.amount, currency)}
            </strong>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 inline shrink-0" />
            <strong className={isUserCreditor ? 'text-emerald-600' : 'text-slate-900'}>
              {toName}
            </strong>
          </p>
          {groupName && <p className="text-xs text-slate-400 mt-0.5">{groupName}</p>}
        </div>
      </div>

      {onSettle && (
        <Button
          size="sm"
          variant={isUserDebtor ? 'danger' : isUserCreditor ? 'success' : 'outline'}
          onClick={() => onSettle(debt)}
          className="shrink-0 self-start sm:self-center"
        >
          Settle Up
        </Button>
      )}
    </div>
  );
}
