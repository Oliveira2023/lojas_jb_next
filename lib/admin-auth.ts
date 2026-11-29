import { cookies } from 'next/headers';

export const ADMIN_COOKIE_NAME = 'ljb_admin_auth';

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_COOKIE_NAME)?.value === 'authenticated';
}

export async function requireAdminAuth(): Promise<void> {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    throw new Error('Não autorizado');
  }
}