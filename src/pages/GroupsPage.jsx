import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Plus, Users, Compass, Search } from 'lucide-react';
import {
  selectMyGroups,
  selectDiscoverableGroups,
  selectGroupSummariesMap,
} from '../app/selectors';
import { joinGroup } from '../features/groups/groupsSlice';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';
import GroupCard from '../components/groups/GroupCard';
import GroupFormModal from '../components/groups/GroupFormModal';

export default function GroupsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { usersById, currentUserId, currency } = useAuth();
  const myGroups = useSelector(selectMyGroups);
  const discoverableGroups = useSelector(selectDiscoverableGroups);
  const summariesMap = useSelector(selectGroupSummariesMap);
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const q = search.trim().toLowerCase();
  const filteredMyGroups = myGroups.filter(
    (g) =>
      g.name.toLowerCase().includes(q) ||
      (g.description || '').toLowerCase().includes(q) ||
      (g.category || '').toLowerCase().includes(q)
  );

  const filteredDiscoverable = discoverableGroups.filter(
    (g) =>
      g.name.toLowerCase().includes(q) ||
      (g.description || '').toLowerCase().includes(q)
  );

  const handleJoinGroup = (groupId) => {
    const group = discoverableGroups.find((g) => g.id === groupId);
    dispatch(joinGroup({ groupId, userId: currentUserId }));
    toast.success(`You joined "${group?.name || 'the group'}"!`);
    navigate(`/groups/${groupId}`);
  };

  return (
    <div className="space-y-8">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Groups</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Create new expense groups, manage members, or join existing mock groups.
          </p>
        </div>
        <Button variant="success" onClick={() => setCreateOpen(true)}>
          <Plus className="w-4 h-4" />
          Create Group
        </Button>
      </div>

      {/* Search bar */}
      <div className="max-w-md">
        <Input
          icon={Search}
          placeholder="Search groups by name, description, or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* My Groups */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-slate-700" />
          <h3 className="text-lg font-bold text-slate-900">
            My Groups <span className="text-sm font-medium text-slate-400">({filteredMyGroups.length})</span>
          </h3>
        </div>

        {filteredMyGroups.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200">
            <EmptyState
              icon={Users}
              title={search ? 'No matching groups found' : 'You are not in any groups yet'}
              description={
                search
                  ? 'Try adjusting your search term.'
                  : 'Create a group to start splitting expenses or join one of the mock groups below.'
              }
              action={
                !search && (
                  <Button variant="success" size="sm" onClick={() => setCreateOpen(true)}>
                    <Plus className="w-4 h-4" />
                    Create Your First Group
                  </Button>
                )
              }
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredMyGroups.map((group) => {
              const summary = summariesMap[group.id];
              return (
                <GroupCard
                  key={group.id}
                  group={group}
                  usersById={usersById}
                  currency={currency}
                  myBalance={summary?.netBalances?.[currentUserId] ?? 0}
                  totalSpent={summary?.totalSpent ?? 0}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* Discoverable Mock Groups */}
      {filteredDiscoverable.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Compass className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Join Existing Mock Groups{' '}
                <span className="text-sm font-medium text-slate-400">
                  ({filteredDiscoverable.length})
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Explore sample groups created by other demo users and join with one click.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredDiscoverable.map((group) => {
              const summary = summariesMap[group.id];
              return (
                <GroupCard
                  key={group.id}
                  group={group}
                  usersById={usersById}
                  currency={currency}
                  totalSpent={summary?.totalSpent ?? 0}
                  isDiscoverable
                  onJoin={handleJoinGroup}
                />
              );
            })}
          </div>
        </section>
      )}

      <GroupFormModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSaved={(newGroupId) => navigate(`/groups/${newGroupId}`)}
      />
    </div>
  );
}
