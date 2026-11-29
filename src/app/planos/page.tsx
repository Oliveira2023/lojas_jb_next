import Link from 'next/link';
import { Check, X, MessageCircle, ArrowLeft, Star } from 'lucide-react';

interface PlanFeature {
  text: string;
  included: boolean;
}

interface Plan {
  id: string;
  name: string;
  subtitle: string;
  price: string;
  period: string;
  highlighted?: boolean;
  badge?: string;
  features: PlanFeature[];
  ctaText: string;
  whatsappMessage: string;
}

const ADMIN_WHATSAPP = '5511963591532'; // Replace with your commercial WhatsApp number

const plans: Plan[] = [
  {
    id: 'gratuito',
    name: 'Plano Vitrine Básica',
    subtitle: 'Presença digital garantida no guia do bairro',
    price: 'Grátis',
    period: 'para sempre',
    features: [
      { text: 'Listagem na página principal das 3 avenidas', included: true },
      { text: 'Foto de fachada (vista da rua)', included: true },
      { text: 'Página exclusiva com endereço, horário e contato', included: true },
      { text: 'Catálogo de produtos e preços', included: false },
      { text: 'Carrinho de pedidos direto no WhatsApp', included: false },
      { text: 'Destaque no banner rotativo da página inicial', included: false },
    ],
    ctaText: 'Já está ativo automaticamente',
    whatsappMessage: 'Olá! Gostaria de atualizar as informações básicas da minha loja no Lojas Jardim Brasil.',
  },
  {
    id: 'loja-pro',
    name: 'Plano Catálogo & Pedidos',
    subtitle: 'Venda mais recebendo pedidos prontos no WhatsApp',
    price: 'R$ 49,90',
    period: '/mês',
    highlighted: true,
    badge: 'Divulge seus produtos',
    features: [
      { text: 'Tudo do Plano Vitrine Básica', included: true },
      { text: 'Cadastro de até 50 produtos com fotos e preços', included: true },
      { text: 'Carrinho de compras integrado na página da loja', included: true },
      { text: 'Cliente envia pedido ou dúvida direto no seu WhatsApp', included: true },
      // { text: 'Selo de Loja Verificada no guia', included: true },
      { text: 'Destaque no banner rotativo da página inicial', included: false },
    ],
    ctaText: 'Quero Vender pelo Guia',
    whatsappMessage: 'Olá! Tenho interesse no *Plano Catálogo & Pedidos (R$ 49,90/mês)* para minha loja no Lojas Jardim Brasil.',
  },
  {
    id: 'destaque-banner',
    name: 'Plano Destaque Banner',
    subtitle: 'Máxima visibilidade para promoções e inaugurações',
    price: 'R$ 25,90',
    period: '/semana',
    badge: 'Apenas 6 Vagas',
    features: [
      // { text: 'Tudo do Plano Catálogo & Pedidos', included: true },
      { text: 'Banner exclusivo no carrossel do topo da página inicial', included: true },
      { text: 'Link direto do banner para sua loja ou oferta', included: true },
      // { text: 'Prioridade nas buscas por categoria', included: true },
      { text: 'Suporte prioritário para atualização de ofertas', included: true },
      { text: 'Relatório mensal de visualizações', included: true },
    ],
    ctaText: 'Reservar Vaga no Banner',
    whatsappMessage: 'Olá! Gostaria de saber se há vaga disponível no *Plano Destaque Banner (R$ 25,90/semana)* no Lojas Jardim Brasil.',
  },
];

export default function PlanosPage() {
  const getWhatsAppUrl = (message: string) => {
    return `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Back navigation */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para o guia de lojas
          </Link>
        </div>

        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Aumente as vendas da sua loja no Jardim Brasil
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Todas as lojas das 3 avenidas já aparecem gratuitamente. Escolha um plano para exibir seus produtos, receber pedidos pelo WhatsApp ou destacar sua marca no topo do site.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="mt-12 grid gap-8 lg:grid-cols-3 lg:items-stretch">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative flex flex-col justify-between rounded-2xl bg-white p-8 shadow-sm transition-all ${
                plan.highlighted
                  ? 'border-2 border-emerald-600 ring-4 ring-emerald-600/10 shadow-xl'
                  : 'border border-slate-200'
              }`}
            >
              {plan.badge && (
                <div
                  className={`absolute -top-3.5 right-6 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
                    plan.highlighted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}
                >
                  {plan.highlighted && <Star className="h-3 w-3 fill-current" />}
                  {plan.badge}
                </div>
              )}

              <div>
                <h2 className="text-xl font-bold text-slate-900">{plan.name}</h2>
                <p className="mt-1 text-sm text-slate-500">{plan.subtitle}</p>

                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold tracking-tight text-slate-900">
                    {plan.price}
                  </span>
                  <span className="text-sm font-medium text-slate-500">{plan.period}</span>
                </div>

                <ul className="mt-8 space-y-4">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-3">
                      {feature.included ? (
                        <Check className="h-5 w-5 shrink-0 text-emerald-600" />
                      ) : (
                        <X className="h-5 w-5 shrink-0 text-slate-300" />
                      )}
                      <span
                        className={`text-sm ${
                          feature.included ? 'text-slate-700' : 'text-slate-400 line-through'
                        }`}
                      >
                        {feature.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100">
                <a
                  href={getWhatsAppUrl(plan.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                    plan.highlighted
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                      : plan.id === 'gratuito'
                      ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  <MessageCircle className="h-4 w-4" />
                  {plan.ctaText}
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Footer note */}
        <div className="mt-12 rounded-xl bg-white p-6 text-center border border-slate-200">
          <p className="text-sm text-slate-600">
            <strong>Sem fidelidade:</strong> Você pode cancelar ou alterar seu plano a qualquer momento. O pagamento é feito via PIX ou boleto mensal após a ativação dos seus produtos.
          </p>
        </div>
      </div>
    </div>
  );
}