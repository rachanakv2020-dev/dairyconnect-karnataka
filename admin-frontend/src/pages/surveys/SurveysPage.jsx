import React, { useState } from 'react';
import { Download, Eye, ShieldCheck, Trash2 } from 'lucide-react';
import { surveysService } from '../../services/crudService';
import { useResource } from '../../hooks/useResource';
import { useToast } from '../../context/ToastContext';
import { DisclaimerBanner, PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { DataTable } from '../../components/tables/DataTable';
import { exportToCsv } from '../../utils/csv';
import { formatDate } from '../../utils/formatters';

export function SurveysPage() {
  const { items, loading, error, refresh, removeItem } = useResource(surveysService, 'Survey submission');
  const { showToast } = useToast();
  const [districtFilter, setDistrictFilter] = useState('All');
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const districts = Array.from(new Set(items.map((s) => s.district).filter(Boolean)));
  const filtered = items.filter((s) => districtFilter === 'All' || s.district === districtFilter);

  const handleExport = () => {
    exportToCsv('hasumitra-farmer-surveys', filtered, [
      { key: 'farmerName', label: 'Farmer Name' },
      { key: 'district', label: 'District' },
      { key: 'taluk', label: 'Taluk' },
      { key: 'village', label: 'Village' },
      { key: 'cattleCount', label: 'Cattle Count' },
      { key: 'breeds', label: 'Breeds' },
      { key: 'avgMilkProduction', label: 'Avg Milk (L/day)' },
      { key: 'experienceYears', label: 'Experience (yrs)' },
      { key: 'investmentInfo', label: 'Investment' },
      { key: 'challenges', label: 'Challenges' },
      { key: 'submittedAt', label: 'Submitted Date' },
    ]);
    showToast(`Exported ${filtered.length} survey records to CSV.`, 'success');
  };

  const columns = [
    {
      key: 'farmerName',
      label: 'Farmer & Location',
      render: (r) => (
        <div>
          <div className="font-semibold text-[#155B35]">{r.farmerName}</div>
          <div className="text-[11px] text-[#5c6b60]">{r.district} • {r.taluk} • {r.village}</div>
        </div>
      ),
    },
    { key: 'cattleCount', label: 'Herd', render: (r) => <Badge tone="forest">{r.cattleCount} cows</Badge> },
    { key: 'breeds', label: 'Breeds' },
    { key: 'avgMilkProduction', label: 'Avg Milk', render: (r) => `${r.avgMilkProduction} L/day` },
    { key: 'submittedAt', label: 'Submitted', render: (r) => formatDate(r.submittedAt) },
    {
      key: 'actions',
      label: 'Actions',
      headerClass: 'text-right',
      className: 'text-right',
      render: (r) => (
        <div className="flex justify-end gap-1">
          <Button size="sm" variant="ghost" onClick={() => setViewing(r)}><Eye className="h-3.5 w-3.5 text-[#155B35]" /></Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleting(r)}><Trash2 className="h-3.5 w-3.5 text-rose-600" /></Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Farmer Survey Management"
        subtitle="Review anonymized field survey data, filter by district, and export clean CSV reports."
        breadcrumb={['Moderation', 'Farmer Surveys']}
        actionLabel="Export CSV"
        actionIcon={<Download className="h-4 w-4 text-[#F2C45B]" />}
        onAction={handleExport}
      />

      <DisclaimerBanner icon={<ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#b88616]" />} title="Data Privacy:">
        Collect only necessary agricultural details and keep personal identifiers anonymized where possible before publishing aggregated insights.
      </DisclaimerBanner>

      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        error={error}
        onRetry={refresh}
        searchPlaceholder="Search farmer, district, breed or village…"
        searchKeys={['farmerName', 'district', 'taluk', 'village', 'breeds']}
        filtersSlot={
          <select value={districtFilter} onChange={(e) => setDistrictFilter(e.target.value)} className="hm-input w-auto py-1.5 text-xs">
            <option value="All">All Districts</option>
            {districts.map((d) => <option key={d}>{d}</option>)}
          </select>
        }
      />

      <Modal open={!!viewing} title="Survey Details" onClose={() => setViewing(null)} maxWidth="max-w-xl">
        {viewing && (
          <div className="grid gap-3 text-xs sm:grid-cols-2">
            <div><strong>Farmer:</strong> {viewing.farmerName}</div>
            <div><strong>Location:</strong> {viewing.district}, {viewing.taluk}, {viewing.village}</div>
            <div><strong>Cattle Count:</strong> {viewing.cattleCount}</div>
            <div><strong>Breeds:</strong> {viewing.breeds}</div>
            <div><strong>Avg Milk:</strong> {viewing.avgMilkProduction} L/day</div>
            <div><strong>Experience:</strong> {viewing.experienceYears} years</div>
            <div className="sm:col-span-2"><strong>Investment:</strong> {viewing.investmentInfo}</div>
            <div className="sm:col-span-2 rounded-xl bg-[#FFF8E8] p-3">
              <strong>Major Challenges:</strong> {viewing.challenges}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete Survey Submission"
        message={`Delete survey from "${deleting?.farmerName}"?`}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => { await removeItem(deleting.id); setDeleting(null); }}
      />
    </div>
  );
}
