import * as React from 'react';
import { AdminLayout } from '@/components/admin/admin-layout';

export const metadata = {
  title: 'Admin Dashboard | CREA SHOP',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <AdminLayout>{children}</AdminLayout>;
}
