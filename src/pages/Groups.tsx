import React, { useState, useEffect, useCallback } from 'react';
import * as Icons from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';
import api from '@/lib/axios';
import { formatCurrency } from '../utils/formatCurrency';

export default function Groups() {
  const [groups, setGroups] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: '', description: '' });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [groupsRes, activitiesRes] = await Promise.all([
        api.get('/groups'),
        api.get('/activities'),
      ]);
      setGroups(Array.isArray(groupsRes.data) ? groupsRes.data : []);
      setActivities(Array.isArray(activitiesRes.data) ? activitiesRes.data : []);
    } catch (error: unknown) {
      console.error(error);
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to load groups');
      setGroups([]);
      setActivities([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroup.name.trim()) {
      toast.error('Group name is required');
      return;
    }

    setCreating(true);
    try {
      await api.post('/groups', {
        name: newGroup.name.trim(),
        description: newGroup.description.trim(),
      });
      toast.success('Group created successfully');
      setNewGroup({ name: '', description: '' });
      setShowCreateModal(false);
      await loadData();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to create group');
    } finally {
      setCreating(false);
    }
  };

  const getIcon = (name: string) =>
    (Icons as Record<string, React.ComponentType<{ className?: string }>>)[name] || Icons.Circle;

  const totalOwed = groups.reduce(
    (sum, g) => sum + (Number(g.balance) > 0 ? Number(g.balance) : 0),
    0
  );
  const pendingSettlements = groups.reduce(
    (sum, g) => sum + (Number(g.pending_count) || 0),
    0
  );
  const mostActive = groups.length > 0 ? groups[0].name : 'N/A';

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4"
      >
        <div>
          <h1 className="text-4xl font-bold text-on-surface">Your Communities</h1>
          <p className="text-secondary mt-1">
            Managing expenses across {groups.length} active circle{groups.length !== 1 ? 's' : ''}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-primary text-white px-8 py-3 rounded-full font-bold shadow-lg hover:shadow-xl transition-all active:scale-95"
        >
          <Icons.PlusCircle className="w-5 h-5" />
          Create New Group
        </button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="glass-card rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6 border-l-4 border-primary shadow-sm"
      >
        <motion.div className="w-12 h-12 bg-primary-container rounded-full flex items-center justify-center shrink-0">
          <Icons.Sparkles className="w-6 h-6 text-white" />
        </motion.div>
        <div className="flex-1 text-center md:text-left">
          <h4 className="text-sm font-bold text-primary uppercase tracking-widest">AI Optimization Insight</h4>
          <p className="text-on-surface-variant text-sm mt-1">
            {pendingSettlements > 0
              ? `You have ${pendingSettlements} pending settlement${pendingSettlements !== 1 ? 's' : ''} across your groups. Review balances to settle up.`
              : 'All your groups are up to date. Add expenses to start tracking splits.'}
          </p>
        </div>
      </motion.div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Icons.Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map((group, i) => {
            const Icon = getIcon(group.icon_name || 'Users');
            return (
              <motion.div
                key={group.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className={cn(
                  'bg-surface-container-lowest rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_30px_rgba(0,0,0,0.08)] transition-all cursor-pointer border-t-4',
                  group.is_primary ? 'border-primary' : 'border-transparent'
                )}
              >
                <div className="flex justify-between items-start mb-6">
                  <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', group.accent_color)}>
                    <Icon className="w-6 h-6" />
                  </div>
                  {group.status === 'settled' && (
                    <span className="bg-tertiary/10 text-tertiary-container px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest">
                      Settled
                    </span>
                  )}
                  {group.status === 'pending' && group.pending_count > 0 && (
                    <span className="bg-error-container text-error px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest">
                      {group.pending_count} Pending
                    </span>
                  )}
                  {group.status === 'ongoing' && (
                    <span className="bg-secondary-container text-primary px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest">
                      Ongoing
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-bold text-on-surface mb-1">{group.name}</h3>
                <p className="text-xs text-secondary mb-2">{group.description || 'No description'}</p>
                <p className="text-[10px] text-secondary mb-6">
                  {group.member_count} member{group.member_count !== 1 ? 's' : ''}
                </p>

                <div>
                  <p className="text-[10px] text-secondary font-bold uppercase tracking-widest mb-1">Your Balance</p>
                  <p
                    className={cn(
                      'text-2xl font-bold',
                      Number(group.balance) > 0
                        ? 'text-tertiary-container'
                        : Number(group.balance) < 0
                          ? 'text-error'
                          : group.is_primary
                            ? 'text-primary'
                            : 'text-on-surface'
                    )}
                  >
                    {formatCurrency(Number(group.balance) || 0)}
                  </p>
                </div>
              </motion.div>
            );
          })}

          <div
            role="button"
            tabIndex={0}
            onClick={() => setShowCreateModal(true)}
            onKeyDown={(e) => e.key === 'Enter' && setShowCreateModal(true)}
            className="border-2 border-dashed border-outline-variant rounded-3xl p-6 flex flex-col items-center justify-center text-center hover:bg-surface-container hover:border-primary transition-all cursor-pointer min-h-[240px]"
          >
            <div className="w-14 h-14 bg-surface-container-high rounded-full flex items-center justify-center mb-4">
              <Icons.PlusCircle className="w-7 h-7 text-secondary" />
            </div>
            <p className="font-bold text-on-surface">Start a New Circle</p>
            <p className="text-xs text-secondary max-w-[160px] mt-1">
              Invite friends and start splitting effortlessly.
            </p>
          </div>
        </div>
      )}

      <section className="bg-surface-container-lowest rounded-3xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
        <h2 className="text-xl font-bold text-on-surface mb-8">Recent Group Activity</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <motion.div className="space-y-6">
            {!loading && activities.length === 0 && (
              <p className="text-secondary text-sm">No recent activity found.</p>
            )}
            {activities.map((activity, i) => {
              const ActIcon = getIcon(activity.icon_name || 'Receipt');
              return (
                <div key={activity.id ?? i} className="flex gap-4 cursor-pointer">
                  <div
                    className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center shrink-0',
                      ['restaurant', 'food', 'dining'].includes(String(activity.category).toLowerCase())
                        ? 'bg-secondary-container text-primary'
                        : 'bg-surface-container-high text-secondary'
                    )}
                  >
                    <ActIcon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <p className="text-sm font-bold text-on-surface">{activity.title}</p>
                      <span className="text-[10px] text-secondary font-semibold uppercase tracking-widest">
                        {activity.time_label}
                      </span>
                    </div>
                    <p className="text-xs text-secondary mt-0.5">
                      {activity.group_name || 'Personal'} • {formatCurrency(Number(activity.amount) || 0)}
                    </p>
                  </div>
                </div>
              );
            })}
          </motion.div>

          <div className="flex flex-col gap-4">
            <div className="bg-primary p-6 rounded-2xl text-white shadow-lg">
              <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest mb-1">Total Owed to You</p>
              <h2 className="text-4xl font-bold">{formatCurrency(totalOwed)}</h2>
              <div className="mt-6 pt-6 border-t border-white/20">
                <p className="text-xs flex justify-between">
                  Most active: <span className="font-bold">{mostActive}</span>
                </p>
              </div>
            </div>
            <div className="bg-secondary-container p-6 rounded-2xl text-primary">
              <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest mb-1">Pending Settlements</p>
              <h2 className="text-3xl font-bold">{pendingSettlements}</h2>
              <p className="text-xs mt-2 font-medium opacity-80">Across all groups</p>
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={() => !creating && setShowCreateModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-surface-container-lowest rounded-3xl p-8 w-full max-w-md shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-2xl font-bold text-on-surface mb-6">Create New Group</h2>
              <form onSubmit={handleCreateGroup} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-secondary uppercase tracking-widest">Group Name</label>
                  <input
                    type="text"
                    value={newGroup.name}
                    onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
                    placeholder="e.g. Roommates, Trip Squad"
                    className="mt-1 w-full px-4 py-3 rounded-xl border border-outline-variant bg-surface-container-low focus:border-primary focus:outline-none transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-secondary uppercase tracking-widest">Description</label>
                  <textarea
                    value={newGroup.description}
                    onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
                    placeholder="What's this group for?"
                    rows={3}
                    className="mt-1 w-full px-4 py-3 rounded-xl border border-outline-variant bg-surface-container-low focus:border-primary focus:outline-none transition-colors resize-none"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    disabled={creating}
                    className="flex-1 py-3 rounded-full font-bold border border-outline-variant text-secondary hover:bg-surface-container transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="flex-1 py-3 rounded-full font-bold bg-primary text-white shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {creating ? <Icons.Loader2 className="w-5 h-5 animate-spin" /> : 'Create Group'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
