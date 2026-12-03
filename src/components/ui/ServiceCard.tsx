import Link from 'next/link';
import { ServiceRead_ } from '@/app/api/hooks';

interface ServiceCardProps {
  service: ServiceRead_;
}

export function ServiceCard({ service }: ServiceCardProps) {
  const price = typeof service.price === 'number' ? service.price : Number(service.price);

  return (
    <article className="card p-6 sm:p-8 transition-shadow hover:shadow-md">
      <Link href={`/services/${service.id}`}>
        <h2 className="text-lg font-bold text-slate-900 hover:text-brand-600 transition-colors">
          {service.name}
        </h2>
      </Link>
      {service.description && (
        <p className="mt-2 text-sm text-slate-500 leading-relaxed">
          {service.description}
        </p>
      )}
      <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
        <span className="font-semibold text-slate-900">${price.toFixed(2)}</span>
        <span>·</span>
        <span>{service.duration_minutes} min</span>
      </div>
      <div className="mt-4">
        <Link
          href={`/services/${service.id}`}
          className="inline-flex items-center justify-center gap-2 font-medium rounded-lg bg-transparent-600 text-white px-4 py-2 text-sm hover:bg-transparent-700 transition-colors"
        >
          View details
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
