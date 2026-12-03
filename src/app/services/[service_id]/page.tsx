'use client';

import { useParams } from 'next/navigation';
import { useGetService } from '@/app/api/hooks';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';

export default function ServiceDetailsPage() {
  const params = useParams<{ service_id: string }>() ?? { service_id: '' };
  const { data, error, status, setServiceId } = useGetService();

  if (typeof window !== 'undefined') {
    setServiceId(params.service_id);
  }

  if (status === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Spinner />
        <p className="mt-4 text-sm text-slate-500">Loading service...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto text-center animate-slide-up">
        <p className="text-sm text-scarlet-700">Failed to load service: {error}</p>
        <Button
          variant="secondary"
          className="mt-4"
          onClick={() => setServiceId('')}
        >
          Back
        </Button>
      </div>
    );
  }

  if (!data) {
    if (typeof window !== 'undefined') {
      window.location.replace('/services');
    }
    return null;
  }

  const price = typeof data.price === 'number' ? data.price : Number(data.price);

  return (
    <div className="max-w-3xl mx-auto animate-slide-up">
      <Button
        variant="ghost"
        className="mb-6 text-sm text-slate-500 hover:text-slate-800"
        onClick={() => setServiceId('')}
      >
        ← Back to services
      </Button>

      <article className="card p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {data.name}
        </h1>

        {data.description && (
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            {data.description}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-500">
          <span className="font-semibold text-slate-900">
            ${price.toFixed(2)}
          </span>
          <span aria-hidden="true">·</span>
          <span>{data.duration_minutes} min</span>
          <span className="ml-2 inline-flex items-center gap-1.5 text-xs font-medium">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                data.is_active
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-slate-100 text-slate-500 border border-slate-200'
              }`}
            >
              <span
                className={`inline-block w-1.5 h-1.5 rounded-full ${
                  data.is_active ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
                aria-hidden="true"
              />
              {data.is_active ? 'Active' : 'Inactive'}
            </span>
          </span>
        </div>
      </article>

      <div className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
        <Button as="a" href="/services" className="flex-1 btn btn-primary">
          ← Back to services
        </Button>
        <Button
          as="a"
          href={`/bookings/new?service_id=${data.id}`}
          className="flex-1 btn btn-secondary"
        >
          Book now
        </Button>
      </div>
    </div>
  );
}
