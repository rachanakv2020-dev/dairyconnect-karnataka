import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckSquare,
  ChevronDown,
  ExternalLink,
  Landmark,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../src/context/AppContext';
import { SchemeLevel, SchemeStatus, SchemeType } from '../../src/types/dairy';
import { SCHEME_KN } from '../../src/data/kannadaData';
import {
  tr,
  trSchemeLevel,
  trSchemeStatus,
  trSchemeType,
} from '../../src/data/translations';

export const SchemesPage: React.FC = () => {
  const { schemes, language } = useApp();
  const isKn = language === 'kn';
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | SchemeType>('All');
  const [levelFilter, setLevelFilter] = useState<'All' | SchemeLevel>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | SchemeStatus>('All');
  const [expandedId, setExpandedId] = useState<string>(schemes[0]?.id ?? '');

  const filtered = useMemo(() => {
    return schemes.filter((s) => {
      if (typeFilter !== 'All' && s.type !== typeFilter) return false;
      if (levelFilter !== 'All' && s.level !== levelFilter) return false;
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.nameKn.includes(search.trim()) ||
          s.department.toLowerCase().includes(q) ||
          s.purpose.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [schemes, typeFilter, levelFilter, statusFilter, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#B87E14]">
          <Landmark className="h-4 w-4" /> {isKn ? 'ಅಧಿಕೃತ ಪರಿಶೀಲನಾ ಕೋಶ' : 'Official Verification Directory'}
        </span>
        <h1 className="font-display text-3xl font-semibold text-[#14452F] sm:text-4xl">
          {isKn ? 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು ಮತ್ತು ಹಣಕಾಸು ಬೆಂಬಲ' : 'Government Schemes & Financial Support'}
        </h1>
        <p className="max-w-3xl text-sm text-[#56655D]">
          {isKn ? (
            <>
              ಕರ್ನಾಟಕ ರಾಜ್ಯ, ಕೇಂದ್ರ ಮತ್ತು ಸಹಕಾರಿ ಯೋಜನೆಗಳ ಹುಡುಕಬಹುದಾದ ಪಟ್ಟಿ — <strong>ಸಹಾಯಧನ</strong>, <strong>ಸಾಲ</strong>, <strong>ಬಡ್ಡಿ ಸಹಾಯ</strong>, <strong>ವಿಮೆ</strong> ಮತ್ತು <strong>ಸೇವೆಗಳ</strong> ಸ್ಪಷ್ಟ ವಿಂಗಡಣೆ.
            </>
          ) : (
            <>
              Searchable directory of Karnataka state, central, and cooperative programmes—clearly separating <strong>subsidies</strong>, <strong>loans</strong>, <strong>interest support</strong>, <strong>insurance</strong>, and <strong>services</strong>.
            </>
          )}
        </p>
      </div>

      {/* Zero Fabrication Notice + Status Legend */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="flex items-start gap-3 rounded-2xl border border-[#D99B26]/40 bg-[#FDF4E3] p-4 text-xs leading-relaxed text-[#1B2620] lg:col-span-7">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B87E14]" />
          <span>
            {isKn ? (
              <>
                <strong>ಕಟ್ಟುನಿಟ್ಟಾದ ನಿಖರತಾ ನೀತಿ:</strong> ನಾವು ದೃಢೀಕರಿಸದ ಸಹಾಯಧನ ಶೇಕಡಾವಾರು, ಮಿತಿಗಳು ಅಥವಾ ಕೊನೆಯ ದಿನಾಂಕಗಳನ್ನು ಊಹಿಸಿ ಬರೆಯುವುದಿಲ್ಲ. <strong>“ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ”</strong> ಎಂದು ಗುರುತಿಸಿದ ಯೋಜನೆಗಳು ನೇರವಾಗಿ ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ಗೆ ಲಿಂಕ್ ಆಗಿರುತ್ತವೆ.
              </>
            ) : (
              <>
                <strong>Strict Accuracy Policy:</strong> We never invent unconfirmed subsidy percentages, payout caps, or application deadlines. Schemes marked <strong>“Verify Status”</strong> link directly to official portals where you can confirm active funding windows, category quotas, and district guidelines before applying.
              </>
            )}
          </span>
        </div>

        <div className="rounded-2xl border border-[#C6DCCD] bg-white p-4 text-xs space-y-1.5 lg:col-span-5">
          <div className="font-semibold text-[#14452F]">
            {isKn ? 'ಸ್ಥಿತಿ ಬ್ಯಾಡ್ಜ್‌ಗಳ ಅರ್ಥ' : 'What Status Badges Mean'}
          </div>
          <div className="text-[#56655D]">
            <strong className="text-[#2E7D4F]">{trSchemeStatus(language, 'Active')}:</strong>{' '}
            {isKn
              ? 'ವರ್ಷಪೂರ್ತಿ ಲಭ್ಯವಿರುವ ನಿರಂತರ ಸೇವೆ/ಸೌಲಭ್ಯ (ಸ್ಥಳೀಯ ಬ್ಯಾಂಕ್/ಒಕ್ಕೂಟ ನಿಯಮ ಪರಿಶೀಲಿಸಿ).'
              : 'Ongoing facility or cooperative service available year-round (still confirm local union/bank terms).'}
          </div>
          <div className="text-[#56655D]">
            <strong className="text-[#B87E14]">{trSchemeStatus(language, 'Verify Status')}:</strong>{' '}
            {isKn
              ? 'ಅರ್ಜಿ ಅವಧಿ, ಸಹಾಯಧನ % ಅಥವಾ ಜಿಲ್ಲಾ ಕೋಟಾಗಳು ಬದಲಾಗುತ್ತವೆ — ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಮುನ್ನ ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಪರಿಶೀಲಿಸಿ.'
              : 'Funding windows, subsidy %, or district quotas change periodically — check the checklist inside each card on the official portal before preparing documents or paying fees.'}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card-surface space-y-3 rounded-2xl p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#829088]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isKn ? 'NLM, AHIDF, KCC, KMF, ವಿಮೆ ಹುಡುಕಿ...' : 'Search NLM, AHIDF, KCC, KMF, insurance...'}
              className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] py-2 pl-9 pr-3 text-sm focus:border-[#14452F] focus:outline-none"
            />
          </div>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as any)}
            className="rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-3 py-2 text-xs font-semibold text-[#1B2620]"
          >
            <option value="All">{isKn ? 'ಎಲ್ಲಾ ಹಂತಗಳು' : 'All Levels'}</option>
            <option value="Central">{trSchemeLevel(language, 'Central')}</option>
            <option value="Karnataka State">{trSchemeLevel(language, 'Karnataka State')}</option>
            <option value="Cooperative">{trSchemeLevel(language, 'Cooperative')}</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-3 py-2 text-xs font-semibold text-[#1B2620]"
          >
            <option value="All">{isKn ? 'ಎಲ್ಲಾ ಸ್ಥಿತಿಗಳು' : 'All Statuses'}</option>
            <option value="Active">{trSchemeStatus(language, 'Active')}</option>
            <option value="Verify Status">{trSchemeStatus(language, 'Verify Status')}</option>
            <option value="Upcoming">{trSchemeStatus(language, 'Upcoming')}</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['All', 'Subsidy', 'Loan', 'Interest Support', 'Insurance', 'Service'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                typeFilter === t ? 'bg-[#14452F] text-white' : 'bg-[#FAF7F0] text-[#1B2620] hover:bg-[#E9F2EC]'
              }`}
            >
              {t === 'All' ? tr(language, 'allFilter') : trSchemeType(language, t)}
            </button>
          ))}
        </div>
      </div>

      {/* Scheme Accordion Cards */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="card-surface rounded-2xl py-16 text-center text-sm text-[#56655D]">
            {isKn
              ? 'ನಿಮ್ಮ ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಹೊಂದಿಕೆಯಾಗುವ ಯೋಜನೆಗಳಿಲ್ಲ. ಎಲ್ಲಾ ಯೋಜನೆಗಳನ್ನು ನೋಡಲು ಫಿಲ್ಟರ್ ಮರುಹೊಂದಿಸಿ.'
              : 'No schemes match your filters. Try resetting filters to view all official entries.'}
          </div>
        ) : (
          filtered.map((s) => {
            const open = expandedId === s.id;
            const kn = SCHEME_KN[s.id];
            const dept = isKn ? (kn?.department ?? s.department) : s.department;
            const purpose = isKn ? (kn?.purpose ?? s.purposeKn ?? s.purpose) : s.purpose;
            const support = isKn ? (kn?.supportDetails ?? s.supportDetails) : s.supportDetails;
            const elig = isKn ? (kn?.eligibility ?? s.eligibility) : s.eligibility;
            const docs = isKn ? (kn?.documentsRequired ?? s.documentsRequired) : s.documentsRequired;
            const steps = isKn ? (kn?.applicationProcess ?? s.applicationProcess) : s.applicationProcess;
            const deadline = isKn ? (kn?.deadlineNote ?? s.deadlineNote) : s.deadlineNote;
            const districtApp = isKn ? (kn?.districtApplicability ?? s.districtApplicability) : s.districtApplicability;
            const contact = isKn ? (kn?.contactInfo ?? s.contactInfo) : s.contactInfo;
            const verifyList = isKn
              ? (kn?.verifyChecklist ?? [
                  'ನಿಮ್ಮ ಜಿಲ್ಲೆಗೆ ಪ್ರಸ್ತುತ ಅರ್ಜಿಗಳು ತೆರೆದಿವೆಯೇ ದೃಢಪಡಿಸಿ',
                  'ಚಾಲ್ತಿ ಸಹಾಯಧನ %, ಸಾಲದ ಮಿತಿ ಮತ್ತು ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ',
                  'ದಾಖಲೆ ಸಲ್ಲಿಸುವ ಮುನ್ನ ಅಧಿಕೃತ ಕೊನೆಯ ದಿನಾಂಕ ಪರಿಶೀಲಿಸಿ',
                ])
              : (s.verifyChecklist ?? [
                  'Confirm whether applications are currently open for your district',
                  'Verify active subsidy %, loan cap, and beneficiary category rules',
                  'Check official portal deadline before submitting documents',
                ]);

            return (
              <div key={s.id} className="card-surface overflow-hidden rounded-3xl">
                <button
                  onClick={() => setExpandedId(open ? '' : s.id)}
                  className="flex w-full items-start justify-between gap-4 p-6 text-left hover:bg-[#FAF7F0]/50 cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#E9F2EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#14452F]">
                        {trSchemeType(language, s.type)}
                      </span>
                      <span className="rounded-full bg-[#FAF7F0] border border-[#E2DDD0] px-2.5 py-0.5 text-[11px] font-medium text-[#56655D]">
                        {trSchemeLevel(language, s.level)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          s.status === 'Active' ? 'bg-[#E9F2EC] text-[#2E7D4F]' : 'bg-[#FDF4E3] text-[#B87E14]'
                        }`}
                      >
                        <ShieldCheck className="h-3 w-3" /> {trSchemeStatus(language, s.status)}
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-semibold text-[#14452F]">
                      {isKn ? s.nameKn : s.name}
                    </h2>
                    <div className="text-xs text-[#56655D]">
                      {dept} • {tr(language, 'reviewedLabel')}: {s.lastVerified}
                    </div>
                  </div>
                  <ChevronDown className={`mt-2 h-5 w-5 shrink-0 text-[#56655D] transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>

                {open && (
                  <div className="space-y-5 border-t border-[#E2DDD0] bg-[#FAF7F0]/60 p-6 text-xs leading-relaxed">
                    <p className="text-sm text-[#1B2620]">{purpose}</p>

                    {s.status === 'Verify Status' && (
                      <div className="rounded-2xl border border-[#D99B26]/45 bg-[#FDF4E3] p-4 space-y-2">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#8A5D0A]">
                          <CheckSquare className="h-4 w-4 text-[#B87E14]" />
                          {isKn
                            ? 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸಬೇಕಾದ ಅಂಶಗಳು (“ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ”)'
                            : 'What to Check on the Official Portal (“Verify Status”)'}
                        </div>
                        <ul className="list-disc space-y-1 pl-5 text-xs text-[#1B2620]">
                          {verifyList.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="rounded-2xl border border-[#C6DCCD] bg-white p-4">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-[#2E7D4F]">
                        {isKn ? 'ಬೆಂಬಲ / ಸೌಲಭ್ಯ ವಿವರ' : 'Support / Benefit Context'}
                      </div>
                      <p className="mt-1 text-xs text-[#1B2620]">{support}</p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-2xl bg-white border border-[#E2DDD0] p-4">
                        <h3 className="font-semibold uppercase tracking-wide text-[#14452F]">
                          {isKn ? 'ಯಾರು ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು (ಅರ್ಹತೆ)' : 'Who Can Apply (Eligibility)'}
                        </h3>
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-[#56655D]">
                          {elig.map((e, i) => (
                            <li key={i}>{e}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-2xl bg-white border border-[#E2DDD0] p-4">
                        <h3 className="font-semibold uppercase tracking-wide text-[#14452F]">
                          {isKn ? 'ಸಾಮಾನ್ಯವಾಗಿ ಬೇಕಾಗುವ ದಾಖಲೆಗಳು' : 'Documents Usually Required'}
                        </h3>
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-[#56655D]">
                          {docs.map((d, i) => (
                            <li key={i}>{d}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white border border-[#E2DDD0] p-4">
                      <h3 className="font-semibold uppercase tracking-wide text-[#14452F]">
                        {isKn ? 'ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಹಂತಗಳು' : 'Application Steps'}
                      </h3>
                      <ol className="mt-2 list-decimal space-y-1 pl-4 text-[#56655D]">
                        {steps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2DDD0] pt-4">
                      <div className="space-y-0.5 text-[#56655D]">
                        <div>
                          <strong className="text-[#1B2620]">{isKn ? 'ಜಿಲ್ಲಾ ವ್ಯಾಪ್ತಿ:' : 'District Applicability:'}</strong> {districtApp}
                        </div>
                        <div>
                          <strong className="text-[#1B2620]">{isKn ? 'ಕೊನೆಯ ದಿನಾಂಕ:' : 'Deadlines:'}</strong> {deadline}
                        </div>
                        <div>
                          <strong className="text-[#1B2620]">{isKn ? 'ಸ್ಥಳೀಯ ಸಂಪರ್ಕ:' : 'Local Contact:'}</strong> {contact}
                        </div>
                      </div>
                      <a
                        href={s.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#14452F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0D2F20]"
                      >
                        {isKn ? 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ' : 'Visit Official Portal'} <ExternalLink className="h-3.5 w-3.5 text-[#D99B26]" />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
