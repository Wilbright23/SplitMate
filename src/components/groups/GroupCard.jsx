import { Link } from 'react-router-dom';
import { Users, ArrowRight, UserPlus } from 'lucide-react';
import { getCategoryMeta } from '../../utils/seedData';
import { formatMoney } from '../../utils/currency';
import Card from '../ui/Card';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';

export default function GroupCard({
  group,
  usersById,
  currency = 'USD',
  myBalance = 0,
  totalSpent = 0,
  isDiscoverable = false,
  onJoin,
}) {
  const category = getCategoryMeta(group.category);
  const members = (group.memberIds || []).map((id) => usersById[id]).filter(Boolean);

  return (
    <Card className="flex flex-col h-full hover:shadow-md hover:border-slate-300/90 transition-all duration-200">
      <div className="flex items-start justify-between gap-3 mb-3">
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${category.color}`}>
          {category.label}
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
          <Users className="w-3.5 h-3.5" />
          {members.length}
        </span>
      </div>

      <h3 className="text-base font-bold text-slate-900 leading-snug">{group.name}</h3>
      <p className="text-sm text-slate-500 mt-1 line-clamp-2 min-h-[2.5rem]">
        {group.description || 'Shared expenses group.'}
      </p>

      {/* Member avatars stack */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
        <div className="flex -space-x-2">
          {members.slice(0, 4).map((m) => (
            <Avatar
              key={m.id}
              name={m.name}
              color={m.avatarColor}
              size="sm"
              className="ring-2 ring-white"
            />
          ))}
          {members.length > 4 && (
            <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 text-xs font-semibold flex items-center justify-center ring-2 ring-white">
              +{members.length - 4}
            </div>
          )}
        </div>

        {!isDiscoverable && (
          <div className="text-right">
            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
              {myBalance > 0 ? 'You are owed' : myBalance < 0 ? 'You owe' : 'Settled'}
            </p>
            <p
              className={`text-sm font-bold ${
                myBalance > 0
                  ? 'text-emerald-600'
                  : myBalance < 0
                    ? 'text-rose-600'
                    : 'text-slate-600'
              }`}
            >
              {myBalance === 0 ? formatMoney(0, currency) : formatMoney(Math.abs(myBalance), currency)}
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 mt-4">
        <span className="text-xs text-slate-500">
          Total spent: <strong className="text-slate-700">{formatMoney(totalSpent, currency)}</strong>
        </span>

        {isDiscoverable ? (
          <Button variant="success" size="sm" onClick={() => onJoin?.(group.id)}>
            <UserPlus className="w-3.5 h-3.5" />
            Join Group
          </Button>
        ) : (
          <Link to={`/groups/${group.id}`}>
            <Button variant="outline" size="sm">
              Open
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}
