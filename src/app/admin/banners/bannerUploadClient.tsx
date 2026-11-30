'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Upload, Trash2, ArrowLeft, Image as ImageIcon, ExternalLink, X } from 'lucide-react';
import { createHeroBanner, deleteHeroBanner } from './actions';
import { blob } from 'stream/consumers';

export interface BannerItem {
  id: number;
  store_id: number;
  store_name: string;
  title: string;
  description?: string | null;
  image_url?: string | null;
  link_url: string | null;
  expires_at: string;
}

interface StoreOption {
  id: number;
  nome_loja: string;
}

export function BannerUploadClient({
  banners,
  stores,
}: {
  banners: BannerItem[];
  stores: StoreOption[];
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const now = new Date();
  const activeCount = banners.filter((b) => new Date(b.expires_at) > now).length;

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [hasFile, setHasFile] = useState(false);

  const handleClearFile = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setHasFile(false);
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = e.currentTarget;
    const formData = new FormData(form);
    const storeId = Number(formData.get('store_id'));
    const title = String(formData.get('title') ?? '').trim();
    const description = String(formData.get('description') ?? '').trim();
    const linkUrl = String(formData.get('link_url') ?? '').trim();
    const existingUrl = String(formData.get('image_url') ?? '').trim();
    const selectedFile = formData.get('image');
    const file = selectedFile instanceof File && selectedFile.size > 0 ? selectedFile : null;

    console.log('Form Data:', { storeId, title, description, linkUrl, existingUrl, file });

    const hasDbInput = Boolean(
      storeId > 0 || title || description || linkUrl || existingUrl
    );
    const canSaveToDb = storeId > 0 && title.length > 0;

    if (!file && !hasDbInput) {
      setError('Select a file or enter banner information.');
      return;
    }
    if (hasDbInput && !canSaveToDb) {
      setError('To save information, select a store and enter a title.');
      return;
    }
    try {
      let finalImageUrl = existingUrl;
      if (file) {
        const params = new URLSearchParams({ filename: file.name, folder: 'banners' });
        const response = await fetch(
          `/api/avatar/upload?${params.toString()}`,
          {
            method: 'POST',
            body: file,
          },
        );
        const result: { url?: string; error?: string } = await response.json();
        if (!response.ok) {
          console.log('Erro ao enviar arquivo para o Vercel Blob no bannerUploadClient:', response.statusText);  
            throw new Error(result.error ?? 'Erro ao enviar imagem para o Blob');         
        }
        if (!result.url) {
          throw new Error('O upload não retornou a URL da imagem.');
        }
          finalImageUrl = result.url;
          handleClearFile();
      }

      // Grava no Neon (sem data de expiração; você ativa +7 dias em /admin/assinaturas)
      if (canSaveToDb) {
      const result = await createHeroBanner({
        storeId,
        title,
        description,
        imageUrl: finalImageUrl,
        linkUrl,
      });

      if (!result?.success) {
        setError(result?.error || 'Erro ao enviar banner');
      } else {
        form.reset();        
      }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro inesperado.')
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/admin/assinaturas"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 mb-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Voltar para Controle de Assinaturas
            </Link>
            <h1 className="text-2xl font-bold text-slate-900">
              Upload de Banners — Carrossel Hero
            </h1>
            <p className="text-sm text-slate-600">
              Envie a arte promocional para o Vercel Blob. Banners ativos no momento:{' '}
              <strong>{activeCount} / 6</strong>
            </p>
          </div>
        </div>

        {/* Upload Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-xl bg-white p-6 shadow-sm border border-slate-200 space-y-4"
        >
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700 flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-amber-500" />
            Novo Banner Promocional
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Loja *</label>
              <select
                name="store_id"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="">Selecione a loja...</option>
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nome_loja}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Título / Campanha *
              </label>
              <input
                type="text"
                name="title"
                placeholder="Ex: Ofertas de Fim de Semana"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Descrição (opcional)
              </label>
              <input
                type="text"
                name="description"
                placeholder="Ex: Aproveite as ofertas de fim de semana em todas as lojas do Jardim Brasil!"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Link de Destino (opcional)
              </label>
              <input
                type="text"
                name="link_url"
                placeholder="Ex: /page_loja?loja=11"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                URL da imagem
              </label>
              <input
                type="text"
                name="image_url"
                placeholder="Ex: https://example.com/banner.jpg"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className=''>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Arquivo de Imagem (1280x844px recomendado) *
            </label>
            <div className='flex'>
              <input
                ref={fileInputRef}
                type="file"
                name="image"
                accept="image/*"
                onChange={(e) => setHasFile(Boolean(e.target.files?.length))}
                className="w-full rounded-lg border border-dashed border-slate-300 p-3 text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-amber-500 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-slate-950 hover:file:bg-amber-400"
              />
              {hasFile && (
                <button
                  type="button"
                  onClick={handleClearFile}
                  title="Limpar arquivo selecionado"
                  className="mt-2 inline-flex items-center gap-2 rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-600"
                >
                  <X className="h-4 w-4" />
                  Limpar
                </button>
              )}
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              {loading ? 'Enviando para o Blob...' : 'Salvar Banner'}
            </button>
          </div>
        </form>

        {/* Gallery of Uploaded Banners */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {banners.map((banner) => {
            const isActive = new Date(banner.expires_at) > now;
            return (
              <div
                key={banner.id}
                className="overflow-hidden rounded-xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-32 w-full bg-slate-100">
                    <img
                      src={banner.image_url ?? undefined}
                      alt={banner.title}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className={`absolute top-2 right-2 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        isActive ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                      }`}
                    >
                      {isActive
                        ? `Até ${new Date(banner.expires_at).toLocaleDateString('pt-BR')}`
                        : 'Expirado'}
                    </span>
                  </div>

                  <div className="p-4">
                    <p className="text-xs font-semibold text-amber-700">{banner.store_name}</p>
                    <h3 className="font-bold text-slate-900 text-sm">{banner.title}</h3>
                    {banner.link_url && (
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-400">
                        <ExternalLink className="h-3 w-3" /> {banner.link_url}
                      </p>
                    )}
                  </div>
                </div>

                <div className="border-t border-slate-100 px-4 py-2.5 flex justify-end">
                  <button
                    onClick={() => {
                      if (confirm('Excluir este banner e apagar a imagem do Vercel Blob?')) {
                        deleteHeroBanner(banner.id, banner.image_url);
                      }
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-800"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remover
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}