import React, { useState } from 'react';
import { BadgeCheck, Check, Flag, Trash2, X } from 'lucide-react';
import { communityService } from '../../services/crudService';
import { useResource } from '../../hooks/useResource';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { DataTable } from '../../components/tables/DataTable';
import { formatDate } from '../../utils/formatters';

export function CommunityPage() {
  const { items, loading, error, refresh, updateItem, removeItem } = useResource(communityService, 'Community post');
  const [filter, setFilter] = useState('All');
  const [deleting, setDeleting] = useState(null);

  const filtered = items.filter((q) => {
    if (filter === 'Reported') return q.reported;
    if (filter === 'All') return true;
    return q.status === filter;
  });

  const columns = [
    {
      key: 'question',
      label: 'Question & Answer',
      render: (r) => (
        <div className="max-w-md space-y-1">
          <div className="font-semibold text-[#155B35]">{r.question}</div>
          {r.answer && <div className="text-[11px] text-[#5c6b60]">Ans: {r.answer}</div>}
          <div className="text-[10px] text-[#8c998f]">{r.author} • {r.district} • {formatDate(r.createdAt)}</div>
        </div>
      ),
    },
    {
      key: 'flags',
      label: 'Flags / Verified',
      render: (r) => (
        <div className="flex flex-col gap-1 items-start">
          {r.verifiedAnswer && <Badge tone="fresh"><BadgeCheck className="h-3 w-3" /> Verified Answer</Badge>}
          {r.reported && <Badge tone="danger"><Flag className="h-3 w-3" /> Reported</Badge>}
          {!r.verifiedAnswer && !r.reported && <span className="text-[11px] text-[#8c998f]">—</span>}
        </div>
      ),
    },
    { key: 'status', label: 'Status', render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
    {
      key: 'actions',
      label: 'Actions',
      headerClass: 'text-right',
      className: 'text-right',
      render: (r) => (
        <div className="flex justify-end gap-1">
          {r.status !== 'Approved' && (
            <Button size="sm" variant="ghost" title="Approve" onClick={() => updateItem(r.id, { status: 'Approved', reported: false }, 'Post approved.')}>
              <Check className="h-3.5 w-3.5 text-[#68A832]" />
            </Button>
          )}
          {r.status === 'Pending' && (
            <Button size="sm" variant="ghost" title="Reject" onClick={() => updateItem(r.id, { status: 'Rejected' }, 'Post rejected.')}>
              <X className="h-3.5 w-3.5 text-rose-600" />
            </Button>
          )}
          {r.answer && (
            <Button
              size="sm"
              variant="ghost"
              title="Toggle verified answer"
              onClick={() => updateItem(r.id, { verifiedAnswer: !r.verifiedAnswer }, r.verifiedAnswer ? 'Verification removed.' : 'Answer marked verified.')}
            >
              <BadgeCheck className={`h-3.5 w-3.5 ${r.verifiedAnswer ? 'text-[#155B35]' : 'text-[#8c998f]'}`} />
            </Button>
          )}
          <Button size="sm" variant="ghost" title="Remove post" onClick={() => setDeleting(r)}>
            <Trash2 className="h-3.5 w-3.5 text-rose-600" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Community Q&A Moderation"
        subtitle="Approve or reject questions, verify expert answers, review reported content, and remove inappropriate posts."
        breadcrumb={['Moderation', 'Community Q&A']}
      />

      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        error={error}
        onRetry={refresh}
        searchPlaceholder="Search questions, author or district…"
        searchKeys={['question', 'answer', 'author', 'district']}
        filtersSlot={
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="hm-input w-auto py-1.5 text-xs">
            <option value="All">All Posts</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Reported">Reported</option>
            <option value="Rejected">Rejected</option>
          </select>
        }
      />

      <ConfirmDialog
        open={!!deleting}
        title="Remove Community Post"
        message={`Permanently remove "${deleting?.question}"?`}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => { await removeItem(deleting.id); setDeleting(null); }}
      />
    </div>
  );
}
