import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import SettleUpModal from '../settlements/SettleUpModal';

function getPageTitle(pathname) {
  if (pathname.startsWith('/dashboard')) return 'Dashboard';
  if (pathname === '/groups') return 'All Groups';
  if (pathname.startsWith('/groups/')) return 'Group Details';
  if (pathname === '/expenses/new') return 'Add Expense';
  if (pathname.startsWith('/expenses/') && pathname.endsWith('/edit')) return 'Edit Expense';
  if (pathname.startsWith('/expenses')) return 'All Expenses';
  if (pathname.startsWith('/balances')) return 'Balances & Debt Simplification';
  if (pathname.startsWith('/settlements')) return 'Settlement History';
  if (pathname.startsWith('/profile')) return 'Profile & Settings';
  return 'SplitMate';
}

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickSettleOpen, setQuickSettleOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#f4f6fa] flex">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <Topbar
          title={getPageTitle(location.pathname)}
          onOpenMenu={() => setSidebarOpen(true)}
          onQuickSettle={() => setQuickSettleOpen(true)}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto animate-fade-in">
          <Outlet />
        </main>

        <footer className="px-4 sm:px-6 lg:px-8 py-4 text-center sm:text-left text-xs text-slate-400 border-t border-slate-200/60">
          SplitMate Demo — Data is saved locally in your browser via Local Storage.
        </footer>
      </div>

      <SettleUpModal isOpen={quickSettleOpen} onClose={() => setQuickSettleOpen(false)} />
    </div>
  );
}
