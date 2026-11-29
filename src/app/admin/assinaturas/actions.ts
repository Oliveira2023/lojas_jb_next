'use server';

import { neon } from '@neondatabase/serverless';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import  { ADMIN_COOKIE_NAME, requireAdminAuth }  from '@lib/admin-auth';

const sql = neon(process.env.DATABASE_URL!);

export async function loginAdmin(formData: FormData) {
  const password = formData.get('password') as string;

  if (password === process.env.ADMIN_PASSWORD) {
    const cookieStore = await cookies();
    cookieStore.set(ADMIN_COOKIE_NAME, 'authenticated', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });
    return { success: true };
  }

  return { success: false, error: 'Senha incorreta' };
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  revalidatePath('/admin/assinaturas');
}

export async function addDaysToPlan(
  storeId: number,
  planType: 'catalog' | 'banner',
  days: number,
  bannerId?: number | null
) {
  await requireAdminAuth();

  if (planType === 'catalog') {
    await sql`
      UPDATE stores
      SET catalog_expires_at = GREATEST(COALESCE(catalog_expires_at, NOW()), NOW()) + (${days} || ' days')::INTERVAL
      WHERE id = ${storeId}
    `;
  } else if (bannerId) {
    await sql`
      UPDATE hero_banners
      SET expires_at = GREATEST(expires_at, NOW()) + (${days} || ' days')::INTERVAL
      WHERE id = ${bannerId}
    `;
  }

  revalidatePath('/admin/assinaturas');
  revalidatePath('/admin/banners');
  revalidatePath('/');
}

export async function revokePlan(
  storeId: number,
  planType: 'catalog' | 'banner',
  bannerId?: number | null
) {
  await requireAdminAuth();

  if (planType === 'catalog') {
    await sql`UPDATE stores SET catalog_expires_at = NULL WHERE id = ${storeId}`;
  } else if (bannerId) {
    // Sets expiration to past so artwork stays in history without appearing on home
    await sql`UPDATE hero_banners SET expires_at = NOW() - INTERVAL '1 minute' WHERE id = ${bannerId}`;
  }

  revalidatePath('/admin/assinaturas');
  revalidatePath('/admin/banners');
  revalidatePath('/');
}

export async function updateStoreBillingDetails(
  storeId: number,
  bannerId: number | null,
  catalogDate: string,
  bannerDate: string,
  notes: string
) {
  await requireAdminAuth();

  const catalogValue = catalogDate
    ? new Date(`${catalogDate}T23:59:59-03:00`).toISOString()
    : null;

  await sql`
    UPDATE stores
    SET 
      catalog_expires_at = ${catalogValue},
      admin_notes = ${notes || null}
    WHERE id = ${storeId}
  `;

  if (bannerId && bannerDate) {
    const bannerValue = new Date(`${bannerDate}T23:59:59-03:00`).toISOString();
    await sql`
      UPDATE hero_banners
      SET expires_at = ${bannerValue}
      WHERE id = ${bannerId}
    `;
  }

  revalidatePath('/admin/assinaturas');
  revalidatePath('/admin/banners');
  revalidatePath('/');
}