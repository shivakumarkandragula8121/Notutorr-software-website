import React, { useEffect, useState } from 'react';
import {
  Users,
  Search,
  Download,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Eye,
  Loader2,
  CheckCircle2,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import type {
  PlanTier,
  UserSummaryRow,
  UsersDashboardSummary,
} from '../../../types/userManagement';
import { userManagementService } from '../../../services/userManagementService';
import { UserProfileDetailPage } from './UserProfileDetailPage';

type TabId = 'all' | PlanTier;

const ALL_COLUMNS = [
  { id: 'uniqueUserCode', label: 'User ID' },
  { id: 'fullName', label: 'Full Name' },
  { id: 'mobileNumber', label: 'Mobile' },
  { id: 'email', label: 'Email' },
  { id: 'age', label: 'Age' },
  { id: 'targetAttemptYear', label: 'Target Year' },
  { id: 'profession', label: 'Profession' },
  { id: 'planDisplayName', label: 'Subscription' },
  { id: 'accountStatus', label: 'Status' },
  { id: 'registeredAt', label: 'Registered' },
  { id: 'lastLoginAt', label: 'Last Login' },
] as const;

export const UserManagementAdminPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('all');
  const [regRange, setRegRange] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [targetYearFilter, setTargetYearFilter] = useState('all');
  const [sortBy, setSortBy] = useState('registered_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const [summary, setSummary] = useState<UsersDashboardSummary>({
    totalRegistered: 0,
    activeSubscribers: 0,
    freePlanUsers: 0,
    newRegistrations: 0,
    tabCounts: { all: 0, Free: 0, Basic: 0, Pro: 0, Premium: 0 },
  });
  const [users, setUsers] = useState<UserSummaryRow[]>([]);
  const [total, setTotal] = useState(0);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [visibleCols, setVisibleCols] = useState<string[]>(ALL_COLUMNS.map((c) => c.id));
  const [showColPicker, setShowColPicker] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [deleteConfirmIds, setDeleteConfirmIds] = useState<string[] | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!deleteConfirmIds || deleteConfirmIds.length === 0) return;
    setDeleting(true);
    setError(null);
    try {
      if (deleteConfirmIds.length === 1) {
        await userManagementService.deleteUser(deleteConfirmIds[0]);
      } else {
        await userManagementService.bulkDeleteUsers(deleteConfirmIds);
      }
      const deletedSet = new Set(deleteConfirmIds);
      setSelectedIds((prev) => prev.filter((id) => !deletedSet.has(id)));
      setDeleteConfirmIds(null);
      setToast(
        deleteConfirmIds.length === 1
          ? 'User deleted successfully.'
          : `${deleteConfirmIds.length} selected users deleted successfully.`
      );
      setTimeout(() => setToast(null), 3500);
      await fetchUsers();
    } catch (e: any) {
      setDeleteConfirmIds(null);
      setError(e?.message || 'Failed to delete selected user(s).');
    } finally {
      setDeleting(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await userManagementService.listUsers({
        tab: activeTab,
        search,
        status: statusFilter,
        targetYear: targetYearFilter,
        sortBy,
        sortDir,
        page,
        limit: 20,
        regRange,
      });
      setSummary(res.summary);
      setUsers(res.users);
      setTotal(res.total);
    } catch (err: any) {
      setError(err?.message || 'Failed to load users database');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [activeTab, statusFilter, targetYearFilter, sortBy, sortDir, page, regRange]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const handleExport = async () => {
    try {
      await userManagementService.exportCsv(activeTab);
      setToast('Exported CSV');
      setTimeout(() => setToast(null), 2000);
    } catch {
      setError('Failed to export CSV');
    }
  };

  const toggleCol = (colId: string) => {
    setVisibleCols((prev) =>
      prev.includes(colId) ? prev.filter((c) => c !== colId) : [...prev, colId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === users.length) setSelectedIds([]);
    else setSelectedIds(users.map((u) => u.userId));
  };

  if (selectedUserId) {
    return (
      <UserProfileDetailPage
        userId={selectedUserId}
        onBack={() => setSelectedUserId(null)}
        onUserUpdated={fetchUsers}
      />
    );
  }

  const tabs: Array<{ id: TabId; label: string; count: number }> = [
    { id: 'all', label: 'All Users', count: summary.tabCounts.all },
    { id: 'Free', label: 'Free Plan', count: summary.tabCounts.Free },
    { id: 'Basic', label: 'Essential Plan', count: summary.tabCounts.Basic },
    { id: 'Pro', label: 'Pro Scholar', count: summary.tabCounts.Pro },
    { id: 'Premium', label: 'Premium Officer', count: summary.tabCounts.Premium },
  ];

  const totalPages = Math.max(1, Math.ceil(total / 20));

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#3294FF]">
            Master Users Database
          </span>
          <h1 className="text-2xl font-bold text-[#F4F7FC] mt-1">User Management</h1>
          <p className="text-xs text-[#A6B1C2] mt-0.5">
            Inspect candidate dossiers, manage subscription entitlements, and review audit logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={regRange}
            onChange={(e) => setRegRange(e.target.value as any)}
            className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs font-semibold text-[#F4F7FC]"
          >
            <option value="daily">New: Last 24h</option>
            <option value="weekly">New: Last 7 Days</option>
            <option value="monthly">New: Last 30 Days</option>
          </select>

          <button
            type="button"
            onClick={fetchUsers}
            className="px-3.5 h-9 rounded-xl bg-[#101319] border border-[#293A52] hover:bg-[#172235] text-xs font-semibold text-[#F4F7FC] flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExport}
            className="px-4 h-9 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5">
          <span className="text-xs text-[#A6B1C2]">Total Registered Users</span>
          <div className="text-2xl font-bold text-[#F4F7FC] mt-1">{summary.totalRegistered}</div>
        </div>
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5">
          <span className="text-xs text-[#A6B1C2]">Active Subscribers</span>
          <div className="text-2xl font-bold text-[#2DD4BF] mt-1">{summary.activeSubscribers}</div>
        </div>
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5">
          <span className="text-xs text-[#A6B1C2]">Free Plan Users</span>
          <div className="text-2xl font-bold text-[#F4F7FC] mt-1">{summary.freePlanUsers}</div>
        </div>
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5">
          <span className="text-xs text-[#A6B1C2]">
            New Registrations ({regRange})
          </span>
          <div className="text-2xl font-bold text-[#3294FF] mt-1">{summary.newRegistrations}</div>
        </div>
      </div>

      {/* 5 Main Database Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            type="button"
            key={t.id}
            onClick={() => {
              setActiveTab(t.id);
              setPage(1);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold border shrink-0 cursor-pointer ${
              activeTab === t.id
                ? 'bg-[#1677F8] text-white border-[#1677F8]'
                : 'bg-[#141B26] text-[#A6B1C2] border-[#293A52] hover:text-[#F4F7FC]'
            }`}
          >
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {/* Search, Filters & Column Controls */}
      <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 flex flex-wrap items-center gap-3 relative">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#778397] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, mobile, user ID..."
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
          />
        </form>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
        >
          <option value="all">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Suspended">Suspended</option>
          <option value="Under Review">Under Review</option>
        </select>

        <select
          value={targetYearFilter}
          onChange={(e) => {
            setTargetYearFilter(e.target.value);
            setPage(1);
          }}
          className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
        >
          <option value="all">All Target Years</option>
          <option value="2026">2026</option>
          <option value="2027">2027</option>
          <option value="2028">2028</option>
          <option value="2029">2029</option>
        </select>

        <select
          value={`${sortBy}:${sortDir}`}
          onChange={(e) => {
            const [sb, sd] = e.target.value.split(':');
            setSortBy(sb);
            setSortDir(sd as 'asc' | 'desc');
          }}
          className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
        >
          <option value="registered_at:desc">Newest Registered</option>
          <option value="registered_at:asc">Oldest Registered</option>
          <option value="last_login_at:desc">Recent Login</option>
          <option value="full_name:asc">Name A-Z</option>
        </select>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowColPicker((v) => !v)}
            className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] flex items-center gap-1.5 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Columns</span>
          </button>

          {showColPicker && (
            <div className="absolute right-0 top-10 w-48 bg-[#101319] border border-[#293A52] rounded-xl shadow-xl p-2 z-20 space-y-1">
              {ALL_COLUMNS.map((c) => (
                <label
                  key={c.id}
                  className="flex items-center gap-2 px-2 py-1 text-xs text-[#F4F7FC] cursor-pointer hover:bg-[#172235] rounded"
                >
                  <input
                    type="checkbox"
                    checked={visibleCols.includes(c.id)}
                    onChange={() => toggleCol(c.id)}
                  />
                  <span>{c.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {selectedIds.length > 0 && (
          <button
            type="button"
            onClick={() => setDeleteConfirmIds(selectedIds)}
            className="h-9 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Selected ({selectedIds.length})</span>
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs font-semibold text-rose-400">
          {error}
        </div>
      )}

      {/* User Data Table */}
      <div className="bg-[#141B26] border border-[#293A52] rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-xs text-[#A6B1C2] gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#3294FF]" />
            <span>Loading users...</span>
          </div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <Users className="w-8 h-8 text-[#778397] mx-auto" />
            <p className="text-sm font-bold text-[#F4F7FC]">No users found</p>
            <p className="text-xs text-[#A6B1C2]">Adjust your search or plan tab filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#101319] border-b border-[#293A52] text-[#A6B1C2] uppercase text-[10px] tracking-wider">
                  <th className="p-3 w-8">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === users.length && users.length > 0}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  {ALL_COLUMNS.filter((c) => visibleCols.includes(c.id)).map((col) => (
                    <th key={col.id} className="p-3 font-bold whitespace-nowrap">
                      {col.label}
                    </th>
                  ))}
                  <th className="p-3 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#293A52]">
                {users.map((u) => (
                  <tr
                    key={u.userId}
                    onClick={() => setSelectedUserId(u.userId)}
                    className="hover:bg-[#172235]/50 cursor-pointer transition-colors"
                  >
                    <td className="p-3" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(u.userId)}
                        onChange={() =>
                          setSelectedIds((prev) =>
                            prev.includes(u.userId)
                              ? prev.filter((x) => x !== u.userId)
                              : [...prev, u.userId]
                          )
                        }
                      />
                    </td>
                    {visibleCols.includes('uniqueUserCode') && (
                      <td className="p-3 font-mono text-[11px] text-[#3294FF] whitespace-nowrap">
                        {u.uniqueUserCode}
                      </td>
                    )}
                    {visibleCols.includes('fullName') && (
                      <td className="p-3 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-[#172235] border border-[#293A52] overflow-hidden flex items-center justify-center text-[11px] font-bold text-[#3294FF] shrink-0">
                            {u.avatarUrl ? (
                              <img
                                src={u.avatarUrl}
                                alt={u.fullName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              u.fullName.charAt(0).toUpperCase()
                            )}
                          </div>
                          <span className="font-bold text-[#F4F7FC]">{u.fullName}</span>
                        </div>
                      </td>
                    )}
                    {visibleCols.includes('mobileNumber') && (
                      <td className="p-3 text-[#A6B1C2] whitespace-nowrap">
                        {u.mobileNumber || '—'}
                      </td>
                    )}
                    {visibleCols.includes('email') && (
                      <td className="p-3 text-[#A6B1C2] whitespace-nowrap">{u.email}</td>
                    )}
                    {visibleCols.includes('age') && (
                      <td className="p-3 text-[#A6B1C2]">{u.age ?? '—'}</td>
                    )}
                    {visibleCols.includes('targetAttemptYear') && (
                      <td className="p-3 text-[#F4F7FC] font-semibold">
                        {u.targetAttemptYear}
                      </td>
                    )}
                    {visibleCols.includes('profession') && (
                      <td className="p-3 text-[#A6B1C2] whitespace-nowrap">{u.profession}</td>
                    )}
                    {visibleCols.includes('planDisplayName') && (
                      <td className="p-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-full bg-[#1677F8]/15 text-[#3294FF] font-semibold text-[11px]">
                          {u.planDisplayName}
                        </span>
                      </td>
                    )}
                    {visibleCols.includes('accountStatus') && (
                      <td className="p-3 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            u.accountStatus === 'Active'
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-rose-500/15 text-rose-400'
                          }`}
                        >
                          {u.accountStatus}
                        </span>
                      </td>
                    )}
                    {visibleCols.includes('registeredAt') && (
                      <td className="p-3 text-[#A6B1C2] whitespace-nowrap">
                        {new Date(u.registeredAt).toLocaleDateString()}
                      </td>
                    )}
                    {visibleCols.includes('lastLoginAt') && (
                      <td className="p-3 text-[#A6B1C2] whitespace-nowrap">
                        {new Date(u.lastLoginAt).toLocaleDateString()}
                      </td>
                    )}
                    <td className="p-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedUserId(u.userId);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#172235] hover:bg-[#1677F8] text-[#F4F7FC] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteConfirmIds([u.userId]);
                          }}
                          title="Delete User"
                          className="px-2 py-1 rounded-lg bg-[#172235] hover:bg-rose-600 text-rose-400 hover:text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-[#293A52] bg-[#101319] flex items-center justify-between text-xs text-[#A6B1C2]">
          <span>
            Showing {users.length} of {total} users {selectedIds.length > 0 ? `(${selectedIds.length} selected)` : ''}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="p-1.5 rounded-lg border border-[#293A52] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-1.5 rounded-lg border border-[#293A52] disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {deleteConfirmIds && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !deleting && setDeleteConfirmIds(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#141B26] border border-[#293A52] p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#F4F7FC]">
                  {deleteConfirmIds.length === 1
                    ? 'Delete User Account?'
                    : `Delete ${deleteConfirmIds.length} Selected Users?`}
                </h3>
                <p className="text-xs text-[#A6B1C2]">
                  This will permanently remove the selected user{deleteConfirmIds.length > 1 ? 's' : ''} from User Management.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteConfirmIds(null)}
                className="px-4 py-2 rounded-xl bg-[#101319] border border-[#293A52] text-xs font-semibold text-[#A6B1C2] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{deleting ? 'Deleting...' : 'Confirm Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#172235] border border-[#1677F8] text-xs font-bold text-[#F4F7FC] shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#2DD4BF]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};
