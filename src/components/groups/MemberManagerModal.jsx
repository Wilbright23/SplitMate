import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Mail, Plus, UserMinus } from 'lucide-react';
import { ensureUserByEmail } from '../../features/auth/authSlice';
import { addMemberToGroup, removeMemberFromGroup } from '../../features/groups/groupsSlice';
import { generateId, normalizeEmail, validateEmail } from '../../utils/validation';
import { formatMoney, toCents } from '../../utils/currency';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Avatar from '../ui/Avatar';

export default function MemberManagerModal({ isOpen, onClose, group, netBalances = {} }) {
  const dispatch = useDispatch();
  const { allUsers, usersById, currentUserId, currency } = useAuth();
  const toast = useToast();

  const [emailInput, setEmailInput] = useState('');
  const [error, setError] = useState('');

  if (!group) return null;

  const memberIds = group.memberIds || [];
  const members = memberIds.map((id) => usersById[id]).filter(Boolean);
  const nonMembers = allUsers.filter((u) => !memberIds.includes(u.id));

  const handleAddByEmail = (emailToAdd) => {
    const raw = emailToAdd ?? emailInput;
    const err = validateEmail(raw);
    if (err) {
      setError(err);
      return;
    }
    const clean = normalizeEmail(raw);
    const existing = allUsers.find((u) => normalizeEmail(u.email) === clean);

    if (existing) {
      if (memberIds.includes(existing.id)) {
        setError(`${existing.name} is already a member of this group.`);
        return;
      }
      dispatch(addMemberToGroup({ groupId: group.id, userId: existing.id }));
      toast.success(`Added ${existing.name} to ${group.name}.`);
    } else {
      const newUserId = generateId('usr');
      dispatch(ensureUserByEmail({ id: newUserId, email: clean }));
      dispatch(addMemberToGroup({ groupId: group.id, userId: newUserId }));
      toast.success(`Invited ${clean} to ${group.name}.`);
    }
    setEmailInput('');
    setError('');
  };

  const handleRemoveMember = (member) => {
    if (memberIds.length <= 1) {
      toast.error('A group must have at least one member.');
      return;
    }
    const balance = netBalances[member.id] ?? 0;
    if (toCents(balance) !== 0) {
      toast.error(
        `Cannot remove ${member.name} while they have an unsettled balance (${formatMoney(balance, currency)}). Settle up first.`
      );
      return;
    }
    dispatch(removeMemberFromGroup({ groupId: group.id, userId: member.id }));
    toast.info(`Removed ${member.name} from ${group.name}.`);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Manage Group Members"
      description={`Add or remove people in "${group.name}".`}
      size="md"
    >
      <div className="space-y-5">
        {/* Add member form */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Invite Member by Email
          </label>
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                type="email"
                icon={Mail}
                placeholder="name@example.com"
                value={emailInput}
                onChange={(e) => {
                  setEmailInput(e.target.value);
                  if (error) setError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddByEmail();
                  }
                }}
                error={error}
              />
            </div>
            <Button variant="success" onClick={() => handleAddByEmail()} className="h-[42px]">
              <Plus className="w-4 h-4" />
              Add
            </Button>
          </div>

          {nonMembers.length > 0 && (
            <div className="mt-2.5">
              <p className="text-xs text-slate-500 mb-1.5">Quick add:</p>
              <div className="flex flex-wrap gap-1.5">
                {nonMembers.slice(0, 6).map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleAddByEmail(u.email)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    {u.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Current members list */}
        <div className="border-t border-slate-100 pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
            Current Members ({members.length})
          </h3>
          <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
            {members.map((m) => {
              const bal = netBalances[m.id] ?? 0;
              const isMe = m.id === currentUserId;
              return (
                <div key={m.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={m.name} color={m.avatarColor} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {m.name} {isMe && <span className="text-xs text-slate-400">(You)</span>}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{m.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`text-xs font-semibold ${
                        bal > 0
                          ? 'text-emerald-600'
                          : bal < 0
                            ? 'text-rose-600'
                            : 'text-slate-400'
                      }`}
                    >
                      {formatMoney(bal, currency, { showSign: bal !== 0 })}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(m)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title={
                        toCents(bal) !== 0
                          ? 'Settle balance before removing'
                          : `Remove ${m.name}`
                      }
                      aria-label={`Remove ${m.name}`}
                    >
                      <UserMinus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end pt-3 border-t border-slate-100">
          <Button variant="outline" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}
