import { ArrowLeft, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, IconButton } from '../../../components/ui';
import { useAppStore } from '../../../store/useAppStore';

export function AdminScreen() {
  const navigate = useNavigate();
  const reports = useAppStore((s) => s.reports);
  const resolveReport = useAppStore((s) => s.resolveReport);
  const showToast = useAppStore((s) => s.showToast);

  return (
    <div className="flex flex-col gap-4 p-4 pb-8">
      <div className="flex items-center gap-3">
        <IconButton aria-label="Back" onClick={() => navigate(-1)}>
          <ArrowLeft size={20} />
        </IconButton>
        <h1 className="font-heading font-extrabold text-[22px]">
          Admin Moderation
        </h1>
      </div>

      <div className="bg-[var(--surface)] rounded-[16px] p-4 border border-[var(--border)]">
        <h2 className="font-heading font-extrabold text-[17px] mb-2">
          Pending Vet &amp; Seller Approvals
        </h2>
        <div className="flex items-center justify-between py-2 border-t border-[var(--border)]">
          <div>
            <div className="font-semibold text-[14px]">
              Dr. M. Sen (Reg: WBVC-5104)
            </div>
            <div className="text-[12px] text-[var(--muted)]">
              Vet clinic application · Behala, Kolkata
            </div>
          </div>
          <Button
            variant="teal"
            onClick={() => showToast('Vet verified & approved', 'success')}
          >
            Approve
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <h2 className="font-heading font-extrabold text-[17px]">
          Content &amp; Alert Reports ({reports.length})
        </h2>
        {reports.map((r) => (
          <div
            key={r.id}
            className="bg-[var(--surface)] rounded-[16px] p-4 border border-[var(--border)] flex flex-col gap-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-bold uppercase text-[var(--alert)] flex items-center gap-1">
                <ShieldAlert size={14} /> {r.targetType} report
              </span>
              <span className="text-[12px] text-[var(--muted)]">
                {r.createdAt}
              </span>
            </div>
            <div className="font-semibold">{r.targetLabel}</div>
            <div className="text-[13px] text-[var(--muted)]">
              Reason: {r.reason} · By @{r.reportedBy}
            </div>
            {r.status === 'pending' ? (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button
                  variant="outline"
                  onClick={() => {
                    resolveReport(r.id);
                    showToast('Report dismissed');
                  }}
                >
                  Dismiss
                </Button>
                <Button
                  variant="alert"
                  onClick={() => {
                    resolveReport(r.id);
                    showToast('Content removed & user warned', 'alert');
                  }}
                >
                  Remove content
                </Button>
              </div>
            ) : (
              <div className="text-[13px] text-[var(--success)] font-semibold flex items-center gap-1">
                <CheckCircle2 size={15} /> Resolved
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

