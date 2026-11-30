"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Icon } from "@iconify/react";
import { NavBar } from "@/components/Blocks/Navbar";
import { Footer } from "@/components/Blocks/Footer";
import { useLanguage } from "@/context/language-context";
import { articles, type ArticleItem } from "@/data/blog";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { cn } from "@/lib/utils";

const uiTexts = {
  fr: {
    badge: "Actualités & Innovations",
    blogTitle: "Le Blog",
    blogSubtitle:
      "Découvrez nos dernières annonces, les lancements de nos projets et nos réflexions sur la tech, l'économie, la finance et le développement durable.",
    readArticle: "Lire l'article",
    backToList: "Retour aux articles",
    share: "Partager l'article",
    linkCopied: "Lien copié !",
    contactTeam: "Contacter l'équipe",
    otherArticles: "Autres articles récents",
  },
  en: {
    badge: "News & Innovations",
    blogTitle: "The Blog",
    blogSubtitle:
      "Explore our latest announcements, product launches, and engineering perspectives on pan-African tech.",
    readArticle: "Read article",
    backToList: "Back to all articles",
    share: "Share article",
    linkCopied: "Link copied!",
    contactTeam: "Contact our team",
    otherArticles: "Other recent articles",
  },
};

function BlogContent() {
  const { locale } = useLanguage();
  const t = uiTexts[locale] || uiTexts.fr;
  const searchParams = useSearchParams();
  const router = useRouter();

  const articleQuery = searchParams.get("article") || searchParams.get("slug") || "";

  // Trouve l'article sélectionné si spécifié dans l'URL
  const [selectedSlug, setSelectedSlug] = useState<string | null>(articleQuery || null);
  const [copied, setCopied] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    if (articleQuery) {
      setSelectedSlug(articleQuery);
    }
  }, [articleQuery]);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [selectedSlug]);

  const activeArticle: ArticleItem | undefined = articles.find(
    (a) => a.slug === selectedSlug
  );

  const handleOpenArticle = (slug: string) => {
    setSelectedSlug(slug);
    setActiveImageIndex(0);
    const newUrl = `/blog?article=${slug}`;
    window.history.pushState({}, "", newUrl);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBackToList = () => {
    setSelectedSlug(null);
    setActiveImageIndex(0);
    window.history.pushState({}, "", "/blog");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleShare = async () => {
    if (!activeArticle) return;
    const currentUrl = typeof window !== "undefined" ? window.location.href : "";
    const shareData = {
      title: activeArticle[locale].title,
      text: activeArticle[locale].excerpt,
      url: currentUrl,
    };

    if (
      typeof navigator !== "undefined" &&
      navigator.share &&
      navigator.canShare &&
      navigator.canShare(shareData)
    ) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(currentUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch {
        // Fallback clipboard failure
      }
    }
  };

  return (
    <main className="relative flex min-h-screen flex-col overflow-x-hidden bg-background text-foreground transition-colors">
      <NavBar />

      {/* ========================================================= */}
      {/* 1. VUE LECTURE D'UN ARTICLE (SI UN ARTICLE EST SÉLECTIONNÉ) */}
      {/* ========================================================= */}
      {activeArticle ? (
        <article className="relative pt-32 pb-24 md:pt-36 md:pb-32 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full">
          {/* Bouton Retour */}
          <div className="mb-8">
            <Button
              onClick={handleBackToList}
              variant={"outline"}
              className=""
            >
              <Icon icon="bytesize:arrow-left" className="size-4" />
              <span>{t.backToList}</span>
            </Button>
          </div>

          {/* En-tête de l'article avec Titre & Métadonnées */}
          <div className="space-y-4 mb-8">
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-sky-500/10 text-sky-600 dark:text-sky-400 uppercase tracking-wider border border-sky-500/20">
                <Icon icon="boxicons:book-library-filled" className="size-3.5" />
                {activeArticle.category[locale]}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Icon icon="hugeicons:time-04" className="size-3.5" />
                {activeArticle.readTime[locale]}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tight text-foreground leading-[1.2]">
              {activeArticle[locale].title}
            </h1>
          </div>

          {/* Photos de l'article (Support multi-images avec galerie interactive) */}
          {(() => {
            const galleryImages =
              activeArticle.images && activeArticle.images.length > 0
                ? activeArticle.images
                : [activeArticle.thumbnail];
            const currentImg =
              galleryImages[activeImageIndex] || activeArticle.thumbnail;

            return (
              <div className="space-y-3 mb-10">
                <div className="relative w-full aspect-[16/9] overflow-hidden border border-border/80 bg-muted group">
                  <Image
                    src={currentImg}
                    alt={`${activeArticle[locale].title} - ${activeImageIndex + 1}`}
                    width={1200}
                    height={900}
                    priority={false}
                    className="w-full h-full object-cover object-center transition-all duration-300"
                  />

                  {galleryImages.length > 1 && (
                    <>
                      {/* Compteur d'images */}
                      <div className="absolute top-3 right-3 px-2.5 py-1 text-xs font-mono font-medium bg-background/80 text-foreground border border-border/80 backdrop-blur-md">
                        {activeImageIndex + 1} / {galleryImages.length}
                      </div>

                      {/* Bouton image précédente */}
                      <button
                        type="button"
                        aria-label="Image précédente"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveImageIndex((prev) =>
                            prev === 0 ? galleryImages.length - 1 : prev - 1
                          );
                        }}
                        className="absolute left-3 top-1/2 -translate-y-1/2 size-9 flex items-center justify-center bg-background/80 hover:bg-background text-foreground border border-border/80 backdrop-blur-md transition-all opacity-80 hover:opacity-100 cursor-pointer"
                      >
                        <Icon icon="lucide:chevron-left" className="size-5" />
                      </button>

                      {/* Bouton image suivante */}
                      <button
                        type="button"
                        aria-label="Image suivante"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveImageIndex((prev) =>
                            prev === galleryImages.length - 1 ? 0 : prev + 1
                          );
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 size-9 flex items-center justify-center bg-background/80 hover:bg-background text-foreground border border-border/80 backdrop-blur-md transition-all opacity-80 hover:opacity-100 cursor-pointer"
                      >
                        <Icon icon="lucide:chevron-right" className="size-5" />
                      </button>
                    </>
                  )}
                </div>

                {/* Vignettes miniatures si l'article possède plusieurs images */}
                {galleryImages.length > 1 && (
                  <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-thin">
                    {galleryImages.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`Afficher l'image ${idx + 1}`}
                        onClick={() => setActiveImageIndex(idx)}
                        className={cn(
                          "relative size-16 sm:size-20 shrink-0 overflow-hidden border transition-all cursor-pointer",
                          activeImageIndex === idx
                            ? "border-amber-500 ring-2 ring-amber-500/30 opacity-100"
                            : "border-border/80 opacity-60 hover:opacity-90"
                        )}
                      >
                        <Image
                          src={img}
                          alt={`Thumbnail ${idx + 1}`}
                          width={120}
                          height={120}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Chapeau / Lead */}
          <div className="text-lg sm:text-xl font-medium text-foreground leading-relaxed mb-10 p-5 border-l-2 border-amber-500 bg-amber-500/5">
            {activeArticle[locale].lead}
          </div>

          {/* Corps de l'article */}
          <div className="space-y-10 text-foreground/90 leading-relaxed text-base sm:text-lg">
            {activeArticle[locale].sections.map((section, idx) => (
              <section key={idx} className="space-y-4">
                {section.heading && (
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground pt-2">
                    {section.heading}
                  </h2>
                )}

                {section.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="text-muted-foreground leading-relaxed">
                    {p}
                  </p>
                ))}

                {section.bulletPoints && section.bulletPoints.length > 0 && (
                  <div className="grid grid-cols-1 gap-3 pt-2">
                    {section.bulletPoints.map((bp, bpIdx) => (
                      <div
                        key={bpIdx}
                        className="p-4 border border-border/70 bg-card/40 dark:bg-zinc-900/40 rounded-none space-y-1"
                      >
                        {bp.title && (
                          <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                            <span className="size-1.5 rounded-full bg-amber-500" />
                            {bp.title}
                          </div>
                        )}
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed pl-3.5">
                          {bp.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Bloc d'action / CTA spécifique à l'article */}
          {activeArticle[locale].cta && (
            <div className="mt-12 p-6 sm:p-8 border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent dark:from-amber-500/15 dark:via-zinc-900/60 dark:to-zinc-950 rounded-none">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-foreground">
                    {activeArticle[locale].cta.label}
                  </h3>
                  {activeArticle[locale].cta.hint && (
                    <p className="text-xs text-muted-foreground">
                      {activeArticle[locale].cta.hint}
                    </p>
                  )}
                </div>

                <Link
                  href={activeArticle[locale].cta.url}
                  target={activeArticle[locale].cta.external ? "_blank" : "_self"}
                  rel="noopener noreferrer"
                  className=""
                >
                  <Button>
                    <span>{activeArticle[locale].cta.label}</span>
                    <Icon icon="lucide:arrow-up-right" className="size-4" />
                  </Button>
                </Link>
              </div>
            </div>
          )}

          {/* Barre d'action en bas de l'article : Partager & Contact */}
          <div className="mt-12 pt-6 border-t border-border/80 flex flex-wrap items-center justify-end gap-4">
            {/* <Button
              onClick={handleBackToList}

            >
              <Icon icon="lucide:arrow-left" className="size-4" />
              <span>{t.backToList}</span>
            </Button> */}

            <div className="flex items-center gap-3">
              <Button
                onClick={handleShare}
                variant={'outline'}
                className=""
              >
                <Icon
                  icon="hugeicons:share-03"
                  className="size-5"
                />
                <span>{copied ? t.linkCopied : t.share}</span>
              </Button>

              {/* <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-foreground text-background hover:opacity-90 transition-all"
              >
                <Icon icon="lucide:mail" className="size-3.5" />
                <span>{t.contactTeam}</span>
              </Link> */}
            </div>
          </div>
        </article>
      ) : (
        /* ========================================================= */
        /* 2. VUE GRILLE DE FLUX : PHOTO + TITRE UNIQUEMENT          */
        /* ========================================================= */
        <section className="relative pt-32 pb-24 md:pt-36 md:pb-32 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full">
          {/* En-tête de la page */}
          <div className="max-w-3xl mb-12 md:mb-16">
            <div className="inline-flex items-center gap-2 text-xs uppercase text-muted-foreground mb-3">
              <span className="h-0.5 w-8 bg-amber-500" />
              {t.badge}
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-[1.15]">
              {t.blogTitle}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
              {t.blogSubtitle}
            </p>
          </div>

          {/* Grille des articles (Titre + Photo, clic pour lire) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
            {articles.map((article) => (
              <div
                key={article.slug}
                onClick={() => handleOpenArticle(article.slug)}
                className="group cursor-pointer flex flex-col border border-border/80 hover:border-amber-500/60 bg-card/60 dark:bg-zinc-900/50 backdrop-blur-md overflow-hidden transition-all duration-300 shadow-sm hover:shadow-md"
              >
                {/* PHOTO (IMAGE) */}
                <div className="relative w-full aspect-[16/10] overflow-hidden bg-muted">
                  <Image
                    src={article.thumbnail}
                    alt={article[locale].title}
                    height={150}
                    width={150}
                    priority={false}
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />

                  {/* Badge Catégorie superposé */}
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 text-[11px] uppercase bg-background/90 text-foreground border border-border/80 backdrop-blur-md">
                      {article.category[locale]}
                    </span>
                  </div>
                </div>

                {/* TITRE & ACCÈS LECTURE */}
                <div className="p-2 sm:p-6 flex flex-col justify-between flex-1 space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Icon icon="hugeicons:time-04" className="size-3.5" />
                        {article.readTime[locale]}
                      </span>
                    </div>

                    <h2 className="text-lg sm:text-xl font- text-foreground group-hover:text-amber-500 transition-colors">
                      {article[locale].title}
                    </h2>
                  </div>

                  <Button
                    className="w-fit flex items-center gap-1.5"
                  >
                    <span>{t.readArticle}</span>
                    <Icon
                      icon="bytesize:arrow-right"
                      className="size-4 transition-transform group-hover:translate-x-1"
                    />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}

export default function BlogPage() {
  return (
    <Suspense
      fallback={
        <main className="relative flex min-h-screen flex-col overflow-x-hidden bg-background text-foreground">
          <NavBar />
          <div className="flex-1 flex items-center justify-center p-24">
            <Icon icon="lucide:loader-2" className="size-6 animate-spin text-amber-500" />
          </div>
          <Footer />
        </main>
      }
    >
      <BlogContent />
    </Suspense>
  );
}
