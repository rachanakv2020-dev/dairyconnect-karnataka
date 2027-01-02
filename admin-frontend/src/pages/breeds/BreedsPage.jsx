import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { AlertTriangle, Pencil, Plus, Trash2 } from 'lucide-react';
import { breedsService } from '../../services/crudService';
import { useResource } from '../../hooks/useResource';
import { DisclaimerBanner, PageHeader } from '../../components/common/PageHeader';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { FormField } from '../../components/forms/FormField';
import { ImageUploadField } from '../../components/forms/ImageUploadField';
import { DataTable } from '../../components/tables/DataTable';

export function BreedsPage() {
  const { items, loading, error, refresh, createItem, updateItem, removeItem } = useResource(breedsService, 'Cattle breed');
  const [catFilter, setCatFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const { register, handleSubmit, reset, control, formState: { errors, isSubmitting } } = useForm();

  const filtered = items.filter((b) => catFilter === 'All' || b.category === catFilter);

  const openAdd = () => {
    setEditing(null);
    reset({
      nameEn: '', nameKn: '', category: 'Dairy', origin: '', milkYieldRange: '',
      climateSuitability: '', feedRequirements: '', characteristics: '',
      specialCharacteristics: '', additionalInfo: '', imageUrl: '', status: 'Published',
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
    else await createItem({ ...values, popularity: 0 });
    setModalOpen(false);
  };

  const columns = [
    {
      key: 'nameEn',
      label: 'Breed (EN / ಕನ್ನಡ)',
      render: (r) => (
        <div className="flex items-center gap-3">
          {r.imageUrl ? (
            <img src={r.imageUrl} alt="" className="h-9 w-12 rounded-lg object-cover border border-[#e7e0cf]" />
          ) : (
            <div className="flex h-9 w-12 items-center justify-center rounded-lg bg-[#FFF8E8] border border-[#e7e0cf] text-[10px] font-bold text-[#155B35]">
              {(r.nameEn || 'B').slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <div className="font-semibold text-[#155B35]">{r.nameEn}</div>
            <div className="text-[11px] text-[#5c6b60]">{r.nameKn}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Purpose',
      render: (r) => (
        <Badge tone={r.category === 'Dairy' ? 'forest' : r.category === 'Dual-purpose' ? 'gold' : 'neutral'}>
          {r.category}
        </Badge>
      ),
    },
    { key: 'origin', label: 'Origin' },
    { key: 'milkYieldRange', label: 'Indicative Yield', render: (r) => <span className="font-medium text-[#155B35]">{r.milkYieldRange}</span> },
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
        title="Cattle Breeds Management"
        subtitle="Manage indigenous and crossbred Karnataka cattle profiles (Hallikar, Amrit Mahal, Malnad Gidda, Deoni, Gir, Sahiwal, Red Sindhi, etc.)."
        breadcrumb={['Content', 'Cattle Breeds']}
        actionLabel="Add Breed"
        actionIcon={<Plus className="h-4 w-4 text-[#F2C45B]" />}
        onAction={openAdd}
      />

      <DisclaimerBanner icon={<AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#b88616]" />} title="Breed Accuracy:">
        Clearly distinguish <strong>Dairy</strong>, <strong>Dual-purpose</strong>, and <strong>Draught</strong> breeds. Always enter milk yield as an indicative range, never as guaranteed output.
      </DisclaimerBanner>

      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        error={error}
        onRetry={refresh}
        searchPlaceholder="Search breed name or origin…"
        searchKeys={['nameEn', 'nameKn', 'origin', 'category']}
        filtersSlot={
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="hm-input w-auto py-1.5 text-xs">
            <option value="All">All Purposes</option>
            <option value="Dairy">Dairy</option>
            <option value="Dual-purpose">Dual-purpose</option>
            <option value="Draught">Draught</option>
          </select>
        }
      />

      <Modal open={modalOpen} title={editing ? `Edit Breed: ${editing.nameEn}` : 'Add Cattle Breed'} onClose={() => setModalOpen(false)} maxWidth="max-w-3xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Breed Name (English)" required error={errors.nameEn?.message}>
              <input className="hm-input" {...register('nameEn', { required: 'English breed name is required.' })} />
            </FormField>
            <FormField label="Breed Name (Kannada)" required error={errors.nameKn?.message}>
              <input className="hm-input" {...register('nameKn', { required: 'Kannada breed name is required.' })} />
            </FormField>
            <FormField label="Breed Category (Purpose)" required>
              <select className="hm-input" {...register('category')}>
                <option value="Dairy">Dairy</option>
                <option value="Dual-purpose">Dual-purpose</option>
                <option value="Draught">Draught</option>
              </select>
            </FormField>
            <FormField label="Origin" required error={errors.origin?.message}>
              <input className="hm-input" {...register('origin', { required: 'Origin is required.' })} />
            </FormField>
            <FormField label="Approximate Milk Yield Range (Indicative)" required error={errors.milkYieldRange?.message} hint="Always include 'indicative' context">
              <input className="hm-input" placeholder="e.g., 8 – 14 L/day (indicative)" {...register('milkYieldRange', { required: 'Indicative range is required.' })} />
            </FormField>
            <FormField label="Status">
              <select className="hm-input" {...register('status')}>
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
            </FormField>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Climate Suitability">
              <textarea rows={2} className="hm-input" {...register('climateSuitability')} />
            </FormField>
            <FormField label="Feed Requirements">
              <textarea rows={2} className="hm-input" {...register('feedRequirements')} />
            </FormField>
            <FormField label="Characteristics">
              <textarea rows={2} className="hm-input" {...register('characteristics')} />
            </FormField>
            <FormField label="Special Characteristics">
              <textarea rows={2} className="hm-input" {...register('specialCharacteristics')} />
            </FormField>
          </div>
          <FormField label="Additional Information">
            <textarea rows={2} className="hm-input" {...register('additionalInfo')} />
          </FormField>
          <Controller name="imageUrl" control={control} render={({ field }) => <ImageUploadField label="Breed Image" value={field.value} onChange={field.onChange} />} />
          <div className="flex justify-end gap-2 border-t border-[#e7e0cf] pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>{editing ? 'Save Changes' : 'Create Breed'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete Cattle Breed"
        message={`Remove "${deleting?.nameEn}" from the directory?`}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => { await removeItem(deleting.id); setDeleting(null); }}
      />
    </div>
  );
}
