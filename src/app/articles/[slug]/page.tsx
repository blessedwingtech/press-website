import { db } from '@/lib/db';
import { notFound } from 'next/navigation';
import AdSlot from '@/components/AdSlot';
import Link from 'next/link';
import {
  Calendar,
  User,
  ArrowLeft,
  Eye,
  Crown,
  Lock,
  MessageCircle,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import ArticleMedia from '@/components/ArticleMedia';
import RatingSystem from '@/components/RatingSystem';
import ShareButton from '@/components/ShareButton';
import { cookies } from 'next/headers';
import ViewsTrigger from '@/components/ViewsTrigger';
import SupportBox from '@/components/SupportBox';
import ArticleVipToolbar from '@/components/ArticleVipToolbar';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { NewsArticleJsonLd, BreadcrumbJsonLd } from '@/components/JsonLd';
import JournalistNewsletterCard from '@/components/JournalistNewsletterCard';
import ProgressiveArticleContent from '@/components/ProgressiveArticleContent';
import { formatArticleDate } from '@/lib/date';

import { Metadata, ResolvingMetadata } from 'next';

export const revalidate = 60; // Cache ISR 60s avec revalidation automatique lors des modifications

interface ArticlePageProps {
  params: {
    slug: string;
  };
}

// Extraction sécurisée d'accroche côté serveur pour protéger le contenu VIP
function getSafePreviewHtml(html: string, maxLen = 350): string {
  const clean = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  const pMatch = clean.match(/^(<p>[\s\S]*?<\/p>)/i);
  if (pMatch && pMatch[1].replace(/<[^>]+>/g, '').trim().length >= 120) {
    return pMatch[1];
  }
  const stripped = clean.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const truncated = stripped.slice(0, maxLen);
  return `<p>${truncated}...</p>`;
}

export async function generateMetadata(
  { params }: ArticlePageProps,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const article = await db.article.findUnique({
    where: { slug: params.slug },
    select: {
      titre: true,
      contenu: true,
      imagePrincipale: true,
      datePublication: true,
      isVip: true,
      menu: { select: { nom: true } },
      auteur: { select: { name: true } },
    },
  });

  if (!article) {
    return {
      title: 'Article introuvable',
    };
  }

  const plainTextDescription = article.contenu.replace(/<[^>]*>?/gm, '').substring(0, 160) + '...';

  const baseUrl = process.env.NEXTAUTH_URL || 'https://press.bittonik.com';
  const imageUrl = article.imagePrincipale.startsWith('http')
    ? article.imagePrincipale
    : `${baseUrl}${article.imagePrincipale}`;

  const canonicalUrl = `${baseUrl}/articles/${params.slug}`;

  return {
    title: `${article.isVip ? '🔒 [VIP] ' : ''}${article.titre}`,
    description: plainTextDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    authors: [{ name: article.auteur?.name || 'PressTonik' }],
    openGraph: {
      title: article.titre,
      description: plainTextDescription,
      url: canonicalUrl,
      type: 'article',
      publishedTime: article.datePublication.toISOString(),
      modifiedTime: article.datePublication.toISOString(),
      section: article.menu?.nom || 'Actualités',
      authors: [article.auteur?.name || 'PressTonik'],
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: article.titre,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.titre,
      description: plainTextDescription,
      images: [imageUrl],
    },
  };
}

export default async function ArticleDetail({ params }: ArticlePageProps) {
  const session = await getServerSession(authOptions);

  const article = await db.article.findUnique({
    where: { slug: params.slug },
    include: {
      auteur: {
        select: {
          id: true,
          name: true,
          profilePhoto: true,
          bio: true,
          whatsappChannel: true,
          twitter: true,
          isPro: true,
        },
      },
      menu: true,
      submenu: true,
    },
  });

  if (!article) {
    notFound();
  }

  const viewsCount = article.views;

  // 1. Contrôle d'accès VIP sécurisé côté serveur
  const userRole = (session?.user as any)?.role;
  const isAuthor = session?.user?.id === article.auteurId;
  const isVipUser = userRole === 'reader_vip' || userRole === 'admin' || userRole === 'journalist' || isAuthor;
  const isPaywalled = article.isVip && !isVipUser;

  // Contenu servi : seulement l'aperçu si bloqué, l'intégralité si débloqué
  const displayedContent = isPaywalled
    ? getSafePreviewHtml(article.contenu)
    : article.contenu;

  // 2. Récupérer les avis spécifiques à cet article ET la réputation globale du journaliste
  const authorArticles = await db.article.findMany({
    where: { auteurId: article.auteurId },
    select: { id: true },
  });
  const authorArticleIds = authorArticles.map((a) => a.id);

  // Avis sur tous les écrits du journaliste
  const authorRatings = await db.rating.findMany({
    where: { articleId: { in: authorArticleIds } },
    select: { stars: true },
  });
  const authorTotalCount = authorRatings.length;
  const authorAverage = authorTotalCount > 0 ? authorRatings.reduce((acc, r) => acc + r.stars, 0) / authorTotalCount : 0;

  // Avis spécifiques à cet écrit
  const articleRatings = await db.rating.findMany({
    where: { articleId: article.id },
    select: { stars: true },
  });
  const articleTotalCount = articleRatings.length;
  const articleAverage = articleTotalCount > 0 ? articleRatings.reduce((acc, r) => acc + r.stars, 0) / articleTotalCount : 0;

  // 3. Vérifier si l'utilisateur actuel a déjà évalué cet écrit ou cet auteur (uniquement utilisateurs connectés)
  let userVote: number | null = null;
  let hasUserRatedAuthor = false;
  let currentUserId: string | null = (session?.user as any)?.id || null;

  if (session?.user?.email && !currentUserId) {
    const dbUser = await db.user.findUnique({
      where: { email: session.user.email },
      select: { id: true }
    });
    if (dbUser) currentUserId = dbUser.id;
  }

  if (currentUserId) {
    const existingRating = await db.rating.findUnique({
      where: {
        articleId_sessionIdentifier: {
          articleId: article.id,
          sessionIdentifier: currentUserId,
        },
      },
    });
    if (existingRating) {
      userVote = existingRating.stars;
    }

    if (authorArticleIds.length > 0) {
      const authorRatingsCount = await db.rating.count({
        where: {
          articleId: { in: authorArticleIds },
          sessionIdentifier: currentUserId,
        },
      });
      hasUserRatedAuthor = authorRatingsCount > 0;
    }
  }

  const baseUrl = process.env.NEXTAUTH_URL || 'https://press.bittonik.com';
  const articleUrl = `${baseUrl}/articles/${article.slug}`;
  const fullImageUrl = article.imagePrincipale.startsWith('http')
    ? article.imagePrincipale
    : `${baseUrl}${article.imagePrincipale}`;

  const breadcrumbs = [
    { name: 'Accueil', url: baseUrl },
    { name: article.menu.nom, url: `${baseUrl}/category/${article.menu.slug}` },
    ...(article.submenu ? [{ name: article.submenu.nom, url: `${baseUrl}/category/${article.menu.slug}/${article.submenu.slug}` }] : []),
    { name: article.titre, url: articleUrl },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-grow w-full">
      <NewsArticleJsonLd
        url={articleUrl}
        title={article.titre}
        description={article.contenu.replace(/<[^>]*>?/gm, '').substring(0, 200)}
        images={[fullImageUrl]}
        datePublished={article.datePublication.toISOString()}
        authorName={article.auteur?.name || 'PressTonik'}
        authorUrl={article.auteur?.id ? `${baseUrl}/auteurs/${article.auteur.id}` : undefined}
        sectionName={article.menu.nom}
        isVip={Boolean(article.isVip)}
      />
      <BreadcrumbJsonLd items={breadcrumbs} />
      <ViewsTrigger articleId={article.id} />
      {/* Publicité haute */}
      <AdSlot position="header" />

      {/* Fil d'Ariane & Bouton retour */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 my-4 text-[11px] text-slate-400">
        <Link
          href="/"
          className="flex items-center gap-1 hover:text-emerald-400 text-slate-350 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Retour à l'accueil
        </Link>
        
        <div className="flex items-center gap-1.5 font-bold tracking-wide uppercase">
          <Link href="/" className="hover:text-emerald-400 transition-colors">Accueil</Link>
          <span className="text-slate-600">/</span>
          <Link href={`/category/${article.menu.slug}`} className="hover:text-emerald-400 transition-colors">
            {article.menu.nom}
          </Link>
          {article.submenu && (
            <>
              <span className="text-slate-600">/</span>
              <Link href={`/category/${article.menu.slug}/${article.submenu.slug}`} className="hover:text-emerald-400 transition-colors">
                {article.submenu.nom}
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Grille principale */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Corps de l'article (3/4 de la largeur) */}
        <div id="article-content-container" className="lg:col-span-3 bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 sm:p-8 shadow-sm dark:shadow-2xl transition-all duration-300">
          
          {/* Média d'illustration */}
          <div className="mb-6 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
            <ArticleMedia
              src={article.imagePrincipale}
              alt={article.titre}
              mode="full"
            />
          </div>

          {/* En-tête de l'article */}
          <div className="mb-8 border-b border-slate-200 dark:border-slate-800 pb-6 space-y-4">
            
            {/* Badge de catégorie et Badge VIP */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Badge Genre éditorial */}
              {article.genre && article.genre !== 'ACTUALITE' && (
                <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border shadow-sm ${
                  article.genre === 'OPINION'
                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                    : article.genre === 'COMMUNIQUE'
                    ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30'
                    : article.genre === 'ENQUETE'
                    ? 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30'
                    : article.genre === 'REPORTAGE'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                    : article.genre === 'ANALYSE'
                    ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30'
                    : article.genre === 'PARTENAIRE'
                    ? 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                }`}>
                  {article.genre === 'OPINION' ? '✍️ Opinion / Tribune'
                    : article.genre === 'COMMUNIQUE' ? '📢 Communiqué officiel'
                    : article.genre === 'ENQUETE' ? '🔍 Enquête'
                    : article.genre === 'REPORTAGE' ? '🎙️ Reportage'
                    : article.genre === 'ANALYSE' ? '📊 Analyse'
                    : article.genre === 'PARTENAIRE' ? '🤝 Partenaire / Sponsorisé'
                    : article.genre}
                </span>
              )}

              <span className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full">
                {article.menu.nom}
              </span>

              {article.submenu && (
                <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-700">
                  {article.submenu.nom}
                </span>
              )}

              {article.isVip && (
                <span className="bg-amber-50 dark:bg-gradient-to-r dark:from-amber-500/20 dark:to-emerald-500/20 border border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-300 text-[10px] font-black uppercase tracking-widest px-3 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                  <Crown className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400" />
                  Enquête Exclusive VIP
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white leading-tight">
              {article.titre}
            </h1>
            
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5 font-medium">
                  <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Par{' '}
                  <Link
                    href={`/auteurs/${article.auteurId}`}
                    className="font-bold text-slate-900 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 hover:underline transition-colors inline-flex items-center gap-1.5"
                  >
                    <span>{article.auteur.name}</span>
                    {article.auteur.isPro && (
                      <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.2 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 flex items-center gap-0.5 shadow-sm" title="Journaliste Indépendant Certifié PRO">
                        ⭐ PRO
                      </span>
                    )}
                  </Link>
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Le {formatArticleDate(article.datePublication, { includeTime: true })}</span>
                  {article.updatedAt && (new Date(article.updatedAt).getTime() - new Date(article.datePublication).getTime() > 2 * 60 * 1000) && (
                    <span className="text-[11px] text-slate-400 dark:text-slate-500 italic">
                      (mis à jour le {formatArticleDate(article.updatedAt, { includeTime: true })})
                    </span>
                  )}
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <Eye className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <span>{viewsCount} vue{viewsCount > 1 ? 's' : ''}</span>
                </span>
              </div>

              {/* Bouton de partage PressTonik */}
              <div>
                <ShareButton articleId={article.id} title={article.titre} url={`/articles/${article.slug}`} />
              </div>
            </div>

            {/* Système de notation des journalistes */}
            <div className="mt-5 pt-4 border-t border-slate-800/50">
              <RatingSystem
                articleId={article.id}
                initialAverage={articleAverage}
                initialTotalCount={articleTotalCount}
                userVote={userVote}
                authorName={article.auteur.name}
                authorAverage={authorAverage}
                authorTotalCount={authorTotalCount}
                hasUserRatedAuthor={hasUserRatedAuthor}
                isLoggedIn={Boolean(currentUserId)}
                isAuthor={Boolean(currentUserId && currentUserId === article.auteurId)}
                articleSlug={article.slug}
              />
            </div>
          </div>

          {/* Outils Confort VIP : Synthèse Audio TTS & Mode Zen */}
          <ArticleVipToolbar
            articleTitle={article.titre}
            articleContent={article.contenu}
            isVip={isVipUser}
          />

          {/* Contenu Rich Text avec affichage progressif (Lire plus) ou aperçu si paywall actif */}
          <ProgressiveArticleContent
            htmlContent={displayedContent}
            isPaywalled={isPaywalled}
          />

          {/* LE PAYWALL SÉCURISÉ CÔTÉ SERVEUR */}
          {isPaywalled && (
            <div id="article-paywall" className="relative mt-2 pt-14 pb-12 px-6 sm:px-10 rounded-2xl bg-gradient-to-t from-slate-100 via-white to-transparent dark:from-slate-950 dark:via-slate-900 dark:to-transparent border border-amber-400/40 dark:border-amber-500/30 text-center space-y-4 shadow-xl dark:shadow-2xl">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500/20 to-emerald-500/20 border border-amber-500/40 text-amber-500 dark:text-amber-400 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/10 dark:shadow-amber-950/40">
                <Lock className="w-6 h-6" />
              </div>

              <div className="space-y-2 max-w-lg mx-auto">
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-400 inline-block px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/20">
                  Enquête d'Investigation Réservée
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  Débloquez l'intégralité de cette enquête
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Ce travail approfondi de terrain est financé par nos abonnés. Rejoignez le cercle PressTonik VIP pour lire ce dossier complet, sans aucune publicité, et soutenir directement nos journalistes.
                </p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/abonnement"
                  className="w-full sm:w-auto px-7 py-3 bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-black rounded-xl text-xs sm:text-sm uppercase tracking-wider shadow-xl shadow-emerald-500/20 dark:shadow-emerald-950/50 flex items-center justify-center gap-2 transition-transform hover:scale-105 cursor-pointer"
                >
                  <Crown className="w-4 h-4 fill-slate-950" />
                  S'abonner dès 4.99 $ / 650 HTG
                </Link>
                {!session && (
                  <Link
                    href={`/login?callbackUrl=/articles/${article.slug}`}
                    className="w-full sm:w-auto px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 dark:border-slate-700 font-bold rounded-xl text-xs uppercase tracking-wider border transition cursor-pointer"
                  >
                    Déjà membre VIP ? Se connecter
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* CANAL WHATSAPP PERSONNEL DU JOURNALISTE INDÉPENDANT */}
          {article.auteur.whatsappChannel && (
            <div className="mt-8 p-5 rounded-2xl bg-emerald-50/60 dark:bg-gradient-to-r dark:from-emerald-950/40 dark:via-slate-950 dark:to-slate-900 border border-emerald-300/60 dark:border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                    Canal WhatsApp de {article.auteur.name}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Suivez les scoops et alertes de terrain de ce journaliste indépendant en direct.
                  </p>
                </div>
              </div>
              <a
                href={article.auteur.whatsappChannel}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider shrink-0 text-center flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20 dark:shadow-emerald-950/40 transition-all hover:scale-105 cursor-pointer"
              >
                Rejoindre son canal <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Bloc de Soutien / Pourboire pour l'auteur (85% Journaliste / 15% PressTonik) */}
          <SupportBox
            articleId={article.id}
            articleTitle={article.titre}
            authorName={article.auteur.name}
            authorId={article.auteurId}
          />

          {/* Carte d'Abonnement Newsletter de l'Auteur / Journaliste */}
          <div className="mt-8">
            <JournalistNewsletterCard
              authorId={article.auteurId}
              authorName={article.auteur.name}
              authorAvatar={article.auteur.profilePhoto}
              authorBio={article.auteur.bio}
              whatsappChannel={article.auteur.whatsappChannel}
            />
          </div>

          {/* Mention de responsabilité légale de la presse indépendante */}
          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800/60 text-[10px] text-slate-500 flex items-start gap-2 leading-relaxed">
            <ShieldAlert className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <span>
              Cet article d'investigation est publié sous la responsabilité éditoriale de son auteur indépendant dans le cadre de la charte de qualité et de déontologie de la plateforme <strong>PressTonik Ayiti</strong>.
            </span>
          </div>
        </div>

        {/* Colonne publicitaire latérale (1/4 de la largeur) */}
        <div id="article-sidebar" className="lg:col-span-1">
          <div className="sticky top-20">
            <span className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest block mb-2 text-center">
              Partenaire
            </span>
            <AdSlot position="sidebar" />
          </div>
        </div>

      </div>

      {/* Publicité basse */}
      <AdSlot position="footer" />
    </div>
  );
}
