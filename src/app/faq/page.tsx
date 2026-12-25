import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, HelpCircle, ShieldCheck, Crown, Feather, CreditCard, Scale } from 'lucide-react';
import { FaqJsonLd, BreadcrumbJsonLd } from '@/components/JsonLd';

const siteUrl = process.env.NEXTAUTH_URL || 'https://press.bittonik.com';

export const metadata: Metadata = {
  title: 'Foire Aux Questions (FAQ)',
  description:
    'Réponses claires sur PressTonik : fonctionnement de la plateforme ouverte, accréditation des journalistes, abonnement VIP USD/HTG, partage 85/15 et paiements via BitTonik Pay-Hub.',
  alternates: {
    canonical: `${siteUrl}/faq`,
  },
  openGraph: {
    title: 'Foire Aux Questions (FAQ) | PressTonik',
    description:
      'Tout savoir sur le fonctionnement, l’accréditation des rédacteurs et les abonnements VIP sur PressTonik.',
    url: `${siteUrl}/faq`,
    type: 'website',
  },
};

const FAQ_ITEMS = [
  {
    question: "Qu'est-ce que PressTonik ?",
    answer:
      "PressTonik (press.bittonik.com) est une plateforme ouverte de journalisme indépendant et d'enquêtes dédiée à Haïti et à sa diaspora. Elle permet aux journalistes, analystes et reporters de publier directement leurs travaux sous leur propre signature ou nom de plume, tout en offrant aux lecteurs des genres éditoriaux clairement identifiés.",
  },
  {
    question: 'Quel est le rôle de Blessed Wing Technology (BWT) ?',
    answer:
      "Blessed Wing Technology (BitTonik) assure l'infrastructure technique, l'hébergement, la sécurité et l'évolution logicielle de PressTonik. BWT agit exclusivement comme opérateur technique et n'interfère pas dans les analyses ou prises de position des journalistes indépendants.",
  },
  {
    question: 'Comment devenir rédacteur ou obtenir le badge Journaliste Vérifié ?',
    answer:
      "Tout utilisateur peut demander un compte rédacteur depuis la page « Demander un compte ». Une fois rédacteur, le badge optionnel « Journaliste Vérifié » peut être demandé via un dossier d'accréditation fondé sur des travaux publiés, une présence publique vérifiable et l'engagement à respecter la Charte Déontologique. Dans le contexte haïtien, aucune pièce d'identité gouvernementale (passeport, CIN) n'est exigée.",
  },
  {
    question: 'Comment sont classés les contenus sur PressTonik ?',
    answer:
      'Chaque publication est étiquetée selon son genre éditorial exact : Actualité, Reportage, Enquête, Analyse, Opinion, Communiqué officiel ou Partenaire/Sponsorisé, afin de ne jamais confondre faits vérifiés, opinions personnelles et communications institutionnelles.',
  },
  {
    question: "Combien coûte l'abonnement PressTonik VIP et quels sont les avantages ?",
    answer:
      "L'abonnement PressTonik VIP est proposé à 4,99 $ USD ou 650 HTG par mois, ou 39,99 $ USD ou 5 200 HTG par an. Il débloque la lecture 100 % sans publicité, l'accès illimité aux enquêtes exclusives VIP, un badge VIP, la synthèse audio et le mode Zen.",
  },
  {
    question: 'Quels moyens de paiement sont acceptés ?',
    answer:
      'Les paiements sont traités publiquement via BitTonik Pay-Hub : MonCash en Gourdes (HTG) en Haïti, ainsi que Carte Bancaire (Visa/Mastercard) et PayPal depuis l’international.',
  },
  {
    question: 'Comment les journalistes sont-ils rémunérés sur PressTonik ?',
    answer:
      "PressTonik applique un modèle équitable : 85 % des dons et soutiens directs des lecteurs reviennent à l'auteur, et 15 % couvrent les frais d'infrastructure et de passerelle technique.",
  },
  {
    question: 'Les utilisateurs non connectés peuvent-ils noter les articles ?',
    answer:
      "Non. Pour garantir l'intégrité des évaluations, seuls les utilisateurs connectés peuvent attribuer une note de 1 à 5 étoiles à un article, et les auteurs ne peuvent pas s'auto-évaluer.",
  },
];

export default function FaqPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 flex-grow w-full space-y-8">
      <FaqJsonLd items={FAQ_ITEMS} />
      <BreadcrumbJsonLd
        items={[
          { name: 'Accueil', url: siteUrl },
          { name: 'FAQ', url: `${siteUrl}/faq` },
        ]}
      />

      <div>
        <Link
          href="/"
          className="inline-flex items-center text-xs font-bold text-slate-500 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Retour à l&apos;accueil
        </Link>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-10 shadow-xl dark:shadow-2xl text-slate-700 dark:text-slate-300 space-y-8">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-600 dark:text-teal-400 text-xs font-black uppercase tracking-widest">
            <HelpCircle className="w-3.5 h-3.5" /> Centre d&apos;information public
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white">
            Foire Aux Questions (FAQ)
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Tout comprendre sur le fonctionnement éditorial, l&apos;accréditation des journalistes, les tarifs VIP et le modèle de rémunération sur PressTonik.
          </p>
        </div>

        <div className="space-y-4">
          {FAQ_ITEMS.map((item, idx) => (
            <section
              key={idx}
              className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2"
            >
              <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                {item.question}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-350 leading-relaxed">
                {item.answer}
              </p>
            </section>
          ))}
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-4 text-xs font-bold">
          <Link href="/a-propos" className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1.5">
            <Feather className="w-3.5 h-3.5" /> À propos de PressTonik
          </Link>
          <Link href="/charte" className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5" /> Charte éditoriale
          </Link>
          <Link href="/abonnement" className="text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5" /> Offres VIP (USD / HTG)
          </Link>
          <Link href="/request-account" className="text-slate-600 dark:text-slate-400 hover:underline flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" /> Demander un compte rédacteur
          </Link>
        </div>
      </div>
    </div>
  );
}
