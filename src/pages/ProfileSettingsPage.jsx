import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Lock, RotateCcw, LogOut, ShieldAlert, Save } from 'lucide-react';
import { CURRENCIES } from '../utils/currency';
import { AVATAR_COLORS } from '../utils/seedData';
import {
  normalizeEmail,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validation';
import { resetDemoData } from '../app/store';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';
import ConfirmModal from '../components/ui/ConfirmModal';

export default function ProfileSettingsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentUser, allUsers, currency, updateProfile, updatePassword, logout } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [avatarColor, setAvatarColor] = useState(currentUser?.avatarColor || AVATAR_COLORS[0]);
  const [preferredCurrency, setPreferredCurrency] = useState(currency || 'USD');
  const [profileErrors, setProfileErrors] = useState({});

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState({});

  const [resetOpen, setResetOpen] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const errs = {};
    const nameErr = validateName(name, 'Full name');
    if (nameErr) errs.name = nameErr;

    const emailErr = validateEmail(email);
    if (emailErr) errs.email = emailErr;

    const cleanEmail = normalizeEmail(email);
    const conflict = allUsers.find(
      (u) => u.id !== currentUser?.id && normalizeEmail(u.email) === cleanEmail
    );
    if (!emailErr && conflict) {
      errs.email = 'That email address is already used by another account.';
    }

    if (Object.keys(errs).length > 0) {
      setProfileErrors(errs);
      return;
    }

    updateProfile({
      name,
      email: cleanEmail,
      avatarColor,
      currency: preferredCurrency,
    });
    setProfileErrors({});
    toast.success('Profile and preferences saved!');
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    const errs = {};
    if (currentPassword !== currentUser?.password) {
      errs.currentPassword = 'Current password is incorrect.';
    }
    const passErr = validatePassword(newPassword);
    if (passErr) errs.newPassword = passErr;
    if (newPassword !== confirmNewPassword) {
      errs.confirmNewPassword = 'New passwords do not match.';
    }

    if (Object.keys(errs).length > 0) {
      setPasswordErrors(errs);
      return;
    }

    updatePassword(newPassword);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setPasswordErrors({});
    toast.success('Password updated locally.');
  };

  const handleResetDemo = () => {
    resetDemoData(dispatch, { keepLoggedIn: true });
    setResetOpen(false);
    toast.success('Demo data has been reset to its initial state.');
    navigate('/dashboard');
  };

  const handleLogout = () => {
    logout();
    toast.info('Signed out successfully.');
    navigate('/login');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Profile & Settings</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage your profile, display currency, password, and demo storage data.
        </p>
      </div>

      {/* Security reminder */}
      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs leading-relaxed">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
        <span>
          <strong>Frontend-Only Demo:</strong> Your profile, expenses, and credentials live only in
          your browser&apos;s Local Storage. Do not reuse real passwords.
        </span>
      </div>

      {/* Profile Form */}
      <Card>
        <div className="flex items-center gap-4 pb-5 mb-5 border-b border-slate-100">
          <Avatar name={name || currentUser?.name} color={avatarColor} size="lg" />
          <div>
            <h3 className="text-lg font-bold text-slate-900">{currentUser?.name}</h3>
            <p className="text-sm text-slate-500">{currentUser?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              icon={User}
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={profileErrors.name}
              required
            />
            <Input
              label="Email Address"
              type="email"
              icon={Mail}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={profileErrors.email}
              required
            />
          </div>

          <Select
            label="Display Currency Symbol"
            value={preferredCurrency}
            onChange={(e) => setPreferredCurrency(e.target.value)}
            hint="Updates the displayed symbol across SplitMate (no automatic FX conversion)."
          >
            {Object.values(CURRENCIES).map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </Select>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Avatar Color</label>
            <div className="flex flex-wrap gap-2.5">
              {AVATAR_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setAvatarColor(color)}
                  className={`w-8 h-8 rounded-full ${color} transition-transform cursor-pointer ${
                    avatarColor === color
                      ? 'ring-2 ring-offset-2 ring-slate-900 scale-110'
                      : 'hover:scale-105'
                  }`}
                  aria-label={`Select color ${color}`}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-100">
            <Button type="submit" variant="success">
              <Save className="w-4 h-4" />
              Save Changes
            </Button>
          </div>
        </form>
      </Card>

      {/* Change Password */}
      <Card>
        <h3 className="text-base font-bold text-slate-900 mb-1">Change Password</h3>
        <p className="text-xs text-slate-500 mb-4">Update your demo login password.</p>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            icon={Lock}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            error={passwordErrors.currentPassword}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="New Password"
              type="password"
              icon={Lock}
              placeholder="Min. 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              error={passwordErrors.newPassword}
              required
            />
            <Input
              label="Confirm New Password"
              type="password"
              icon={Lock}
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              error={passwordErrors.confirmNewPassword}
              required
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" variant="primary">
              Update Password
            </Button>
          </div>
        </form>
      </Card>

      {/* Account & Data Management */}
      <Card>
        <h3 className="text-base font-bold text-slate-900 mb-1">Data & Session</h3>
        <p className="text-xs text-slate-500 mb-4">
          Restore the original sample groups and expenses or sign out of your current session.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" onClick={() => setResetOpen(true)}>
            <RotateCcw className="w-4 h-4" />
            Reset Demo Data
          </Button>
          <Button variant="danger" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </div>
      </Card>

      <ConfirmModal
        isOpen={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleResetDemo}
        title="Reset Demo Data"
        message="This will clear all custom groups, expenses, settlements, and extra accounts in Local Storage and restore the original SplitMate sample dataset. You will stay signed in as Alex Morgan."
        confirmLabel="Reset Data"
      />
    </div>
  );
}
