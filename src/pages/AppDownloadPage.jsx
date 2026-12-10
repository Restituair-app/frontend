import { Link } from 'react-router-dom';

import { appLogo } from '@/brandAssets';
import AppStoreLinks from '@/components/AppStoreLinks';
import overview from '@/assets/app-resumo.jpg';
import categories from '@/assets/app-categorias.jpg';

export default function AppDownloadPage() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#f8fbf9] text-[#10213b]">
      <header className="mx-auto max-w-6xl px-6 py-6">
        <Link to="/LandingPage" aria-label="Restitua, voltar ao site">
          <img src={appLogo} alt="Restitua" className="h-14 w-auto object-contain" />
        </Link>
      </header>
      <main className="mx-auto grid max-w-6xl items-center gap-8 px-6 pb-12 pt-6 md:grid-cols-2 md:gap-12 md:py-14">
        <div>
          <h1 className="max-w-lg text-[clamp(2.5rem,5vw,4.5rem)] font-medium leading-[1.04] tracking-tight">
            Seu Imposto de Renda <span className="text-[#087b59]">na palma da mão.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-slate-600">
            Organize suas notas fiscais e acompanhe suas despesas dedutíveis pelo celular.
          </p>
          <div className="mt-7 max-w-sm">
            <p className="mb-3 text-sm font-semibold">Baixe gratuitamente</p>
            <AppStoreLinks />
          </div>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-[510px] bg-[radial-gradient(ellipse_at_center,#b6e1cb_0%,transparent_69%)]">
          <img src={categories} width={554} height={1200} alt="Categorias de despesas no Restitua" className="absolute left-[46%] top-[4%] w-[42%] rotate-[14deg] rounded-[1.5rem] border-[5px] border-[#243044] bg-[#101726] shadow-2xl sm:rounded-[2rem]" />
          <img src={overview} width={554} height={1200} alt="Resumo anual de despesas no Restitua" className="absolute left-[12%] top-[5%] w-[43%] -rotate-[12deg] rounded-[1.5rem] border-[5px] border-[#152238] bg-[#101726] shadow-2xl sm:rounded-[2rem]" />
        </div>
      </main>
    </div>
  );
}
