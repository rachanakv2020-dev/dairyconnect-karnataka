import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ExternalLink, Pencil, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import { schemesService } from '../../services/crudService';
import { useResource } from '../../hooks/useResource';
import { DisclaimerBanner, PageHeader } from '../../components/common/PageHeader';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { FormField } from '../../components/forms/FormField';
import { DataTable } from '../../components/tables/DataTable';
import { formatDate, todayISO } from '../../utils/formatters';

export function SchemesPage() {
  const { items, loading, error, refresh, createItem, updateItem, removeItem } = useResource(schemesService, 'Scheme');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const filtered = items.filter((s) => statusFilter === 'All' || s.status === statusFilter);

  const openAdd = () => {
    setEditing(null);
    reset({
      name: '', category: 'Subsidy', department: '', descriptionEn: '', descriptionKn: '',
      eligibility: '', benefitsSupportType: '', requiredDocuments: '', applicationProcedure: '',
      officialUrl: '', lastVerified: todayISO(), status: 'Active',
    });
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    reset(row);
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    if (editing) await updateItem(editing.id, values);
    else await createItem(values);
    setModalOpen(false);
  };

  const toggleActive = async (row) => {
    const next = row.status === 'Active' ? 'Inactive' : 'Active';
    await updateItem(row.id, { status: next, lastVerified: todayISO() }, `Scheme marked ${next}.`);
  };

  const columns = [
    {
      key: 'name',
      label: 'Scheme & Department',
      render: (r) => (
        <div className="max-w-xs">
          <div className="font-semibold text-[#155B35]">{r.name}</div>
          <div className="text-[11px] text-[#5c6b60]">{r.department}</div>
        </div>
      ),
    },
    { key: 'category', label: 'Category', render: (r) => <Badge tone="forest">{r.category}</Badge> },
    { key: 'lastVerified', label: 'Last Verified', render: (r) => formatDate(r.lastVerified) },
    {
      key: 'officialUrl',
      label: 'Portal',
      render: (r) =>
        r.officialUrl ? (
          <a href={r.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#155B35] hover:underline">
            Official <ExternalLink className="h-3 w-3" />
          </a>
        ) : '—',
    },
    { key: 'status', label: 'Status', render: (r) => <button onClick={() => toggleActive(r)}><Badge tone={statusTone(r.status)}>{r.status}</Badge></button> },
    {
      key: 'actions',
      label: 'Actions',
      headerClass: 'text-right',
      className: 'text-right',
      render: (r) => (
        <div className="flex justify-end gap-1">
          <Button size="sm" variant="ghost" onClick={() => openEdit(r)}><Pencil className="h-3.5 w-3.5 text-[#155B35]" /></Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleting(r)}><Trash2 className="h-3.5 w-3.5 text-rose-600" /></Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Government Schemes Management"
        subtitle="Publish only officially verified central, Karnataka state, and cooperative schemes with direct official URLs."
        breadcrumb={['Content', 'Government Schemes']}
        actionLabel="Add Scheme"
        actionIcon={<Plus className="h-4 w-4 text-[#F2C45B]" />}
        onAction={openAdd}
      />

      <DisclaimerBanner icon={<ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#b88616]" />} title="Strict Accuracy Policy:">
        Never invent subsidy percentages, payout caps, or deadlines. Verify all figures directly from official portals before marking a scheme <strong>Active</strong>.
      </DisclaimerBanner>

      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        error={error}
        onRetry={refresh}
        searchPlaceholder="Search scheme or department…"
        searchKeys={['name', 'department', 'category']}
        filtersSlot={
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="hm-input w-auto py-1.5 text-xs">
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        }
      />

      <Modal open={modalOpen} title={editing ? 'Edit Government Scheme' : 'Add Government Scheme'} onClose={() => setModalOpen(false)} maxWidth="max-w-3xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Scheme Name" required error={errors.name?.message}>
              <input className="hm-input" {...register('name', { required: 'Scheme name is required.' })} />
            </FormField>
            <FormField label="Department" required error={errors.department?.message}>
              <input className="hm-input" {...register('department', { required: 'Department is required.' })} />
            </FormField>
            <FormField label="Category">
              <select className="hm-input" {...register('category')}>
                <option>Subsidy</option>
                <option>Loan</option>
                <option>Interest Support</option>
                <option>Insurance</option>
                <option>Service</option>
              </select>
            </FormField>
            <FormField label="Status">
              <select className="hm-input" {...register('status')}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </FormField>
            <FormField label="Description (English)" required error={errors.descriptionEn?.message}>
              <textarea rows={2} className="hm-input" {...register('descriptionEn', { required: 'Required' })} />
            </FormField>
            <FormField label="Description (Kannada)" required error={errors.descriptionKn?.message}>
              <textarea rows={2} className="hm-input" {...register('descriptionKn', { required: 'Required' })} />
            </FormField>
            <FormField label="Eligibility"><textarea rows={2} className="hm-input" {...register('eligibility')} /></FormField>
            <FormField label="Benefits & Support Type"><textarea rows={2} className="hm-input" {...register('benefitsSupportType')} /></FormField>
            <FormField label="Required Documents"><textarea rows={2} className="hm-input" {...register('requiredDocuments')} /></FormField>
            <FormField label="Application Procedure"><textarea rows={2} className="hm-input" {...register('applicationProcedure')} /></FormField>
            <FormField label="Official Application URL" required error={errors.officialUrl?.message}>
              <input type="url" className="hm-input" placeholder="https://…" {...register('officialUrl', { required: 'Official URL is required.' })} />
            </FormField>
            <FormField label="Last Verified Date">
              <input type="date" className="hm-input" {...register('lastVerified')} />
            </FormField>
          </div>
          <div className="flex justify-end gap-2 border-t border-[#e7e0cf] pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>Save Scheme</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete Scheme"
        message={`Remove "${deleting?.name}"?`}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => { await removeItem(deleting.id); setDeleting(null); }}
      />
    </div>
  );
}
