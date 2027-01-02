import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Shield, Trash2 } from 'lucide-react';
import { adminsService } from '../../services/crudService';
import { useResource } from '../../hooks/useResource';
import { DisclaimerBanner, PageHeader } from '../../components/common/PageHeader';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { FormField } from '../../components/forms/FormField';
import { DataTable } from '../../components/tables/DataTable';
import { ROLE_BADGE_MAP, ROLES } from '../../utils/permissions';
import { formatDate, todayISO } from '../../utils/formatters';

export function AdminsPage() {
  const { items, loading, error, refresh, createItem, updateItem, removeItem } = useResource(adminsService, 'Admin account');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const openAdd = () => {
    reset({ name: '', email: '', role: ROLES.CONTENT_MANAGER, status: 'Active' });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    await createItem({ ...values, lastLogin: todayISO() });
    setModalOpen(false);
  };

  const columns = [
    {
      key: 'name',
      label: 'Administrator',
      render: (r) => (
        <div>
          <div className="font-semibold text-[#155B35]">{r.name}</div>
          <div className="text-[11px] text-[#5c6b60]">{r.email}</div>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (r) => (
        <select
          value={r.role}
          onChange={(e) => updateItem(r.id, { role: e.target.value }, `Updated role to ${e.target.value}.`)}
          className="hm-input w-auto py-1 text-xs font-semibold"
        >
          {Object.values(ROLES).map((role) => <option key={role} value={role}>{role}</option>)}
        </select>
      ),
    },
    { key: 'lastLogin', label: 'Last Login', render: (r) => formatDate(r.lastLogin) },
    { key: 'status', label: 'Status', render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
    {
      key: 'actions',
      label: 'Actions',
      headerClass: 'text-right',
      className: 'text-right',
      render: (r) => (
        <Button size="sm" variant="ghost" disabled={r.role === ROLES.SUPER_ADMIN} onClick={() => setDeleting(r)}>
          <Trash2 className="h-3.5 w-3.5 text-rose-600" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Admin Management & RBAC"
        subtitle="Manage Super Admin, Content Manager, and Moderator roles. Enforce all permissions server-side on the Express API."
        breadcrumb={['Administration', 'Admins']}
        actionLabel="Invite Admin"
        actionIcon={<Plus className="h-4 w-4 text-[#F2C45B]" />}
        onAction={openAdd}
      />

      <DisclaimerBanner icon={<Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#b88616]" />} title="Server-Side RBAC Required:">
        Super Admin has full access, Content Manager manages farming content &amp; schemes, and Moderator reviews farmer submissions &amp; community Q&amp;A.
      </DisclaimerBanner>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { role: 'Super Admin', desc: 'Full access to content, users, admins, settings, and reports.' },
          { role: 'Content Manager', desc: 'Guides, breeds, feeding, healthcare, sheds, calculator, schemes.' },
          { role: 'Moderator', desc: 'Farmer stories, surveys, and community Q&A moderation.' },
        ].map((item) => (
          <div key={item.role} className="hm-card p-4 space-y-1.5">
            <Badge tone={ROLE_BADGE_MAP[item.role]}>{item.role}</Badge>
            <p className="text-xs text-[#5c6b60]">{item.desc}</p>
          </div>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={items}
        loading={loading}
        error={error}
        onRetry={refresh}
        searchPlaceholder="Search admin name or email…"
        searchKeys={['name', 'email', 'role']}
      />

      <Modal open={modalOpen} title="Invite Administrator" onClose={() => setModalOpen(false)} maxWidth="max-w-md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Full Name" required error={errors.name?.message}>
            <input className="hm-input" {...register('name', { required: 'Name is required.' })} />
          </FormField>
          <FormField label="Email Address" required error={errors.email?.message}>
            <input type="email" className="hm-input" {...register('email', { required: 'Email is required.' })} />
          </FormField>
          <FormField label="Assigned Role">
            <select className="hm-input" {...register('role')}>
              {Object.values(ROLES).map((role) => <option key={role}>{role}</option>)}
            </select>
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>Send Invite</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Remove Admin Account"
        message={`Revoke admin access for "${deleting?.name}"?`}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => { await removeItem(deleting.id); setDeleting(null); }}
      />
    </div>
  );
}
