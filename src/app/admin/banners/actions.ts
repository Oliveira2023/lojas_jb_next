'use server';

import { del } from '@vercel/blob';
import { neon } from '@neondatabase/serverless';
import { revalidatePath } from 'next/cache';
import { requireAdminAuth } from '@lib/admin-auth';

const sql = neon(process.env.DATABASE_URL!);

export interface CreateBannerInput {
  storeId: number;
  title: string;
  description?: string | null;
  imageUrl: string;
  linkUrl?: string | null;
}

export async function createHeroBanner(data: CreateBannerInput) {
  await requireAdminAuth();

  if (!data.storeId || !data.title?.trim()) {
    return { success: false, error: 'Selecione a loja, informe o título.' };
  }

  try {
    // Insere sem expires_at (fica NULL = inativo até você liberar +7 dias em /admin/assinaturas)
    await sql`
      INSERT INTO hero_banners (store_id, title, description, image_url, link_url)
      VALUES (
        ${data.storeId},
        ${data.title.trim()},
        ${data.description?.trim() || null},
        ${data.imageUrl?.trim() || null},
        ${data.linkUrl?.trim() || null}
      )
    `;

    revalidatePath('/admin/banners');
    revalidatePath('/admin/assinaturas');
    revalidatePath('/');

    return { success: true };
  } catch (err) {
    console.error('Erro ao inserir banner no banco de dados:', err);
    return { success: false, error: 'Erro ao inserir banner no banco de dados.' };
  }
}

export async function deleteHeroBanner(bannerId: number, imageUrl?: string | null) {
  await requireAdminAuth();

  if (imageUrl) {
    try {
      await del(imageUrl);
    } catch (err) {
      console.error('Erro ao excluir arquivo do Vercel Blob:', err);
      throw err;
    }
  }

  await sql`DELETE FROM hero_banners WHERE id = ${bannerId}`;

  revalidatePath('/admin/banners');
  revalidatePath('/admin/assinaturas');
  revalidatePath('/');
}