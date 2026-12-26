import { Link } from 'react-router-dom';
import { Menu, Plus, ArrowLeftRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';

export default function Topbar({ title, onOpenMenu, onQuickSettle }) {
  const { currentUser } = useAuth();

  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 h-16">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMenu}
            className="lg:hidden p-2 -ml-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">{title}</h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {onQuickSettle && (
            <Button variant="outline" size="sm" onClick={onQuickSettle} className="hidden sm:inline-flex">
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Settle Up</span>
            </Button>
          )}
          <Link to="/expenses/new">
            <Button variant="success" size="sm">
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Expense</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </Link>
          <Link
            to="/profile"
            className="rounded-full ring-2 ring-transparent hover:ring-slate-200 transition-all"
            title="Profile & Settings"
          >
            <Avatar name={currentUser?.name} color={currentUser?.avatarColor} size="sm" />
          </Link>
        </div>
      </div>
    </header>
  );
}
