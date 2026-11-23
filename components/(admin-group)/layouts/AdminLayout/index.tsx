import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import AdminLayoutProvider from "./Provider";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

const AdminLayout = async ({children}: {children: React.ReactNode}) => {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect("/auth/login");
  }

  const user = session.user;
  
  return (
    <AdminLayoutProvider user={user}>
      {children}
    </AdminLayoutProvider>
  );
}

export default AdminLayout