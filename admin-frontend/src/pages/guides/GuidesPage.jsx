import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { guidesService } from '../../services/crudService';
import { useResource } from '../../hooks/useResource';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { FormField } from '../../components/forms/FormField';
import { ImageUploadField } from '../../components/forms/ImageUploadField';
import { DataTable } from '../../components/tables/DataTable';
import { formatDate, todayISO } from '../../utils/formatters';

const CATEGORIES = ['Foundation', 'Infrastructure', 'Procurement', 'Operations', 'Marketing'];

export function GuidesPage() {
  const { items, loading, error, refresh, createItem, updateItem, removeItem } = useResource(guidesService, 'Guide article');
  const [catFilter, setCatFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const { register, handleSubmit, reset, control, setValue, formState: { errors, isSubmitting } } = useForm();

  const filtered = items.filter((g) => {
    if (catFilter !== 'All' && g.category !== catFilter) return false;
    if (statusFilter !== 'All' && g.status !== statusFilter) return false;
    return true;
  });

  const openAdd = () => {
    setEditing(null);
    reset({
      titleEn: '', titleKn: '', category: 'Foundation', contentEn: '', contentKn: '',
      seoTitle: '', seoDescription: '', imageUrl: '', status: 'Draft',
    });
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    reset(row);
    setModalOpen(true);
  };

  const saveForm = async (values) => {
    const payload = { ...values, updatedAt: todayISO(), views: editing?.views || 0 };
    if (editing) await updateItem(editing.id, payload);
    else await createItem(payload);
    setModalOpen(false);
  };

  const togglePublish = async (row) => {
    const next = row.status === 'Published' ? 'Unpublished' : 'Published';
    await updateItem(row.id, { status: next, updatedAt: todayISO() }, `Article ${next.toLowerCase()}.`);
  };

  const columns = [
    {
      key: 'titleEn',
      label: 'Article (EN / ಕನ್ನಡ)',
      render: (r) => (
        <div className="max-w-xs">
          <div className="font-semibold text-[#155B35]">{r.titleEn}</div>
          <div className="text-[11px] text-[#5c6b60]">{r.titleKn}</div>
        </div>
      ),
    },
    { key: 'category', label: 'Category', render: (r) => <Badge tone="forest">{r.category}</Badge> },
    { key: 'status', label: 'Status', render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
    { key: 'updatedAt', label: 'Updated', render: (r) => formatDate(r.updatedAt) },
    {
      key: 'actions',
      label: 'Actions',
      headerClass: 'text-right',
      className: 'text-right',
      render: (r) => (
        <div className="flex items-center justify-end gap-1">
          <Button size="sm" variant="ghost" onClick={() => togglePublish(r)} title={r.status === 'Published' ? 'Unpublish' : 'Publish'}>
            {r.status === 'Published' ? <EyeOff className="h-3.5 w-3.5 text-[#5c6b60]" /> : <Eye className="h-3.5 w-3.5 text-[#68A832]" />}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => openEdit(r)} title="Edit">
            <Pencil className="h-3.5 w-3.5 text-[#155B35]" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleting(r)} title="Delete">
            <Trash2 className="h-3.5 w-3.5 text-rose-600" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Beginner Dairy Farming Guide"
        subtitle="Create, edit, publish, or unpublish bilingual beginner articles with SEO metadata."
        breadcrumb={['Content', 'Beginner Guide']}
        actionLabel="Add Article"
        actionIcon={<Plus className="h-4 w-4 text-[#F2C45B]" />}
        onAction={openAdd}
      />

      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        error={error}
        onRetry={refresh}
        searchPlaceholder="Search title or category…"
        searchKeys={['titleEn', 'titleKn', 'category']}
        filtersSlot={
          <>
            <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="hm-input w-auto py-1.5 text-xs">
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="hm-input w-auto py-1.5 text-xs">
              <option value="All">All Statuses</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
              <option value="Unpublished">Unpublished</option>
            </select>
          </>
        }
        emptyActionLabel="Add First Article"
        onEmptyAction={openAdd}
      />

      <Modal open={modalOpen} title={editing ? 'Edit Guide Article' : 'New Guide Article'} onClose={() => setModalOpen(false)} maxWidth="max-w-3xl">
        <form onSubmit={handleSubmit(saveForm)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Title (English)" required error={errors.titleEn?.message}>
              <input className="hm-input" {...register('titleEn', { required: 'English title is required.' })} />
            </FormField>
            <FormField label="Title (Kannada)" required error={errors.titleKn?.message}>
              <input className="hm-input" {...register('titleKn', { required: 'Kannada title is required.' })} />
            </FormField>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Category" required>
              <select className="hm-input" {...register('category')}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </FormField>
            <FormField label="Publishing Status">
              <select className="hm-input" {...register('status')}>
                <option value="Draft">Save as Draft</option>
                <option value="Published">Published</option>
                <option value="Unpublished">Unpublished</option>
              </select>
            </FormField>
          </div>
          <FormField label="Content (English)" required error={errors.contentEn?.message}>
            <textarea rows={4} className="hm-input" {...register('contentEn', { required: 'English content is required.' })} />
          </FormField>
          <FormField label="Content (Kannada)" required error={errors.contentKn?.message}>
            <textarea rows={4} className="hm-input" {...register('contentKn', { required: 'Kannada content is required.' })} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="SEO Title">
              <input className="hm-input" {...register('seoTitle')} />
            </FormField>
            <FormField label="SEO Description">
              <input className="hm-input" {...register('seoDescription')} />
            </FormField>
          </div>
          <Controller
            name="imageUrl"
            control={control}
            render={({ field }) => <ImageUploadField value={field.value} onChange={field.onChange} />}
          />
          <div className="flex flex-wrap justify-end gap-2 border-t border-[#e7e0cf] pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="gold" onClick={() => setValue('status', 'Draft')} disabled={isSubmitting}>
              Save Draft
            </Button>
            <Button type="submit" onClick={() => setValue('status', 'Published')} disabled={isSubmitting}>
              Publish
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete Guide Article"
        message={`Delete "${deleting?.titleEn}" permanently? This will remove it from the user frontend.`}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          await removeItem(deleting.id);
          setDeleting(null);
        }}
      />
    </div>
  );
}
