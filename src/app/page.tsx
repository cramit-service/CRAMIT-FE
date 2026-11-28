// src/app/page.tsx
import { LandingHeader } from '@/features/landing/components/LandingHeader';
import { HeroSection } from '@/features/landing/components/HeroSection';
import { WhySection } from '@/features/landing/components/WhySection';
import { Chapters } from '@/features/landing/components/Chapters';
import { FinalCtaSection } from '@/features/landing/components/FinalCtaSection';
import { Logo } from '@/shared/ui/Logo';
import { RedirectIfSignedIn } from '@/features/auth/components/RedirectIfSignedIn';

export default function LandingPage() {
  return (
    <>
      <RedirectIfSignedIn />
      <LandingHeader />
      <main>
        <HeroSection />
        <WhySection />
        <Chapters />
        <FinalCtaSection />
      </main>
      <footer className="text-label mx-auto flex max-w-[1200px] items-center justify-between border-t border-gray-100 px-4 py-8 text-gray-500">
        <Logo height={14} />
        <span>© 2026 Cramit</span>
      </footer>
    </>
  );
}
