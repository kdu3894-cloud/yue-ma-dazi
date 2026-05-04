import AdminGuard from '@/components/AdminGuard';
import AdminSidebar from './AdminSidebar';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <div className="flex min-h-[calc(100vh-3.5rem)]">
        <AdminSidebar />
        <main className="flex-1 p-4 sm:p-6 pb-20 sm:pb-6 bg-gray-50 overflow-x-auto">
          {children}
        </main>
      </div>
    </AdminGuard>
  );
}
