import React, { useMemo, useState } from 'react';
import {
  Flag,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  ThumbsUp,
  X,
} from 'lucide-react';
import { useApp } from '../../src/context/AppContext';
import { KARNATAKA_DISTRICTS } from '../../src/data/seedData';
import { COMMUNITY_A_KN, COMMUNITY_Q_KN } from '../../src/data/kannadaData';
import { tr, trDistrict } from '../../src/data/translations';
import { CommunityQuestion } from '../../src/types/dairy';

const CATS: ('All' | CommunityQuestion['category'])[] = [
  'All',
  'Breeds',
  'Feeding',
  'Shed Design',
  'Healthcare',
  'Finance & Schemes',
  'Milking & Sales',
];

export const CommunityPage: React.FC = () => {
  const { language, questions, addQuestion, addAnswer, upvoteQuestion, reportQuestion } = useApp();
  const isKn = language === 'kn';

  const catLabel = (c: 'All' | CommunityQuestion['category']) => {
    if (c === 'All') return tr(language, 'allFilter');
    if (!isKn) return c;
    const map: Record<CommunityQuestion['category'], string> = {
      Breeds: 'ತಳಿಗಳು',
      Feeding: 'ಆಹಾರ',
      'Shed Design': 'ಕೊಟ್ಟಿಗೆ ವಿನ್ಯಾಸ',
      Healthcare: 'ಆರೋಗ್ಯ',
      'Finance & Schemes': 'ಹಣಕಾಸು & ಯೋಜನೆಗಳು',
      'Milking & Sales': 'ಹಾಲು & ಮಾರಾಟ',
    };
    return map[c] ?? c;
  };

  const reportReasons = [
    { value: 'Misleading or unsafe advice', kn: 'ತಪ್ಪುದಾರಿಗೆಳೆಯುವ ಅಥವಾ ಅಸುರಕ್ಷಿತ ಸಲಹೆ' },
    { value: 'Spam or promotion', kn: 'ಸ್ಪ್ಯಾಮ್ ಅಥವಾ ಜಾಹೀರಾತು' },
    { value: 'Unverified financial claim', kn: 'ದೃಢೀಕರಿಸದ ಹಣಕಾಸು ಹೇಳಿಕೆ' },
    { value: 'Inappropriate content', kn: 'ಅನುಚಿತ ವಿಷಯ' },
  ];

  const [search, setSearch] = useState('');
  const [cat, setCat] = useState<'All' | CommunityQuestion['category']>('All');
  const [askOpen, setAskOpen] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [reportingId, setReportingId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('Misleading or unsafe advice');
  const [notice, setNotice] = useState('');

  // Ask modal fields
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [author, setAuthor] = useState('');
  const [district, setDistrict] = useState('Mandya');
  const [qCat, setQCat] = useState<CommunityQuestion['category']>('Breeds');

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      if (cat !== 'All' && q.category !== cat) return false;
      if (search.trim()) {
        const s = search.toLowerCase();
        const knQ = COMMUNITY_Q_KN[q.id];
        return (
          q.title.toLowerCase().includes(s) ||
          q.body.toLowerCase().includes(s) ||
          q.district.toLowerCase().includes(s) ||
          (knQ?.title.includes(search.trim()) ?? false) ||
          (knQ?.body.includes(search.trim()) ?? false) ||
          trDistrict('kn', q.district).includes(search.trim())
        );
      }
      return true;
    });
  }, [questions, cat, search]);

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    addQuestion({
      id: `q-${Date.now()}`,
      title: title.trim(),
      body: body.trim(),
      author: author.trim() || (isKn ? 'ಕರ್ನಾಟಕ ರೈತ' : 'Karnataka Farmer'),
      district,
      category: qCat,
      createdAt: new Date().toISOString().slice(0, 10),
      upvotes: 1,
      reported: false,
      tags: [qCat.toLowerCase()],
      answers: [],
    });
    setTitle('');
    setBody('');
    setAuthor('');
    setAskOpen(false);
    setNotice(isKn ? 'ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಪ್ರಕಟವಾಗಿದೆ ಮತ್ತು ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.' : 'Your question has been posted and saved locally.');
  };

  const handleReply = (qId: string) => {
    const txt = (replyDrafts[qId] || '').trim();
    if (!txt) return;
    addAnswer(qId, {
      id: `a-${Date.now()}`,
      author: isKn ? 'ಸಮುದಾಯ ಸದಸ್ಯ' : 'Community Member',
      role: isKn ? 'ಹೈನು ರೈತ' : 'Dairy Farmer',
      isExpert: false,
      content: txt,
      createdAt: new Date().toISOString().slice(0, 10),
      upvotes: 0,
    });
    setReplyDrafts((prev) => ({ ...prev, [qId]: '' }));
    setNotice(isKn ? 'ನಿಮ್ಮ ಉತ್ತರ ಪ್ರಕಟವಾಗಿದೆ ಮತ್ತು ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.' : 'Your reply has been posted and saved locally.');
  };

  const submitReport = (qId: string) => {
    reportQuestion(qId, reportReason);
    setReportingId(null);
    setNotice(
      isKn
        ? 'ಪೋಸ್ಟ್ ವರದಿಯಾಗಿದೆ ಮತ್ತು ಪರಿಶೀಲನೆಗಾಗಿ ಆಡಳಿತ ನಿಯಂತ್ರಣ ಸರತಿಗೆ ಸೇರಿಸಲಾಗಿದೆ.'
        : 'Post reported and added to the Admin Moderation queue for review.',
    );
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2E7D4F]">
            {isKn ? 'ಸಹ ರೈತರ ಕಲಿಕೆ ಮತ್ತು ಪ್ರಶ್ನೋತ್ತರ' : 'Peer Learning & Moderated Q&A'}
          </span>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#14452F] sm:text-4xl">
            {isKn ? 'ರೈತರ ಕಲಿಕಾ ಸಮುದಾಯ' : 'Farmer Learning Community'}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#56655D]">
            {isKn
              ? 'ಪ್ರಾಯೋಗಿಕ ಹೈನುಗಾರಿಕೆ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ, ಕರ್ನಾಟಕದ ಫಾರ್ಮ್ ಅನುಭವಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ ಮತ್ತು ಮಾರ್ಗದರ್ಶಿತ ಉತ್ತರಗಳನ್ನು ಓದಿ.'
              : 'Ask practical dairy questions, share Karnataka farm experiences, and read responses verified by veterinary and extension contributors.'}
          </p>
        </div>

        <button
          onClick={() => setAskOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#14452F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0D2F20] cursor-pointer"
        >
          <Plus className="h-4 w-4 text-[#D99B26]" /> {isKn ? 'ಪ್ರಶ್ನೆ ಕೇಳಿ' : 'Ask a Question'}
        </button>
      </div>

      {/* Sample data disclosure */}
      <div className="rounded-2xl border border-[#D99B26]/40 bg-[#FDF4E3] px-4 py-3 text-xs text-[#1B2620]">
        {isKn ? (
          <>
            <strong>ಸಮುದಾಯ ಪೂರ್ವವೀಕ್ಷಣೆ ಸೂಚನೆ:</strong> <strong>“ಮಾದರಿ ಮಾರ್ಗದರ್ಶನ — ಸ್ಥಳೀಯ ಪಶುವೈದ್ಯರಿಂದ ದೃಢಪಡಿಸಿ”</strong> ಎಂದು ಗುರುತಿಸಿದ ಉತ್ತರಗಳು ಕೇವಲ ಶೈಕ್ಷಣಿಕ ಉದಾಹರಣೆಗಳಾಗಿವೆ. ಯಾವುದೇ ಚಿಕಿತ್ಸೆ ಅಥವಾ ಆಹಾರ ನಿರ್ಧಾರವನ್ನು ಸ್ಥಳೀಯ ನೋಂದಾಯಿತ ಪಶುವೈದ್ಯರಿಂದ ದೃಢಪಡಿಸಿ.
          </>
        ) : (
          <>
            <strong>Community Preview Notice:</strong> Responses marked <strong>“Sample Guidance — Placeholder”</strong> are illustrative educational examples, not verified personal veterinary consultations. Always confirm medical or nutrition decisions with a registered local veterinarian.
          </>
        )}
      </div>

      {notice && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#2E7D4F]/40 bg-[#E9F2EC] px-4 py-2.5 text-xs font-medium text-[#14452F]">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} className="text-[11px] font-bold hover:underline cursor-pointer">
            {isKn ? 'ಮುಚ್ಚಿ' : 'Dismiss'}
          </button>
        </div>
      )}

      {/* Search & Category pills */}
      <div className="card-surface space-y-3 rounded-2xl p-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#829088]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isKn ? 'ಕೀವರ್ಡ್ ಅಥವಾ ಜಿಲ್ಲೆಯಿಂದ ಪ್ರಶ್ನೆಗಳನ್ನು ಹುಡುಕಿ...' : 'Search questions by keyword or district...'}
            className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] py-2 pl-9 pr-3 text-sm focus:border-[#14452F] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {CATS.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                cat === c ? 'bg-[#14452F] text-white' : 'bg-[#FAF7F0] text-[#1B2620] hover:bg-[#E9F2EC]'
              }`}
            >
              {catLabel(c)}
            </button>
          ))}
        </div>
      </div>

      {/* Question Cards */}
      <div className="space-y-5">
        {filtered.length === 0 ? (
          <div className="card-surface rounded-2xl py-12 text-center text-sm text-[#56655D]">
            {isKn
              ? 'ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗುವ ಪ್ರಶ್ನೆಗಳಿಲ್ಲ.'
              : 'No questions match your current search or filter.'}
          </div>
        ) : (
          filtered.map((q) => {
            const knQ = isKn ? COMMUNITY_Q_KN[q.id] : undefined;
            const qTitle = knQ?.title ?? q.title;
            const qBody = knQ?.body ?? q.body;
            const qAuthor = knQ?.author ?? q.author;

            return (
              <div key={q.id} className="card-surface rounded-3xl p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded-full bg-[#E9F2EC] px-2.5 py-0.5 font-semibold text-[#14452F]">
                        {catLabel(q.category)}
                      </span>
                      <span className="text-[#56655D]">
                        {qAuthor} • {trDistrict(language, q.district)} • {q.createdAt}
                      </span>
                      {q.reported && (
                        <span className="rounded-full bg-[#FDEDEB] px-2 py-0.5 font-semibold text-[#B43C2F]">
                          {isKn ? 'ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ' : 'Under Mod Review'}
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-xl font-semibold text-[#14452F]">{qTitle}</h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => upvoteQuestion(q.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-1.5 text-xs font-semibold text-[#14452F] hover:bg-[#E9F2EC] cursor-pointer"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" /> {q.upvotes}
                    </button>
                    <button
                      onClick={() => {
                        if (q.reported) {
                          setNotice(
                            isKn
                              ? 'ಈ ಪೋಸ್ಟ್ ಈಗಾಗಲೇ ವರದಿಯಾಗಿದೆ ಮತ್ತು ಆಡಳಿತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಪರಿಶೀಲನೆಗೆ ಬಾಕಿಯಿದೆ.'
                              : 'This post is already flagged and awaiting moderator review in the Admin Portal.',
                          );
                        } else {
                          setReportingId(q.id);
                        }
                      }}
                      className={`rounded-lg border p-1.5 cursor-pointer ${
                        q.reported
                          ? 'border-[#B43C2F]/50 bg-[#FDEDEB] text-[#B43C2F]'
                          : 'border-[#E2DDD0] text-[#829088] hover:text-[#B43C2F]'
                      }`}
                      title={
                        q.reported
                          ? (isKn ? 'ಈಗಾಗಲೇ ವರದಿಯಾಗಿದೆ' : 'Already reported for moderation')
                          : (isKn ? 'ಪರಿಶೀಲನೆಗಾಗಿ ವರದಿ ಮಾಡಿ' : 'Report post for moderation')
                      }
                      aria-label={isKn ? 'ಪೋಸ್ಟ್ ವರದಿ ಮಾಡಿ' : 'Report post'}
                    >
                      <Flag className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-[#1B2620]">{qBody}</p>

                {/* Inline Report Reason Picker */}
                {reportingId === q.id && (
                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#B43C2F]/30 bg-[#FDEDEB]/60 p-3 text-xs">
                    <span className="font-semibold text-[#B43C2F]">
                      {isKn ? 'ವರದಿಯ ಕಾರಣ:' : 'Report reason:'}
                    </span>
                    <select
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="rounded-lg border border-[#E2DDD0] bg-white px-2.5 py-1.5 text-xs"
                    >
                      {reportReasons.map((r) => (
                        <option key={r.value} value={r.value}>
                          {isKn ? r.kn : r.value}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => submitReport(q.id)}
                      className="rounded-lg bg-[#B43C2F] px-3 py-1.5 font-semibold text-white cursor-pointer"
                    >
                      {isKn ? 'ವರದಿ ಸಲ್ಲಿಸಿ' : 'Submit Report'}
                    </button>
                    <button
                      onClick={() => setReportingId(null)}
                      className="rounded-lg border border-[#E2DDD0] bg-white px-3 py-1.5 font-semibold text-[#56655D] cursor-pointer"
                    >
                      {isKn ? 'ರದ್ದುಮಾಡಿ' : 'Cancel'}
                    </button>
                  </div>
                )}

                {/* Answers */}
                <div className="space-y-3 border-t border-[#E2DDD0] pt-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#56655D]">
                    <MessageSquare className="h-3.5 w-3.5" /> {q.answers.length} {isKn ? 'ಉತ್ತರಗಳು' : 'Responses'}
                  </div>

                  {q.answers.map((a) => {
                    const knA = isKn ? COMMUNITY_A_KN[a.id] : undefined;
                    const aAuthor = knA?.author ?? a.author;
                    const aRole = knA?.role ?? a.role;
                    const aContent = knA?.content ?? a.content;

                    return (
                      <div
                        key={a.id}
                        className={`rounded-2xl p-4 text-xs leading-relaxed ${
                          a.isExpert
                            ? 'border border-[#C6DCCD] bg-[#E9F2EC]/70'
                            : a.isPlaceholder
                              ? 'border border-[#D99B26]/40 bg-[#FDF4E3]/65'
                              : 'border border-[#E2DDD0] bg-[#FAF7F0]'
                        }`}
                      >
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-[#14452F]">{aAuthor}</span>
                          {a.isExpert && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#14452F] px-2 py-0.5 text-[10px] font-semibold text-white">
                              <ShieldCheck className="h-3 w-3 text-[#D99B26]" /> {aRole}
                            </span>
                          )}
                          {a.isPlaceholder && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#D99B26]/50 bg-[#FDF4E3] px-2 py-0.5 text-[10px] font-semibold text-[#8A5D0A]">
                              {aRole}
                            </span>
                          )}
                          <span className="text-[11px] text-[#56655D]">{a.createdAt}</span>
                        </div>
                        <p className="text-[#1B2620]">{aContent}</p>
                      </div>
                    );
                  })}

                  {/* Reply box */}
                  <div className="flex gap-2 pt-1">
                    <input
                      value={replyDrafts[q.id] || ''}
                      onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleReply(q.id);
                        }
                      }}
                      placeholder={isKn ? 'ನಿಮ್ಮ ಅನುಭವ ಅಥವಾ ಸಹಾಯಕ ಉತ್ತರವನ್ನು ಹಂಚಿಕೊಳ್ಳಿ...' : 'Share your experience or helpful answer...'}
                      className="flex-1 rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-3 py-2 text-xs focus:border-[#14452F] focus:outline-none"
                    />
                    <button
                      onClick={() => handleReply(q.id)}
                      disabled={!(replyDrafts[q.id] || '').trim()}
                      className="rounded-xl bg-[#2E7D4F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14452F] disabled:opacity-45 cursor-pointer"
                    >
                      {isKn ? 'ಉತ್ತರಿಸಿ' : 'Reply'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Ask Question Modal */}
      {askOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2F20]/55 p-4 backdrop-blur-xs"
          onClick={() => setAskOpen(false)}
        >
          <form
            onSubmit={handleAsk}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-[#E2DDD0] bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#14452F]">
                {isKn ? 'ಸಮುದಾಯವನ್ನು ಪ್ರಶ್ನಿಸಿ' : 'Ask the Community'}
              </h2>
              <button type="button" onClick={() => setAskOpen(false)} className="p-1 text-[#56655D] cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="font-semibold">{isKn ? 'ಪ್ರಶ್ನೆಯ ಶೀರ್ಷಿಕೆ *' : 'Question Title *'}</span>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#E2DDD0] px-3 py-2"
                  placeholder={
                    isKn
                      ? 'ಉದಾ: ಮಂಡ್ಯದ ಬೇಸಿಗೆಗೆ ಉತ್ತಮ ಹಸಿರು ಮೇವು ಯಾವುದು?'
                      : 'e.g., Best green fodder option for dry Mandya summer?'
                  }
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="font-semibold">{isKn ? 'ವರ್ಗ' : 'Category'}</span>
                  <select
                    value={qCat}
                    onChange={(e) => setQCat(e.target.value as CommunityQuestion['category'])}
                    className="w-full rounded-xl border border-[#E2DDD0] px-3 py-2"
                  >
                    {CATS.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {catLabel(c)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">{isKn ? 'ಜಿಲ್ಲೆ' : 'District'}</span>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full rounded-xl border border-[#E2DDD0] px-3 py-2"
                  >
                    {KARNATAKA_DISTRICTS.map((d) => (
                      <option key={d.name} value={d.name}>
                        {trDistrict(language, d.name)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block space-y-1">
                <span className="font-semibold">{isKn ? 'ನಿಮ್ಮ ಹೆಸರು (ಐಚ್ಛಿಕ)' : 'Your Name (optional)'}</span>
                <input
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full rounded-xl border border-[#E2DDD0] px-3 py-2"
                  placeholder={isKn ? 'ಉದಾ: ರಮೇಶ್ ಜಿ.' : 'e.g., Ramesh G.'}
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold">{isKn ? 'ವಿವರಗಳು *' : 'Details *'}</span>
                <textarea
                  required
                  rows={4}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full rounded-xl border border-[#E2DDD0] px-3 py-2"
                  placeholder={
                    isKn
                      ? 'ಸ್ಪಷ್ಟ ಸಲಹೆಗಾಗಿ ಹಿಂಡಿನ ಗಾತ್ರ, ಜಮೀನು/ನೀರಿನ ಸ್ಥಿತಿ ಅಥವಾ ತಳಿಯನ್ನು ತಿಳಿಸಿ...'
                      : 'Include herd size, land/water situation, or breed for clearer advice...'
                  }
                />
              </label>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAskOpen(false)}
                className="rounded-xl border border-[#E2DDD0] px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                {isKn ? 'ರದ್ದುಮಾಡಿ' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#14452F] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                {isKn ? 'ಪ್ರಶ್ನೆ ಪ್ರಕಟಿಸಿ' : 'Post Question'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
