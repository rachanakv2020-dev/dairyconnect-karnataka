import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Check, Eye, Pencil, PlayCircle, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import { storiesService } from '../../services/crudService';
import { useResource } from '../../hooks/useResource';
import { DisclaimerBanner, PageHeader } from '../../components/common/PageHeader';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { FormField } from '../../components/forms/FormField';
import { DataTable } from '../../components/tables/DataTable';
import { formatDate, todayISO } from '../../utils/formatters';

export function FarmerStoriesPage() {
  const { items, loading, error, refresh, createItem, updateItem, removeItem } = useResource(storiesService, 'Farmer story');
  const [statusFilter, setStatusFilter] = useState('All');
  const [preview, setPreview] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const filtered = items.filter((s) => statusFilter === 'All' || s.status === statusFilter);

  const openAdd = () => {
    setEditing(null);
    reset({
      title: '', description: '', farmerName: '', district: 'Mandya', taluk: '', village: '',
      videoUrl: '', consentObtained: false, status: 'Pending',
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
    else await createItem({ ...values, views: 0, submittedAt: todayISO() });
    setModalOpen(false);
  };

  const approve = async (row) => {
    if (!row.consentObtained) return;
    await updateItem(row.id, { status: 'Published' }, 'Story approved & published.');
  };

  const reject = async (row) => {
    await updateItem(row.id, { status: 'Rejected' }, 'Story submission rejected.');
  };

  const columns = [
    {
      key: 'title',
      label: 'Story / Video',
      render: (r) => (
        <div className="max-w-xs">
          <div className="font-semibold text-[#155B35]">{r.title}</div>
          <div className="text-[11px] text-[#5c6b60]">{r.farmerName} • {r.district}, {r.taluk}</div>
        </div>
      ),
    },
    {
      key: 'consentObtained',
      label: 'Consent',
      render: (r) => r.consentObtained
        ? <Badge tone="fresh"><ShieldCheck className="h-3 w-3" /> Confirmed</Badge>
        : <Badge tone="danger">Required</Badge>,
    },
    { key: 'submittedAt', label: 'Submitted', render: (r) => formatDate(r.submittedAt) },
    { key: 'status', label: 'Status', render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
    {
      key: 'actions',
      label: 'Actions',
      headerClass: 'text-right',
      className: 'text-right',
      render: (r) => (
        <div className="flex justify-end gap-1">
          <Button size="sm" variant="ghost" onClick={() => setPreview(r)} title="Preview"><Eye className="h-3.5 w-3.5 text-[#155B35]" /></Button>
          {r.status !== 'Published' && (
            <Button size="sm" variant="ghost" onClick={() => approve(r)} disabled={!r.consentObtained} title="Approve & Publish">
              <Check className="h-3.5 w-3.5 text-[#68A832]" />
            </Button>
          )}
          {r.status === 'Pending' && (
            <Button size="sm" variant="ghost" onClick={() => reject(r)} title="Reject"><X className="h-3.5 w-3.5 text-rose-600" /></Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => openEdit(r)} title="Edit"><Pencil className="h-3.5 w-3.5 text-[#155B35]" /></Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleting(r)} title="Delete"><Trash2 className="h-3.5 w-3.5 text-rose-600" /></Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Farmer Stories & Videos"
        subtitle="Preview farmer video submissions, confirm explicit consent, approve/publish, or remove stories."
        breadcrumb={['Moderation', 'Farmer Stories']}
        actionLabel="Add Story"
        actionIcon={<Plus className="h-4 w-4 text-[#F2C45B]" />}
        onAction={openAdd}
      />

      <DisclaimerBanner icon={<ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#b88616]" />} title="Consent Policy:">
        Approve button is locked until <strong>explicit farmer consent</strong> is confirmed before publishing faces, names, or locations.
      </DisclaimerBanner>

      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        error={error}
        onRetry={refresh}
        searchPlaceholder="Search title, farmer or district…"
        searchKeys={['title', 'farmerName', 'district', 'taluk']}
        filtersSlot={
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="hm-input w-auto py-1.5 text-xs">
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Published">Published</option>
            <option value="Rejected">Rejected</option>
          </select>
        }
      />

      {/* Preview Modal */}
      <Modal open={!!preview} title="Preview Submission" onClose={() => setPreview(null)} maxWidth="max-w-xl">
        {preview && (
          <div className="space-y-4 text-xs">
            <div className="flex h-44 flex-col items-center justify-center rounded-2xl bg-[#155B35] text-white">
              <PlayCircle className="h-12 w-12 text-[#F2C45B]" />
              <p className="mt-2 text-[11px] text-white/80">
                {preview.videoUrl ? preview.videoUrl : 'No stream URL attached yet (dev preview)'}
              </p>
            </div>
            <div>
              <h4 className="text-base font-bold text-[#155B35]">{preview.title}</h4>
              <p className="mt-1 text-[#5c6b60]">{preview.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#FFF8E8] p-3">
              <div><strong>Farmer:</strong> {preview.farmerName}</div>
              <div><strong>District:</strong> {preview.district}</div>
              <div><strong>Taluk:</strong> {preview.taluk || '—'}</div>
              <div><strong>Village:</strong> {preview.village || '—'}</div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} title={editing ? 'Edit Farmer Story' : 'Add Farmer Story'} onClose={() => setModalOpen(false)} maxWidth="max-w-2xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Video Title" required error={errors.title?.message}>
            <input className="hm-input" {...register('title', { required: 'Title is required.' })} />
          </FormField>
          <FormField label="Description">
            <textarea rows={2} className="hm-input" {...register('description')} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Farmer Name / Alias" required error={errors.farmerName?.message}>
              <input className="hm-input" {...register('farmerName', { required: 'Farmer name is required.' })} />
            </FormField>
            <FormField label="Video URL"><input type="url" className="hm-input" placeholder="https://…" {...register('videoUrl')} /></FormField>
            <FormField label="District"><input className="hm-input" {...register('district')} /></FormField>
            <FormField label="Taluk"><input className="hm-input" {...register('taluk')} /></FormField>
            <FormField label="Village"><input className="hm-input" {...register('village')} /></FormField>
            <FormField label="Status">
              <select className="hm-input" {...register('status')}>
                <option value="Pending">Pending</option>
                <option value="Published">Published</option>
                <option value="Rejected">Rejected</option>
              </select>
            </FormField>
          </div>
          <label className="flex items-center gap-2 rounded-xl border border-[#e7e0cf] bg-[#FFF8E8] px-3 py-2.5 text-xs font-semibold text-[#155B35]">
            <input type="checkbox" className="h-4 w-4 accent-[#155B35]" {...register('consentObtained')} />
            <span>Explicit consent obtained from the farmer to publish</span>
          </label>
          <div className="flex justify-end gap-2 border-t border-[#e7e0cf] pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>Save Story</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Remove Farmer Video"
        message={`Remove "${deleting?.title}"?`}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => { await removeItem(deleting.id); setDeleting(null); }}
      />
    </div>
  );
}
