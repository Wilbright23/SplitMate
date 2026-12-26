import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Plus, Search, Receipt } from 'lucide-react';
import { selectMyExpenses, selectMyGroups, selectGroupsById } from '../app/selectors';
import { deleteExpense } from '../features/expenses/expensesSlice';
import { formatMoney, toCents, fromCents } from '../utils/currency';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import EmptyState from '../components/ui/EmptyState';
import ConfirmModal from '../components/ui/ConfirmModal';
import ExpenseListItem from '../components/expenses/ExpenseListItem';

export default function AllExpensesPage() {
  const dispatch = useDispatch();
  const { usersById, currentUserId, currency } = useAuth();
  const myExpenses = useSelector(selectMyExpenses);
  const myGroups = useSelector(selectMyGroups);
  const groupsById = useSelector(selectGroupsById);
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('all');
  const [splitFilter, setSplitFilter] = useState('all');
  const [expenseToDelete, setExpenseToDelete] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return myExpenses.filter((exp) => {
      if (groupFilter !== 'all' && exp.groupId !== groupFilter) return false;
      if (splitFilter !== 'all' && exp.splitType !== splitFilter) return false;
      if (q) {
        const payerName = (usersById[exp.paidBy]?.name || '').toLowerCase();
        const grpName = (groupsById[exp.groupId]?.name || '').toLowerCase();
        return (
          exp.description.toLowerCase().includes(q) ||
          payerName.includes(q) ||
          grpName.includes(q)
        );
      }
      return true;
    });
  }, [myExpenses, search, groupFilter, splitFilter, usersById, groupsById]);

  const totalFilteredCents = filtered.reduce((sum, e) => sum + toCents(e.amount), 0);

  const handleConfirmDelete = () => {
    if (!expenseToDelete) return;
    dispatch(deleteExpense(expenseToDelete.id));
    toast.success(`Deleted "${expenseToDelete.description}".`);
    setExpenseToDelete(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">All Expenses</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Search, filter, edit, or delete expenses across all your groups.
          </p>
        </div>
        <Link to="/expenses/new">
          <Button variant="success">
            <Plus className="w-4 h-4" />
            Add Expense
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card padding="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Input
            icon={Search}
            placeholder="Search description, payer, or group..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)}>
            <option value="all">All Groups</option>
            {myGroups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </Select>
          <Select value={splitFilter} onChange={(e) => setSplitFilter(e.target.value)}>
            <option value="all">All Split Types</option>
            <option value="equal">Equal Split</option>
            <option value="exact">Exact Split</option>
            <option value="percentage">Percentage Split</option>
          </Select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-900">{filtered.length}</strong> of{' '}
            {myExpenses.length} expenses
          </span>
          <span>
            Total shown:{' '}
            <strong className="text-slate-900">
              {formatMoney(fromCents(totalFilteredCents), currency)}
            </strong>
          </span>
        </div>
      </Card>

      {/* Expense List */}
      <Card padding="p-0">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title={myExpenses.length === 0 ? 'No expenses recorded yet' : 'No matching expenses'}
            description={
              myExpenses.length === 0
                ? 'Start splitting costs with your friends or roommates by adding an expense.'
                : 'Try changing your search query or filters.'
            }
            action={
              myExpenses.length === 0 ? (
                <Link to="/expenses/new">
                  <Button variant="success" size="sm">
                    <Plus className="w-4 h-4" />
                    Add First Expense
                  </Button>
                </Link>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearch('');
                    setGroupFilter('all');
                    setSplitFilter('all');
                  }}
                >
                  Clear Filters
                </Button>
              )
            }
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((exp) => (
              <ExpenseListItem
                key={exp.id}
                expense={exp}
                groupName={groupsById[exp.groupId]?.name}
                usersById={usersById}
                currentUserId={currentUserId}
                currency={currency}
                onDelete={(item) => setExpenseToDelete(item)}
              />
            ))}
          </div>
        )}
      </Card>

      <ConfirmModal
        isOpen={Boolean(expenseToDelete)}
        onClose={() => setExpenseToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Expense"
        message={`Are you sure you want to delete "${expenseToDelete?.description}"? All group balances will be recalculated.`}
        confirmLabel="Delete Expense"
      />
    </div>
  );
}
