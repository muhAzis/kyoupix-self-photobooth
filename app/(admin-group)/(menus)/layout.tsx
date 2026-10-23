import AdminLayoutProvider from "@/components/(admin-group)/layouts/AdminLayout";
import AdminProviders from "./providers";

type AdminLayoutProps = {
  children: React.ReactNode;
};

const AdminLayout = ({ children }: AdminLayoutProps) => {
  return (
    <AdminProviders>
      <AdminLayoutProvider>
        {children}
      </AdminLayoutProvider>
    </AdminProviders>
  );
};

export default AdminLayout;