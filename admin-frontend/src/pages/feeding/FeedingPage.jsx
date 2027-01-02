import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { CheckCircle2, Pencil, Plus, Trash2 } from 'lucide-react';
import { feedingService } from '../../services/crudService';
import { useResource } from '../../hooks/useResource';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { FormField } from '../../components/forms/FormField';
import { ImageUploadField } from '../../components/forms/ImageUploadField';
import { DataTable } from '../../components/tables/DataTable';

export function FeedingPage() {
  const { items, loading, error, refresh, createItem, updateItem, removeItem } = useResource(feedingService, 'Feeding guide');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const { register, handleSubmit, reset, control, formState: { errors, isSubmitting } } = useForm();

  const openAdd = () => {
    setEditing(null);
    reset({
      titleEn: '', titleKn: '', category: 'Lactating Cattle', greenFodder: '', dryFodder: '',
      concentrateFeed: '', mineralMixture: '', waterRequirements: '', feedingSchedule: '',
      imageUrl: '', expertReviewed: false, status: 'Published',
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
      key: 'titleEn',
      label: 'Feeding Guide',
      render: (r) => (
        <div>
          <div className="font-semibold text-[#155B35]">{r.titleEn}</div>
          <div className="text-[11px] text-[#5c6b60]">{r.titleKn}</div>
        </div>
      ),
    },
    { key: 'category', label: 'Feed Category', render: (r) => <Badge tone="forest">{r.category}</Badge> },
    {
      key: 'expertReviewed',
      label: 'Expert Review',
      render: (r) => r.expertReviewed
        ? <Badge tone="fresh"><CheckCircle2 className="h-3 w-3" /> Reviewed</Badge>
        : <Badge tone="gold">Pending Review</Badge>,
    },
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
        title="Feeding & Nutrition Management"
        subtitle="Manage bilingual fodder guides, concentrates, mineral mixtures, water needs, and daily feeding schedules."
        breadcrumb={['Content', 'Feeding & Nutrition']}
        actionLabel="Add Feeding Guide"
        actionIcon={<Plus className="h-4 w-4 text-[#F2C45B]" />}
        onAction={openAdd}
      />

      <DataTable
        columns={columns}
        data={items}
        loading={loading}
        error={error}
        onRetry={refresh}
        searchPlaceholder="Search feeding guide…"
        searchKeys={['titleEn', 'titleKn', 'category']}
      />

      <Modal open={modalOpen} title={editing ? 'Edit Feeding Guide' : 'Add Feeding Guide'} onClose={() => setModalOpen(false)} maxWidth="max-w-3xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Article Title (English)" required error={errors.titleEn?.message}>
              <input className="hm-input" {...register('titleEn', { required: 'English title is required.' })} />
            </FormField>
            <FormField label="Article Title (Kannada)" required error={errors.titleKn?.message}>
              <input className="hm-input" {...register('titleKn', { required: 'Kannada title is required.' })} />
            </FormField>
            <FormField label="Feed Category">
              <select className="hm-input" {...register('category')}>
                <option>Lactating Cattle</option>
                <option>Dry / Pregnant</option>
                <option>Calves & Heifers</option>
                <option>Summer Management</option>
              </select>
            </FormField>
            <FormField label="Status">
              <select className="hm-input" {...register('status')}>
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
            </FormField>
            <FormField label="Green Fodder Info"><textarea rows={2} className="hm-input" {...register('greenFodder')} /></FormField>
            <FormField label="Dry Fodder Info"><textarea rows={2} className="hm-input" {...register('dryFodder')} /></FormField>
            <FormField label="Concentrate Feed"><textarea rows={2} className="hm-input" {...register('concentrateFeed')} /></FormField>
            <FormField label="Mineral Mixture"><textarea rows={2} className="hm-input" {...register('mineralMixture')} /></FormField>
            <FormField label="Water Requirements"><input className="hm-input" {...register('waterRequirements')} /></FormField>
            <FormField label="Feeding Schedule"><input className="hm-input" {...register('feedingSchedule')} /></FormField>
          </div>
          <label className="flex items-center gap-2 rounded-xl border border-[#e7e0cf] bg-[#FFF8E8] px-3 py-2.5 text-xs font-semibold text-[#155B35]">
            <input type="checkbox" className="h-4 w-4 accent-[#155B35]" {...register('expertReviewed')} />
            <span>Expert / Nutritionist Reviewed</span>
          </label>
          <Controller name="imageUrl" control={control} render={({ field }) => <ImageUploadField value={field.value} onChange={field.onChange} />} />
          <div className="flex justify-end gap-2 border-t border-[#e7e0cf] pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>Save Feeding Guide</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete Feeding Guide"
        message={`Delete "${deleting?.titleEn}"?`}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => { await removeItem(deleting.id); setDeleting(null); }}
      />
    </div>
  );
}
