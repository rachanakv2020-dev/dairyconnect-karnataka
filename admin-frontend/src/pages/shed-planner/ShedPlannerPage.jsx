import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { shedsService } from '../../services/crudService';
import { useResource } from '../../hooks/useResource';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { FormField } from '../../components/forms/FormField';
import { ImageUploadField } from '../../components/forms/ImageUploadField';
import { DataTable } from '../../components/tables/DataTable';

export function ShedPlannerPage() {
  const { items, loading, error, refresh, createItem, updateItem, removeItem } = useResource(shedsService, 'Shed template');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const { register, handleSubmit, reset, control, formState: { errors, isSubmitting } } = useForm();

  const openAdd = () => {
    setEditing(null);
    reset({
      shedType: '', templateName: '', cattleSupported: '2–5', lengthFt: 26, widthFt: 16,
      spaceRecommendation: '', flooringInfo: '', ventilation: '', drainage: '',
      constructionGuidance: '', diagramUrl: '', status: 'Published',
    });
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    reset(row);
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    const payload = { ...values, lengthFt: Number(values.lengthFt), widthFt: Number(values.widthFt) };
    if (editing) await updateItem(editing.id, payload);
    else await createItem(payload);
    setModalOpen(false);
  };

  const columns = [
    {
      key: 'templateName',
      label: 'Template',
      render: (r) => (
        <div>
          <div className="font-semibold text-[#155B35]">{r.templateName}</div>
          <div className="text-[11px] text-[#5c6b60]">{r.shedType}</div>
        </div>
      ),
    },
    { key: 'cattleSupported', label: 'Cattle Supported', render: (r) => <Badge tone="forest">{r.cattleSupported} cows</Badge> },
    { key: 'dimensions', label: 'Dimensions', render: (r) => `${r.lengthFt} ft × ${r.widthFt} ft` },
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
        title="Cow Shed Planner Content"
        subtitle="Add or edit shed layout templates, dimensions, ventilation, flooring, and drainage specs for the user planner."
        breadcrumb={['Content', 'Cow Shed Planner']}
        actionLabel="Add Shed Template"
        actionIcon={<Plus className="h-4 w-4 text-[#F2C45B]" />}
        onAction={openAdd}
      />

      <DataTable
        columns={columns}
        data={items}
        loading={loading}
        error={error}
        onRetry={refresh}
        searchPlaceholder="Search shed templates…"
        searchKeys={['templateName', 'shedType', 'cattleSupported']}
      />

      <Modal open={modalOpen} title={editing ? 'Edit Shed Template' : 'Add Shed Template'} onClose={() => setModalOpen(false)} maxWidth="max-w-3xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Template Name" required error={errors.templateName?.message}>
              <input className="hm-input" {...register('templateName', { required: 'Template name is required.' })} />
            </FormField>
            <FormField label="Shed Type" required error={errors.shedType?.message}>
              <input className="hm-input" {...register('shedType', { required: 'Shed type is required.' })} />
            </FormField>
            <FormField label="Cattle Supported">
              <input className="hm-input" placeholder="e.g., 6–15" {...register('cattleSupported')} />
            </FormField>
            <FormField label="Space Recommendations">
              <input className="hm-input" {...register('spaceRecommendation')} />
            </FormField>
            <FormField label="Length (ft)">
              <input type="number" className="hm-input" {...register('lengthFt', { valueAsNumber: true })} />
            </FormField>
            <FormField label="Width (ft)">
              <input type="number" className="hm-input" {...register('widthFt', { valueAsNumber: true })} />
            </FormField>
            <FormField label="Flooring Information"><textarea rows={2} className="hm-input" {...register('flooringInfo')} /></FormField>
            <FormField label="Ventilation"><textarea rows={2} className="hm-input" {...register('ventilation')} /></FormField>
            <FormField label="Drainage"><textarea rows={2} className="hm-input" {...register('drainage')} /></FormField>
            <FormField label="Construction Guidance"><textarea rows={2} className="hm-input" {...register('constructionGuidance')} /></FormField>
          </div>
          <Controller name="diagramUrl" control={control} render={({ field }) => <ImageUploadField label="Image / Layout Diagram" value={field.value} onChange={field.onChange} />} />
          <div className="flex justify-end gap-2 border-t border-[#e7e0cf] pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>Save Template</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete Shed Template"
        message={`Delete "${deleting?.templateName}"?`}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => { await removeItem(deleting.id); setDeleting(null); }}
      />
    </div>
  );
}
