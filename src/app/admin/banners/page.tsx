import { redirect } from 'next/navigation';
import { neon } from '@neondatabase/serverless';
import { isAdminAuthenticated } from '@lib/admin-auth';
import { BannerUploadClient, BannerItem } from './bannerUploadClient';

const sql = neon(process.env.DATABASE_URL!);

export const dynamic = 'force-dynamic';

export default async function AdminBannersPage() {
  if (!(await isAdminAuthenticated())) {
    redirect('/admin/assinaturas');
  }

  const stores = (await sql`
    SELECT id, nome_loja FROM stores ORDER BY nome_loja ASC
  `) as { id: number; nome_loja: string }[];

  const banners = (await sql`
    SELECT 
      hb.id,
      hb.store_id,
      s.nome_loja AS store_name,
      hb.title,
      hb.description,
      hb.image_url,
      hb.link_url,
      hb.expires_at
    FROM hero_banners hb
    JOIN stores s ON s.id = hb.store_id
    ORDER BY hb.expires_at DESC
  `) as BannerItem[];

  return <BannerUploadClient banners={banners} stores={stores} />;
}