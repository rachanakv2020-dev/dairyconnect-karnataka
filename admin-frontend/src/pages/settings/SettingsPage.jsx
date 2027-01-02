import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Save } from 'lucide-react';
import { settingsService } from '../../services/crudService';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { ErrorBanner, LoadingSpinner } from '../../components/common/EmptyState';
import { FormField } from '../../components/forms/FormField';
import { ImageUploadField } from '../../components/forms/ImageUploadField';

export function SettingsPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { register, handleSubmit, reset, control, formState: { isSubmitting } } = useForm();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      reset(await settingsService.get());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onSubmit = async (values) => {
    try {
      await settingsService.update(values);
      showToast('Website settings updated successfully.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Website Settings"
        subtitle="Configure HasuMitra branding, contact info, social links, default language, maintenance mode, and footer copy."
        breadcrumb={['Administration', 'Settings']}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="hm-card p-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Website Name"><input className="hm-input" {...register('siteName')} /></FormField>
          <FormField label="Tagline"><input className="hm-input" {...register('tagline')} /></FormField>
          <FormField label="Contact Email"><input type="email" className="hm-input" {...register('contactEmail')} /></FormField>
          <FormField label="Contact Phone"><input className="hm-input" {...register('contactPhone')} /></FormField>
          <FormField label="YouTube URL"><input type="url" className="hm-input" {...register('youtubeUrl')} /></FormField>
          <FormField label="Instagram URL"><input type="url" className="hm-input" {...register('instagramUrl')} /></FormField>
          <FormField label="Facebook URL"><input type="url" className="hm-input" {...register('facebookUrl')} /></FormField>
          <FormField label="Default Language">
            <select className="hm-input" {...register('defaultLanguage')}>
              <option value="en">English</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
            </select>
          </FormField>
        </div>

        <Controller name="logoUrl" control={control} render={({ field }) => <ImageUploadField label="Website Logo" value={field.value} onChange={field.onChange} />} />

        <FormField label="Footer Content">
          <textarea rows={2} className="hm-input" {...register('footerText')} />
        </FormField>

        <label className="flex items-center justify-between gap-4 rounded-xl border border-[#F2C45B] bg-[#FFF8E8] px-4 py-3 text-xs">
          <div>
            <div className="font-bold text-[#155B35]">Website Maintenance Mode</div>
            <div className="text-[#5c6b60]">Temporarily display a maintenance notice on the public user frontend.</div>
          </div>
          <input type="checkbox" className="h-5 w-5 accent-[#155B35]" {...register('maintenanceMode')} />
        </label>

        <div className="flex justify-end border-t border-[#e7e0cf] pt-4">
          <Button type="submit" disabled={isSubmitting}>
            <Save className="h-4 w-4 text-[#F2C45B]" />
            {isSubmitting ? 'Saving…' : 'Save Settings'}
          </Button>
        </div>
      </form>
    </div>
  );
}
