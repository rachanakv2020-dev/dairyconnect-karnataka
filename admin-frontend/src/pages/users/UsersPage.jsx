import React, { useState } from 'react';
import { Eye, Power, RefreshCw, Trash2, UserCheck, Users } from 'lucide-react';
import { usersService } from '../../services/crudService';
import { useResource } from '../../hooks/useResource';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { DataTable } from '../../components/tables/DataTable';
import { formatDate } from '../../utils/formatters';

function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function UsersPage() {
  const { items, loading, error, refresh, updateItem, removeItem } = useResource(usersService, 'User');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const registeredCount = items.filter((u) => u.isRegistered || u.source === 'User Portal').length;
  const activeCount = items.filter((u) => u.status === 'Active').length;

  const filtered = items.filter((u) => {
    const matchStatus = statusFilter === 'All' || u.status === statusFilter;
    const isPortal = u.isRegistered || u.source === 'User Portal';
    const matchSource =
      sourceFilter === 'All' ||
      (sourceFilter === 'User Portal' && isPortal) ||
      (sourceFilter === 'Sample Data' && !isPortal);
    return matchStatus && matchSource;
  });

  const toggleStatus = async (u) => {
    const next = u.status === 'Active' ? 'Inactive' : 'Active';
    await updateItem(u.id, { status: next }, `User account ${next.toLowerCase()}.`);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await removeItem(deleteTarget.id);
      if (selected?.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'User',
      render: (r) => (
        <div>
          <div className="font-semibold text-[#155B35]">{r.name}</div>
          <div className="text-[11px] text-[#5c6b60]">{r.email}</div>
        </div>
      ),
    },
    {
      key: 'source',
      label: 'Source',
      render: (r) =>
        r.isRegistered || r.source === 'User Portal' ? (
          <Badge tone="green">Registered</Badge>
        ) : (
          <Badge tone="neutral">Sample</Badge>
        ),
    },
    { key: 'phone', label: 'Phone', render: (r) => r.phone || '—' },
    {
      key: 'district',
      label: 'Location',
      render: (r) => (
        <div>
          <div>{r.district || '—'}</div>
          {r.village && <div className="text-[11px] text-[#5c6b60]">{r.village}</div>}
        </div>
      ),
    },
    {
      key: 'herdSize',
      label: 'Herd',
      render: (r) => (r.herdSize !== null && r.herdSize !== undefined && r.herdSize !== '' ? `${r.herdSize} cows` : '—'),
    },
    { key: 'registeredAt', label: 'Registered', render: (r) => formatDate(r.registeredAt) },
    { key: 'status', label: 'Status', render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
    {
      key: 'actions',
      label: 'Actions',
      headerClass: 'text-right',
      className: 'text-right',
      render: (r) => (
        <div className="flex justify-end gap-1">
          <Button size="sm" variant="ghost" onClick={() => setSelected(r)} title="View full details">
            <Eye className="h-3.5 w-3.5 text-[#155B35]" />
          </Button>
          <Button size="sm" variant={r.status === 'Active' ? 'secondary' : 'primary'} onClick={() => toggleStatus(r)}>
            <Power className="h-3.5 w-3.5" />
            {r.status === 'Active' ? 'Deactivate' : 'Activate'}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(r)} title="Delete user">
            <Trash2 className="h-3.5 w-3.5 text-rose-600" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="User Management"
        subtitle="View all registered HasuMitra users with their full profile details, filter by source or status, and activate or deactivate accounts."
        breadcrumb={['Administration', 'Users']}
        extra={
          <Button variant="secondary" onClick={refresh} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        }
      />

      {/* Quick Summary Pills */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border border-[#e6dec8] bg-white px-4 py-3 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF8E8] text-[#155B35]">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-[#5c6b60]">Total Users</div>
            <div className="text-xl font-bold text-[#155B35]">{items.length}</div>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-[#e6dec8] bg-white px-4 py-3 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF5E2] text-[#155B35]">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-[#5c6b60]">Registered via Portal</div>
            <div className="text-xl font-bold text-[#155B35]">{registeredCount}</div>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-[#e6dec8] bg-white px-4 py-3 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF5E2] text-[#68A832]">
            <Power className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-[#5c6b60]">Active Accounts</div>
            <div className="text-xl font-bold text-[#155B35]">{activeCount}</div>
          </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        error={error}
        onRetry={refresh}
        searchPlaceholder="Search name, email, phone, district, or village…"
        searchKeys={['name', 'email', 'phone', 'district', 'village', 'farmingGoal']}
        filtersSlot={
          <div className="flex flex-wrap gap-2">
            <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} className="hm-input w-auto py-1.5 text-xs">
              <option value="All">All Sources</option>
              <option value="User Portal">Registered via Portal</option>
              <option value="Sample Data">Sample Data</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="hm-input w-auto py-1.5 text-xs">
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        }
      />

      <Modal open={!!selected} title="Registered User Details" onClose={() => setSelected(null)} maxWidth="max-w-lg">
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e6dec8] bg-[#FFF8E8] px-4 py-3">
              <div>
                <div className="text-sm font-bold text-[#155B35]">{selected.name}</div>
                <div className="text-[11px] text-[#5c6b60]">{selected.email}</div>
              </div>
              <div className="flex items-center gap-1.5">
                {selected.isRegistered || selected.source === 'User Portal' ? (
                  <Badge tone="green">Registered</Badge>
                ) : (
                  <Badge tone="neutral">Sample</Badge>
                )}
                <Badge tone={statusTone(selected.status)}>{selected.status}</Badge>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#e6dec8] p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-[#5c6b60]">Phone Number</div>
                <div className="mt-0.5 font-medium text-[#26332A]">{selected.phone || 'Not provided'}</div>
              </div>
              <div className="rounded-xl border border-[#e6dec8] p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-[#5c6b60]">Preferred Language</div>
                <div className="mt-0.5 font-medium text-[#26332A]">
                  {selected.preferredLanguage === 'kn' ? 'Kannada (ಕನ್ನಡ)' : 'English'}
                </div>
              </div>
              <div className="rounded-xl border border-[#e6dec8] p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-[#5c6b60]">District</div>
                <div className="mt-0.5 font-medium text-[#26332A]">{selected.district || '—'}</div>
              </div>
              <div className="rounded-xl border border-[#e6dec8] p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-[#5c6b60]">Taluk / Village</div>
                <div className="mt-0.5 font-medium text-[#26332A]">{selected.village || 'Not provided'}</div>
              </div>
              <div className="rounded-xl border border-[#e6dec8] p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-[#5c6b60]">Herd Size</div>
                <div className="mt-0.5 font-medium text-[#26332A]">
                  {selected.herdSize !== null && selected.herdSize !== undefined && selected.herdSize !== ''
                    ? `${selected.herdSize} cows`
                    : 'Not specified'}
                </div>
              </div>
              <div className="rounded-xl border border-[#e6dec8] p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-[#5c6b60]">Farming Goal</div>
                <div className="mt-0.5 font-medium text-[#26332A]">{selected.farmingGoal || 'Not specified'}</div>
              </div>
              <div className="rounded-xl border border-[#e6dec8] p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-[#5c6b60]">Registered Date</div>
                <div className="mt-0.5 font-medium text-[#26332A]">
                  {selected.registeredTime ? formatDateTime(selected.registeredTime) : formatDate(selected.registeredAt)}
                </div>
              </div>
              <div className="rounded-xl border border-[#e6dec8] p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-[#5c6b60]">Last Sign In</div>
                <div className="mt-0.5 font-medium text-[#26332A]">{formatDateTime(selected.lastLoginAt)}</div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button variant="secondary" onClick={() => setSelected(null)}>
                Close
              </Button>
              <Button
                variant={selected.status === 'Active' ? 'secondary' : 'primary'}
                onClick={async () => {
                  const next = selected.status === 'Active' ? 'Inactive' : 'Active';
                  await updateItem(selected.id, { status: next }, `User account ${next.toLowerCase()}.`);
                  setSelected((prev) => (prev ? { ...prev, status: next } : null));
                }}
              >
                <Power className="h-3.5 w-3.5" />
                {selected.status === 'Active' ? 'Deactivate Account' : 'Activate Account'}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete User Account"
        message={
          deleteTarget
            ? `Are you sure you want to remove ${deleteTarget.name} (${deleteTarget.email})? They will no longer be able to sign in with this account.`
            : ''
        }
        confirmLabel="Delete User"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
