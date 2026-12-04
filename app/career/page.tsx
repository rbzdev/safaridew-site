"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { Icon } from "@iconify/react";
import { NavBar } from "@/components/Blocks/Navbar";
import { Footer } from "@/components/Blocks/Footer";
import { useLanguage } from "@/context/language-context";
import { Button, buttonVariants } from "@/components/ui/button";
import { careers, getLocalizedCareer } from "@/data/careers";
import { cn } from "@/lib/utils";

const careerPageContent = {
  fr: {
    badge: "Nous recrutons",
    title: "Façonnez l'avenir de votre carrière, rejoignez-nous.",
    hybrid: "Sur site / Hybride",
    openRolesTitle: "Postes ouverts actuellement",
    openingsText: (count: number) =>
      count > 1 ? `${count} postes disponibles` : `${count} poste disponible`,
    viewDetails: "Voir plus",
    spontaneousTitle: "Vous ne trouvez pas l'offre idéale ?",
    spontaneousDesc:
      "Nous sommes toujours en quête de talents passionnés (développeurs, chefs de projet, data scientists...). Envoyez-nous votre profil !",
    spontaneousBtn: "Candidature spontanée",
  },
  en: {
    badge: "We are hiring",
    title: "Shape the Future of Your Career, Join Us.",
    hybrid: "On site / Hybrid",
    openRolesTitle: "Current Open Positions",
    openingsText: (count: number) =>
      count > 1 ? `${count} open positions` : `${count} open position`,
    viewDetails: "View more",
    spontaneousTitle: "Don't see the exact fit for your skills?",
    spontaneousDesc:
      "We are always eager to discover passionate talents (developers, product managers, engineers...). Drop us your CV and portfolio!",
    spontaneousBtn: "Send a spontaneous application",
  },
};

export default function CareerPage() {
  const { locale } = useLanguage();
  const t = careerPageContent[locale] || careerPageContent.fr;
  const jobs = careers;

  // Gestion du scroll pour l'assombrissement progressif et le subtil effet de zoom
  const { scrollY } = useScroll();
  const overlayOpacity = useTransform(scrollY, [0, 600], [0.35, 0.92]);
  const bannerScale = useTransform(scrollY, [0, 800], [1, 0.76]);

  return (
    <main className="relative min-h-screen flex flex-col overflow-x-hidden text-foreground selection:bg-amber-500 selection:text-white">
      {/* BANNIÈRE CARRIÈRE (FIXED AVEC OVERLAY PROGRESSIF AU SCROLL) */}
      <div
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        <motion.div
          className="relative w-full h-full"
          style={{ scale: bannerScale }}
        >
          <Image
            src="/assets/career_banner_.png"
            alt="Safaridew Careers Backdrop"
            fill
            priority
            sizes="100vw"
            className="object-cover object-bottom dark:hidden"
          />

          <Image
            src="/assets/career_banner_dark.png"
            alt="Safaridew Careers Backdrop"
            fill
            priority
            sizes="100vw"
            className="object-cover object-bottom hidden dark:block"
          />
        </motion.div>

        {/* Overlay sombre progressif lié au défilement */}
        <motion.div
          className="absolute inset-0 bg-background dark:bg-black pointer-events-none"
          style={{ opacity: overlayOpacity }}
        />

        {/* Dégradés d'intégration atmosphérique */}
        <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background dark:from-background dark:via-transparent dark:to-background pointer-events-none" />
        <div className="absolute inset-0 bg-radial from-transparent via-transparent to-background/70 pointer-events-none" />
      </div>

      {/* CONTENU PRINCIPAL */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <NavBar />

        {/* HERO MINIMALISTE */}
        <section className="relative pt-36 sm:pt-44 md:pt-48 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
          <div className="flex flex-col items-center space-y-6">
            {/* Tag minimaliste avec indicateur d'activité */}
            <div className="inline-flex items-center gap-2 px-3 py-1 text-[11px] font-mono tracking-wider uppercase bg-background/70 dark:bg-zinc-950/70 border border-border/70 backdrop-blur-md text-muted-foreground">
              <span className="size-2.5 rounded-full bg-sky-500 animate-pulse" />
              <span>{t.badge}</span>
            </div>

            {/* Titre principal épuré */}
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-foreground leading-[1.12] text-center">
              {t.title}
            </h1>

            {/* Métriques / Informations clés rapides */}
            <div className="pt-4 flex flex-wrap items-center gap-y-2 gap-x-6 opacity-80">
              {/* <div className="flex items-center gap-2">
                <span className="text-amber-500 font-bold">{totalOpenings}</span>
                <span>{locale === "en" ? "TOTAL VACANCIES" : "POSTES À POURVOIR"}</span>
              </div> */}
              <span className="text-border">•</span>
              <div className="flex items-center gap-2">
                <Icon icon="andrsrxn:chair-gaming" className="size-7" />
                <span>{t.hybrid}</span>
              </div>
            </div>
          </div>
        </section>

        {/* LISTE DES POSTES : TITRES, LIEUX ET NOMBRE DE PLACES */}
        <section className="relative pb-24 md:pb-32 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
          {/* En-tête de section sobre */}
          <div className="flex items-baseline justify-between pb-4 mb-8 border-b border-border/60">
            <div className="flex items-center gap-3">
              <h2 className="text-xs uppercase tracking-widest text-muted-foreground">
                {t.openRolesTitle}
              </h2>
            </div>
            <span className="text-xs text-muted-foreground">
              [ {jobs.length} rôles ]
            </span>
          </div>

          {/* Grille / Liste des offres épurée */}
          <div className="space-y-4">
            {jobs.map((job) => {
              const localized = getLocalizedCareer(job, locale);

              return (
                <Link
                  key={job.id}
                  href={`/career/${job.id}`}
                  className="block group border border-border/70 hover:border-amber-500/60 bg-background/60 dark:bg-zinc-950/60 backdrop-blur-xl transition-all duration-300"
                >
                  {/* VUE CONDENSÉE (TITRE, LIEU ET NOMBRE DE POSTES) */}
                  <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="text-xs uppercase tracking-wider">
                          Dept. {localized.department}
                        </span>
                        <span className="text-border">•</span>
                        <span className="text-xs text-muted-foreground">
                          {localized.contract}
                        </span>
                      </div>

                      {/* GROS TITRE DU POSTE */}
                      <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground group-hover:text-amber-500 transition-colors">
                        {localized.title}
                      </h3>

                      {/* LIEU ET NOMBRE DE POSTES DISPONIBLES */}
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Icon icon="basil:location-solid" className="size-3.5 text-amber-500" />
                          <span>{localized.location}</span>
                        </span>

                        <span className="text-border">•</span>

                        {/* Nombre de postes disponibles */}
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono font-medium border ">
                          <Icon icon="coolicons:users-fill" className="size-3 text-amber-500" />
                          <span>{t.openingsText(localized.openings)}</span>
                        </span>
                      </div>
                    </div>

                    {/* Bouton vers la page dédiée de l'offre */}
                    <div className="pt-2 md:pt-0 flex items-center gap-3 shrink-0">
                      <Button
                      // variant={"outline"}
                      >
                        <span>{t.viewDetails}</span>

                      </Button>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* CANDIDATURE SPONTANÉE ÉPURÉE */}
          <div className="mt-14 p-6 sm:p-8 border border-border/70 bg-background/50 dark:bg-zinc-950/50 backdrop-blur-xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="space-y-1.5 max-w-xl">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-amber-500">02</span>
                  <span className="text-border">/</span>
                  <h3 className="text-sm font-mono uppercase tracking-wider text-foreground">
                    {t.spontaneousTitle}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {t.spontaneousDesc}
                </p>
              </div>

              <Link href="/career/apply?job=spontaneous">
                <Button
                  variant="outline"
                  className="rounded-none border-border/80 hover:border-amber-500 hover:bg-amber-500 hover:text-black font-mono text-xs gap-2 shrink-0 transition-all duration-200"
                >
                  <Icon icon="lucide:send" className="size-3.5" />
                  <span>{t.spontaneousBtn}</span>
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </main>
  );
}
