import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowLeft, Users } from 'lucide-react';
import { selectMyGroups, selectExpensesById } from '../app/selectors';
import ExpenseForm from '../components/expenses/ExpenseForm';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';

export default function AddExpensePage() {
  const { expenseId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const myGroups = useSelector(selectMyGroups);
  const expensesById = useSelector(selectExpensesById);

  const isEditing = Boolean(expenseId);
  const editingExpense = isEditing ? expensesById[expenseId] || null : null;
  const defaultGroupId = searchParams.get('groupId') || '';

  if (isEditing && !editingExpense) {
    return (
      <Card>
        <EmptyState
          title="Expense not found"
          description="The expense you are trying to edit may have been deleted."
          action={
            <Link to="/expenses">
              <Button variant="outline">Back to All Expenses</Button>
            </Link>
          }
        />
      </Card>
    );
  }

  if (!isEditing && myGroups.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Users}
          title="Create a group first"
          description="Every expense belongs to a group. Create or join a group before adding expenses."
          action={
            <Link to="/groups">
              <Button variant="success">Go to Groups</Button>
            </Link>
          }
        />
      </Card>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          {isEditing ? 'Edit Expense' : 'Add New Expense'}
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          {isEditing
            ? 'Update details or split allocations. Group balances will update immediately.'
            : 'Split equally, by exact amounts, or by percentages with automatic cent rounding.'}
        </p>
      </div>

      <ExpenseForm
        editingExpense={editingExpense}
        defaultGroupId={defaultGroupId}
        onSuccess={(savedGroupId) => navigate(`/groups/${savedGroupId}`)}
        onCancel={() => navigate(-1)}
      />
    </div>
  );
}
