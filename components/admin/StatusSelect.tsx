import { LEAD_STATUSES, type LeadStatus } from "@/types/lead";
import { STATUS_BADGE_CLASSES } from "@/components/admin/statusStyles";

interface StatusSelectProps {
  value: LeadStatus;
  disabled: boolean;
  onChange: (status: LeadStatus) => void;
}

export default function StatusSelect({ value, disabled, onChange }: StatusSelectProps) {
  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value as LeadStatus)}
      aria-label="Lead status"
      className={`cursor-pointer rounded-full border-0 px-3 py-1 text-xs font-medium shadow-sm ring-1 ring-inset transition-transform duration-150 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100 ${STATUS_BADGE_CLASSES[value]}`}
    >
      {LEAD_STATUSES.map((status) => (
        <option key={status} value={status}>
          {status}
        </option>
      ))}
    </select>
  );
}
