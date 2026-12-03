import { BookingRead_ } from '@/app/api/hooks';

interface BookingCardProps {
  booking: BookingRead_;
}

export function BookingCard({ booking }: BookingCardProps) {
  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const statusClass = `status-${booking.status.toLowerCase()}` as const;

  return (
    <article className="card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-base font-bold text-slate-900">{booking.service_name}</h2>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
            booking.status === 'PENDING'
              ? 'bg-amber-50 text-amber-700 border border-amber-200'
              : booking.status === 'CONFIRMED' || booking.status === 'IN_PROGRESS'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : booking.status === 'COMPLETED'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-slate-100 text-slate-500 border border-slate-200'
          }`}
        >
          {booking.status}
        </span>
      </div>

      <p className="mt-3 text-sm text-slate-500 leading-relaxed">
        {formatDate(booking.scheduled_at)}
        {booking.notes && <span className="text-slate-400"> · {booking.notes}</span>}
      </p>

      <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
        <span className="font-semibold text-slate-900">
          ${typeof booking.price === 'number' ? booking.price : Number(booking.price).toFixed(2)}
        </span>
        <span>·</span>
        <span>{booking.duration_minutes} min</span>
      </div>
    </article>
  );
}
