import type { ReactNode } from 'react';
import { RequireAuth } from '@/components/ui/RequireAuth';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <RequireAuth allowedRoles="ADMIN">{children}</RequireAuth>;
}
