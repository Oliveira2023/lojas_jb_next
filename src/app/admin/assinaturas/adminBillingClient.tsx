'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  ShoppingBag,
  Megaphone,
  Plus,
  XCircle,
  Edit3,
  Check,
  LogOut,
  AlertTriangle,
  Upload,
} from 'lucide-react';
import {
  addDaysToPlan,
  revokePlan,
  updateStoreBillingDetails,
  logoutAdmin,
} from './actions';

export interface StoreBillingRow {
  id: number;
  nome_loja: string;
  grupo?: string | null;
  catalog_expires_at: string | null;
  admin_notes: string | null;
  banner_id: number | null;
  banner_expires_at: string | null;
}

type StatusFilter = 'all' | 'active' | 'expired' | 'banner_active' | 'free';

export function AdminBillingClient({ stores }: { stores: StoreBillingRow[] }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Manual edit form states
  const [editCatalogDate, setEditCatalogDate] = useState('');
  const [editBannerDate, setEditBannerDate] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const now = new Date();

  const isFuture = (dateStr: string | null) => {
    if (!dateStr) return false;
    return new Date(dateStr) > now;
  };

  const isPast = (dateStr: string | null) => {
    if (!dateStr) return false;
    return new Date(dateStr) <= now;
  };

  // Summary metrics
  const stats = useMemo(() => {
    const activeCatalogs = stores.filter((s) => isFuture(s.catalog_expires_at)).length;
    const activeBanners = stores.filter((s) => isFuture(s.banner_expires_at)).length;
    const expiredAny = stores.filter(
      (s) =>
        (isPast(s.catalog_expires_at) && !isFuture(s.catalog_expires_at)) ||
        (isPast(s.banner_expires_at) && !isFuture(s.banner_expires_at))
    ).length;

    return { activeCatalogs, activeBanners, expiredAny };
  }, [stores]);

  // Combined search + status filter
  const filteredStores = useMemo(() => {
    return stores.filter((store) => {
      const matchesSearch =
        store.nome_loja.toLowerCase().includes(search.toLowerCase()) ||
        (store.grupo && store.grupo.toLowerCase().includes(search.toLowerCase())) ||
        (store.admin_notes && store.admin_notes.toLowerCase().includes(search.toLowerCase()));

      if (!matchesSearch) return false;

      const catActive = isFuture(store.catalog_expires_at);
      const banActive = isFuture(store.banner_expires_at);
      const catExpired = isPast(store.catalog_expires_at);
      const banExpired = isPast(store.banner_expires_at);

      switch (filter) {
        case 'active':
          return catActive || banActive;
        case 'banner_active':
          return banActive;
        case 'expired':
          return (!catActive && catExpired) || (!banActive && banExpired);
        case 'free':
          return !catActive && !banActive;
        default:
          return true;
      }
    });
  }, [stores, search, filter]);

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('pt-BR');
  };

  const toInputDate = (dateStr: string | null) => {
    if (!dateStr) return '';
    return new Date(dateStr).toISOString().split('T')[0];
  };

  const handleQuickAdd = async (
    storeId: number,
    planType: 'catalog' | 'banner',
    days: number,
    bannerId?: number | null
  ) => {
    setLoadingId(storeId);
    try {
      await addDaysToPlan(storeId, planType, days, bannerId);
    } finally {
      setLoadingId(null);
    }
  };

  const handleRevoke = async (
    storeId: number,
    planType: 'catalog' | 'banner',
    bannerId?: number | null
  ) => {
    if (!confirm('Remover acesso deste plano imediatamente?')) return;
    setLoadingId(storeId);
    try {
      await revokePlan(storeId, planType, bannerId);
    } finally {
      setLoadingId(null);
    }
  };

  const startEditing = (store: StoreBillingRow) => {
    setEditingId(store.id);
    setEditCatalogDate(toInputDate(store.catalog_expires_at));
    setEditBannerDate(toInputDate(store.banner_expires_at));
    setEditNotes(store.admin_notes || '');
  };

  const saveEditing = async (store: StoreBillingRow) => {
    setLoadingId(store.id);
    try {
      await updateStoreBillingDetails(
        store.id,
        store.banner_id,
        editCatalogDate,
        editBannerDate,
        editNotes
      );
      setEditingId(null);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Controle de Assinaturas — Lojas Jardim Brasil
            </h1>
            <p className="text-sm text-slate-600">
              Gerencie vencimentos do Catálogo Mensal (R$ 49,90) e Banner Semanal (R$ 25,90)
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/banners"
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-3.5 py-2 text-sm font-semibold text-slate-950 shadow-sm hover:bg-amber-400 transition-colors"
            >
              <Megaphone className="h-4 w-4" />
              Gerenciar Imagens de Banner
            </Link>

            <form action={logoutAdmin}>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" />
                Sair
              </button>
            </form>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-5 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Catálogos Ativos</span>
              <ShoppingBag className="h-5 w-5 text-emerald-600" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{stats.activeCatalogs}</p>
            <p className="mt-1 text-xs text-slate-500">
              Receita mensal estimada: R$ {(stats.activeCatalogs * 49.9).toFixed(2).replace('.', ',')}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Banners Ativos (Limite 6)</span>
              <Megaphone className="h-5 w-5 text-amber-500" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {stats.activeBanners} <span className="text-base font-normal text-slate-400">/ 6</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {stats.activeBanners >= 6
                ? 'Carrossel lotado esta semana!'
                : `${6 - stats.activeBanners} vagas disponíveis no carrossel`}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Planos Expirados</span>
              <AlertTriangle className="h-5 w-5 text-rose-500" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{stats.expiredAny}</p>
            <p className="mt-1 text-xs text-slate-500">Lojas para cobrar renovação</p>
          </div>
        </div>

        {/* Search & Status Filter Bar */}
        <div className="flex flex-col gap-4 rounded-xl bg-white p-4 shadow-sm border border-slate-200 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar loja, avenida ou observação..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-300 pl-9 pr-4 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: 'all', label: 'Todas' },
                { key: 'active', label: 'Ativos' },
                { key: 'banner_active', label: 'No Banner' },
                { key: 'expired', label: 'Expirados' },
                { key: 'free', label: 'Gratuitos' },
              ] as { key: StatusFilter; label: string }[]
            ).map((btn) => (
              <button
                key={btn.key}
                onClick={() => setFilter(btn.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  filter === btn.key
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stores Table */}
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Loja / Avenida</th>
                <th className="px-4 py-3">Catálogo (R$ 49,90)</th>
                <th className="px-4 py-3">Banner (R$ 25,90)</th>
                <th className="px-4 py-3">Observações</th>
                <th className="px-4 py-3 text-right">Editar Datas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredStores.map((store) => {
                const catActive = isFuture(store.catalog_expires_at);
                const catExpired = isPast(store.catalog_expires_at);
                const banActive = isFuture(store.banner_expires_at);
                const banExpired = isPast(store.banner_expires_at);
                const isEditing = editingId === store.id;
                const isBusy = loadingId === store.id;

                return (
                  <tr key={store.id} className="hover:bg-slate-50">
                    {/* Column 1: Store */}
                    <td className="px-4 py-4">
                      <div className="font-semibold text-slate-900">{store.nome_loja}</div>
                      {store.grupo && (
                        <div className="text-xs text-slate-500">{store.grupo}</div>
                      )}
                    </td>

                    {/* Column 2: Catalog */}
                    <td className="px-4 py-4">
                      {isEditing ? (
                        <input
                          type="date"
                          value={editCatalogDate}
                          onChange={(e) => setEditCatalogDate(e.target.value)}
                          className="rounded border border-slate-300 px-2 py-1 text-xs"
                        />
                      ) : (
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                                catActive
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : catExpired
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {catActive
                                ? `Ativo até ${formatDate(store.catalog_expires_at)}`
                                : catExpired
                                ? `Expirou ${formatDate(store.catalog_expires_at)}`
                                : 'Inativo'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              disabled={isBusy}
                              onClick={() => handleQuickAdd(store.id, 'catalog', 30)}
                              className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-1 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <Plus className="h-3 w-3" /> 30 dias
                            </button>
                            {(catActive || catExpired) && (
                              <button
                                disabled={isBusy}
                                onClick={() => handleRevoke(store.id, 'catalog')}
                                title="Limpar acesso"
                                className="text-slate-400 hover:text-rose-600"
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </td>

                    {/* Coluna 3: Banner */}
                    <td className="px-4 py-4">
                      {isEditing ? (
                        <input
                          type="date"
                          value={editBannerDate}
                          onChange={(e) => setEditBannerDate(e.target.value)}
                          className="rounded border border-slate-300 px-2 py-1 text-xs"
                        />
                      ) : (
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                                banActive
                                  ? 'bg-amber-100 text-amber-800'
                                  : banExpired
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {banActive
                                ? `Ativo até ${formatDate(store.banner_expires_at)}`
                                : banExpired
                                ? `Expirou ${formatDate(store.banner_expires_at)}`
                                : 'Inativo'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              disabled={isBusy}
                              onClick={() => handleQuickAdd(store.id, 'banner', 7)}
                              className="inline-flex items-center gap-1 rounded bg-amber-500 px-2 py-1 text-xs font-medium text-slate-950 hover:bg-amber-400 disabled:opacity-50"
                            >
                              <Plus className="h-3 w-3" /> 7 dias
                            </button>
                            {(banActive || banExpired) && (
                              <button
                                disabled={isBusy}
                                onClick={() => handleRevoke(store.id, 'banner')}
                                title="Remover do banner"
                                className="text-slate-400 hover:text-rose-600"
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </td>

                    {/* Column 4: Notes */}
                    <td className="px-4 py-4 text-xs text-slate-600">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                          placeholder="Ex: PIX pago dia 28"
                          className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                        />
                      ) : (
                        store.admin_notes || <span className="text-slate-400">—</span>
                      )}
                    </td>

                    {/* Column 5: Manual Edit Action */}
                    <td className="px-4 py-4 text-right">
                      {isEditing ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            disabled={isBusy}
                            onClick={() => saveEditing(store)}
                            className="inline-flex items-center gap-1 rounded bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800"
                          >
                            <Check className="h-3.5 w-3.5" /> Salvar
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="text-xs text-slate-500 hover:text-slate-800"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => startEditing(store)}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Ajustar
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}

              {filteredStores.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    Nenhuma loja encontrada com os filtros atuais.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}