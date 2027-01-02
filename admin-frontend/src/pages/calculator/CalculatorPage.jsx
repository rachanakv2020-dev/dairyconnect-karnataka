import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { AlertTriangle, Save } from 'lucide-react';
import { calculatorService } from '../../services/crudService';
import { useToast } from '../../context/ToastContext';
import { DisclaimerBanner, PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { ErrorBanner, LoadingSpinner } from '../../components/common/EmptyState';
import { FormField } from '../../components/forms/FormField';
import { formatDate, todayISO } from '../../utils/formatters';

export function CalculatorPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState('');

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await calculatorService.getDefaults();
      reset(data);
      setUpdatedAt(data.updatedAt);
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
      const saved = await calculatorService.updateDefaults({ ...values, updatedAt: todayISO() });
      setUpdatedAt(saved.updatedAt);
      showToast('Calculator default assumptions saved to backend.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Farm Investment Calculator Defaults"
        subtitle={`Update editable starting assumptions served to the user frontend calculator without changing code. Last updated: ${formatDate(updatedAt)}`}
        breadcrumb={['Content', 'Investment Calculator']}
      />

      <DisclaimerBanner icon={<AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#b88616]" />} title="Estimated Values Only:">
        Defaults must always be clearly labeled as indicative estimates on the user site so farmers can adjust every value to match local rates.
      </DisclaimerBanner>

      <form onSubmit={handleSubmit(onSubmit)} className="hm-card p-6 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FormField label="Cow Purchase Cost (₹)" required error={errors.cowPurchaseCost?.message}>
            <input type="number" className="hm-input" {...register('cowPurchaseCost', { required: true, valueAsNumber: true, min: 1000 })} />
          </FormField>
          <FormField label="Shed Construction Cost (₹)" required>
            <input type="number" className="hm-input" {...register('shedConstructionCost', { required: true, valueAsNumber: true, min: 0 })} />
          </FormField>
          <FormField label="Equipment Cost (₹)" required>
            <input type="number" className="hm-input" {...register('equipmentCost', { required: true, valueAsNumber: true, min: 0 })} />
          </FormField>
          <FormField label="Feed Expense / Cow / Day (₹)" required>
            <input type="number" className="hm-input" {...register('feedExpensePerCowDay', { required: true, valueAsNumber: true, min: 0 })} />
          </FormField>
          <FormField label="Labour Expenses / Month (₹)" required>
            <input type="number" className="hm-input" {...register('labourExpenseMonthly', { required: true, valueAsNumber: true, min: 0 })} />
          </FormField>
          <FormField label="Veterinary Expenses / Month (₹)" required>
            <input type="number" className="hm-input" {...register('vetExpenseMonthly', { required: true, valueAsNumber: true, min: 0 })} />
          </FormField>
          <FormField label="Electricity & Water / Month (₹)" required>
            <input type="number" className="hm-input" {...register('electricityWaterMonthly', { required: true, valueAsNumber: true, min: 0 })} />
          </FormField>
          <FormField label="Avg Milk Selling Price (₹ / Litre)" required>
            <input type="number" step="0.5" className="hm-input" {...register('avgMilkSellingPrice', { required: true, valueAsNumber: true, min: 1 })} />
          </FormField>
          <FormField label="Expected Milk Yield / Cow (L/day)" required>
            <input type="number" step="0.5" className="hm-input" {...register('expectedMilkYieldPerCow', { required: true, valueAsNumber: true, min: 0.5 })} />
          </FormField>
          <FormField label="Other Operating Expenses / Month (₹)">
            <input type="number" className="hm-input" {...register('otherOperatingExpenses', { valueAsNumber: true, min: 0 })} />
          </FormField>
          <FormField label="Avg Dry Period Buffer (%)">
            <input type="number" className="hm-input" {...register('dryPeriodPct', { valueAsNumber: true, min: 0, max: 60 })} />
          </FormField>
        </div>

        <FormField label="User-Facing Disclaimer Text">
          <textarea rows={2} className="hm-input" {...register('disclaimer')} />
        </FormField>

        <div className="flex justify-end border-t border-[#e7e0cf] pt-4">
          <Button type="submit" disabled={isSubmitting}>
            <Save className="h-4 w-4 text-[#F2C45B]" />
            {isSubmitting ? 'Saving…' : 'Save Default Assumptions'}
          </Button>
        </div>
      </form>
    </div>
  );
}
