import React from 'react';
import {
  CheckCircle2,
  Clock,
  Wrench,
  Archive,
  AlertCircle,
  Minus,
} from 'lucide-react';
import { TicketPriority, TicketStatus, UserRole } from '../types';

export const StatusLabel: React.FC<{ status: TicketStatus }> = ({ status }) => {
  if (status === 'Open') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Open</span>
      </span>
    );
  }
  if (status === 'In Progress') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A5F] whitespace-nowrap">
        <Wrench className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>In Progress</span>
      </span>
    );
  }
  if (status === 'Resolved') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Resolved</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 whitespace-nowrap">
      <Archive className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Closed</span>
    </span>
  );
};

export const PriorityLabel: React.FC<{ priority: TicketPriority }> = ({ priority }) => {
  if (priority === 'Urgent') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 whitespace-nowrap">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Urgent</span>
      </span>
    );
  }
  if (priority === 'High') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 whitespace-nowrap">
        <span>High</span>
      </span>
    );
  }
  if (priority === 'Medium') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 whitespace-nowrap">
        <span>Medium</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 whitespace-nowrap">
      <Minus className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>Low</span>
    </span>
  );
};

export const RoleLabel: React.FC<{ role: UserRole }> = ({ role }) => {
  const map: Record<UserRole, { text: string; cls: string }> = {
    user: { text: 'User', cls: 'text-slate-700 font-medium' },
    helpdesk: { text: 'Helpdesk', cls: 'text-[#1E3A5F] font-semibold' },
    admin: { text: 'Admin', cls: 'text-slate-900 font-semibold' },
  };
  return <span className={`text-xs whitespace-nowrap ${map[role].cls}`}>{map[role].text}</span>;
};
