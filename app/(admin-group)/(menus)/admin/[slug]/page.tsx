import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { ROLE_NAV, T_AdminRole, T_MenuSlug, findSection } from '@/lib/navigation';
import AdminSectionLayout from '@/components/(admin-group)/layouts/AdminSectionLayout';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const section = findSection(slug);

  if (!section) {
    return { title: 'Page Not Found' };
  }

  return {
    title: `${section.title}`,
    description: section.description,
  };
}

const AdminSectionPage = async ({ params }: Props) => {
  const { slug } = await params;
  const session = await getServerSession(authOptions);
  const role = session?.user.role;
  const section = findSection(slug);
  
  if (!section) {
    notFound();
  }
  
  if (role !== "SUPERADMIN" && !ROLE_NAV[role!].includes(slug as T_MenuSlug)) {
    redirect("/admin");
  }
  
  return (
    <AdminSectionLayout section={section}/>
  );
}

export default AdminSectionPage;