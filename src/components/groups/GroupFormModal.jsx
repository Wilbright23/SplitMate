import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Plus, X, Mail } from 'lucide-react';
import { GROUP_CATEGORIES } from '../../utils/seedData';
import { generateId, normalizeEmail, validateEmail, validateName } from '../../utils/validation';
import { ensureUserByEmail } from '../../features/auth/authSlice';
import { createGroup, updateGroup } from '../../features/groups/groupsSlice';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';

export default function GroupFormModal({ isOpen, onClose, editingGroup = null, onSaved }) {
  const dispatch = useDispatch();
  const { currentUserId, allUsers } = useAuth();
  const toast = useToast();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('trip');
  const [emailInput, setEmailInput] = useState('');
  const [invitedEmails, setInvitedEmails] = useState([]);
  const [errors, setErrors] = useState({});
  const [emailError, setEmailError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (editingGroup) {
        setName(editingGroup.name || '');
        setDescription(editingGroup.description || '');
        setCategory(editingGroup.category || 'trip');
      } else {
        setName('');
        setDescription('');
        setCategory('trip');
      }
      setEmailInput('');
      setInvitedEmails([]);
      setErrors({});
      setEmailError('');
    }
  }, [isOpen, editingGroup]);

  const suggestedUsers = allUsers.filter(
    (u) =>
      u.id !== currentUserId &&
      !invitedEmails.includes(normalizeEmail(u.email))
  );

  const handleAddEmail = (emailToAdd) => {
    const raw = emailToAdd ?? emailInput;
    const err = validateEmail(raw);
    if (err) {
      setEmailError(err);
      return;
    }
    const clean = normalizeEmail(raw);
    const myEmail = allUsers.find((u) => u.id === currentUserId)?.email;
    if (normalizeEmail(myEmail) === clean) {
      setEmailError('You are automatically added to the group.');
      return;
    }
    if (invitedEmails.includes(clean)) {
      setEmailError('This email is already added.');
      return;
    }
    setInvitedEmails((prev) => [...prev, clean]);
    setEmailInput('');
    setEmailError('');
  };

  const handleRemoveEmail = (email) => {
    setInvitedEmails((prev) => prev.filter((e) => e !== email));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nameErr = validateName(name, 'Group name');
    if (nameErr) {
      setErrors({ name: nameErr });
      return;
    }

    if (editingGroup) {
      dispatch(updateGroup({ id: editingGroup.id, name, description, category }));
      toast.success('Group updated successfully.');
      onSaved?.(editingGroup.id);
      onClose();
      return;
    }

    // Resolve emails to existing or newly created placeholder user IDs
    const memberIds = [currentUserId];
    invitedEmails.forEach((email) => {
      const existing = allUsers.find((u) => normalizeEmail(u.email) === email);
      if (existing) {
        memberIds.push(existing.id);
      } else {
        const newUserId = generateId('usr');
        dispatch(ensureUserByEmail({ id: newUserId, email }));
        memberIds.push(newUserId);
      }
    });

    const newGroupId = generateId('grp');
    dispatch(
      createGroup({
        id: newGroupId,
        name,
        description,
        category,
        memberIds,
        createdBy: currentUserId,
      })
    );

    toast.success(`Group "${name.trim()}" created!`);
    onSaved?.(newGroupId);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingGroup ? 'Edit Group' : 'Create New Group'}
      description={
        editingGroup
          ? 'Update your group name, description, or category.'
          : 'Organize shared expenses with friends, roommates, or travel buddies.'
      }
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Group Name"
          name="groupName"
          placeholder="e.g., Goa Trip, Apartment 3A, Team Lunch"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors({});
          }}
          error={errors.name}
          required
        />

        <div>
          <label htmlFor="groupDescription" className="block text-sm font-medium text-slate-700 mb-1.5">
            Description
          </label>
          <textarea
            id="groupDescription"
            rows={2}
            placeholder="Optional note about what expenses belong here..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-slate-900 focus:ring-slate-900/10"
          />
        </div>

        <Select
          label="Category"
          name="groupCategory"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {GROUP_CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.label}
            </option>
          ))}
        </Select>

        {!editingGroup && (
          <div className="pt-2 border-t border-slate-100">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Add Members by Email
            </label>
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  type="email"
                  icon={Mail}
                  placeholder="friend@example.com"
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    if (emailError) setEmailError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddEmail();
                    }
                  }}
                  error={emailError}
                />
              </div>
              <Button type="button" variant="outline" onClick={() => handleAddEmail()} className="h-[42px]">
                <Plus className="w-4 h-4" />
                Add
              </Button>
            </div>

            {/* Quick pick sample users */}
            {suggestedUsers.length > 0 && (
              <div className="mt-2.5">
                <p className="text-xs text-slate-500 mb-1.5">Quick add existing users:</p>
                <div className="flex flex-wrap gap-1.5">
                  {suggestedUsers.slice(0, 6).map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => handleAddEmail(u.email)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      {u.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Added emails chips */}
            {invitedEmails.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {invitedEmails.map((email) => (
                  <span
                    key={email}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200"
                  >
                    {email}
                    <button
                      type="button"
                      onClick={() => handleRemoveEmail(email)}
                      className="hover:text-emerald-900 cursor-pointer"
                      aria-label={`Remove ${email}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="success">
            {editingGroup ? 'Save Changes' : 'Create Group'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
