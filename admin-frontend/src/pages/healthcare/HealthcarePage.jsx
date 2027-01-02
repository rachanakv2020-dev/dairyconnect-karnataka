import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { AlertOctagon, Pencil, Plus, Trash2 } from 'lucide-react';
import { healthcareService } from '../../services/crudService';
import { useResource } from '../../hooks/useResource';
import { DisclaimerBanner, PageHeader } from '../../components/common/PageHeader';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { FormField } from '../../components/forms/FormField';
import { DataTable } from '../../components/tables/DataTable';
import { formatDate, todayISO } from '../../utils/formatters';

export function HealthcarePage() {
  const { items, loading, error, refresh, createItem, updateItem, removeItem } = useResource(healthcareService, 'Healthcare article');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const openAdd = () => {
    setEditing(null);
    reset({
      topic: '', diseaseName: '', symptoms: '', preventiveMeasures: '',
      vaccinationInfo: '', dewormingInfo: '', veterinaryAdvice: '',
      contentEn: '', contentKn: '', referenceSources: '', lastVerified: todayISO(), status: 'Published',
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

  const columns = [
    {
      key: 'diseaseName',
      label: 'Disease / Topic',
      render: (r) => (
        <div>
          <div className="font-semibold text-[#155B35]">{r.diseaseName}</div>
          <div className="text-[11px] text-[#5c6b60]">{r.topic}</div>
        </div>
      ),
    },
    { key: 'lastVerified', label: 'Last Verified', render: (r) => formatDate(r.lastVerified) },
    { key: 'referenceSources', label: 'Source', render: (r) => <span className="text-[11px] text-[#5c6b60]">{r.referenceSources}</span> },
    { key: 'status', label: 'Status', render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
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
        title="Healthcare Management"
        subtitle="Maintain disease awareness, vaccination schedules, deworming guidance, and verified references."
        breadcrumb={['Content', 'Healthcare']}
        actionLabel="Add Health Article"
        actionIcon={<Plus className="h-4 w-4 text-[#F2C45B]" />}
        onAction={openAdd}
      />

      <DisclaimerBanner tone="danger" icon={<AlertOctagon className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />} title="Veterinary Disclaimer:">
        Online content is strictly educational awareness and <strong>does not replace clinical veterinary diagnosis or treatment</strong>.
      </DisclaimerBanner>

      <DataTable
        columns={columns}
        data={items}
        loading={loading}
        error={error}
        onRetry={refresh}
        searchPlaceholder="Search disease or topic…"
        searchKeys={['diseaseName', 'topic', 'symptoms']}
      />

      <Modal open={modalOpen} title={editing ? 'Edit Healthcare Article' : 'Add Healthcare Article'} onClose={() => setModalOpen(false)} maxWidth="max-w-3xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Health Topic" required error={errors.topic?.message}>
              <input className="hm-input" placeholder="e.g., Udder Health" {...register('topic', { required: 'Health topic is required.' })} />
            </FormField>
            <FormField label="Disease Name" required error={errors.diseaseName?.message}>
              <input className="hm-input" {...register('diseaseName', { required: 'Disease name is required.' })} />
            </FormField>
            <FormField label="Symptoms"><textarea rows={2} className="hm-input" {...register('symptoms')} /></FormField>
            <FormField label="Preventive Measures"><textarea rows={2} className="hm-input" {...register('preventiveMeasures')} /></FormField>
            <FormField label="Vaccination Info"><textarea rows={2} className="hm-input" {...register('vaccinationInfo')} /></FormField>
            <FormField label="Deworming Info"><textarea rows={2} className="hm-input" {...register('dewormingInfo')} /></FormField>
          </div>
          <FormField label="Veterinary Advice (Escalation)" required error={errors.veterinaryAdvice?.message}>
            <textarea rows={2} className="hm-input" {...register('veterinaryAdvice', { required: 'Veterinary advice is required.' })} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Content (English)"><textarea rows={3} className="hm-input" {...register('contentEn')} /></FormField>
            <FormField label="Content (Kannada)"><textarea rows={3} className="hm-input" {...register('contentKn')} /></FormField>
            <FormField label="Reference Sources"><input className="hm-input" {...register('referenceSources')} /></FormField>
            <FormField label="Last Verified Date"><input type="date" className="hm-input" {...register('lastVerified')} /></FormField>
          </div>
          <div className="flex justify-end gap-2 border-t border-[#e7e0cf] pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>Save Health Article</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete Healthcare Article"
        message={`Delete "${deleting?.diseaseName}"?`}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => { await removeItem(deleting.id); setDeleting(null); }}
      />
    </div>
  );
}
