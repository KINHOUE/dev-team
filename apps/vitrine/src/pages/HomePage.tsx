import { useEffect } from 'react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { MobileCta } from '../components/layout/MobileCta';
import { Hero } from '../components/sections/Hero';
import { Reassurance } from '../components/sections/Reassurance';
import { Collection } from '../components/sections/Collection';
import { Boutique } from '../components/sections/Boutique';
import { Avis } from '../components/sections/Avis';
import { Faq } from '../components/sections/Faq';
import { identity } from '../content/site';

/** Accueil one-page : hero, réassurance, collection, boutique, avis, FAQ. */
export function HomePage() {
  useEffect(() => {
    document.title = `${identity.brand} — Chaussures pour toute la famille à Abidjan`;
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-text">
      <Header />
      <main id="contenu" className="flex-1">
        <Hero />
        <Reassurance />
        <Collection />
        <Boutique />
        <Avis />
        <Faq />
      </main>
      <MobileCta />
      <Footer />
    </div>
  );
}
