import { neon } from '@neondatabase/serverless';
import { Lock } from 'lucide-react';
import { isAdminAuthenticated } from '@lib/admin-auth';
import { loginAdmin } from './actions';
import { AdminBillingClient, StoreBillingRow } from './adminBillingClient';

const sql = neon(process.env.DATABASE_URL!);

export const dynamic = 'force-dynamic';

export default async function AdminAssinaturasPage() {
  if (!(await isAdminAuthenticated())) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <form
          action={async (formData) => {
            'use server';
            await loginAdmin(formData);
          }}
          className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-md border border-slate-200 space-y-5"
        >
          <div className="flex flex-col items-center text-center">
            <div className="rounded-full bg-slate-900 p-3 text-white">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="mt-3 text-lg font-bold text-slate-900">Acesso Restrito</h1>
            <p className="text-xs text-slate-500">Controle de Planos — Lojas Jardim Brasil</p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Senha de Administrador
            </label>
            <input
              type="password"
              name="password"
              required
              placeholder="••••••••"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Entrar
          </button>
        </form>
      </div>
    );
  }

  // DISTINCT ON (s.id) fetches the most recent banner for each store
  const rows = (await sql`
    SELECT DISTINCT ON (s.id)
      s.id,
      s.nome_loja,
      s.grupo,
      s.catalog_expires_at,
      s.admin_notes,
      hb.id AS banner_id,
      hb.expires_at AS banner_expires_at
    FROM stores s
    LEFT JOIN hero_banners hb ON hb.store_id = s.id
    ORDER BY s.id, hb.expires_at DESC NULLS LAST
  `) as StoreBillingRow[];

  // Sort alphabetically by store name in JS
  rows.sort((a, b) => a.nome_loja.localeCompare(b.nome_loja, 'pt-BR'));

  return <AdminBillingClient stores={rows} />;
}