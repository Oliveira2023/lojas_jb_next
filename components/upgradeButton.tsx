import Link from 'next/link';
import { Store, Sparkles } from 'lucide-react'; // Optional: npm install lucide-react

export function UpgradeButton() {
  return (
    <Link
      href="/planos"
      className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-sm transition-all hover:bg-amber-400 hover:shadow-md active:scale-95"
    >
      <Store className="h-4 w-4" />
      <span>Sou Lojista: Divulgar Minha Loja</span>
      <Sparkles className="h-4 w-4 text-slate-900" />
    </Link>
  );
}