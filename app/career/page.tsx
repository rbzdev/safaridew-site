"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { Icon } from "@iconify/react";
import { NavBar } from "@/components/Blocks/Navbar";
import { Footer } from "@/components/Blocks/Footer";
import { useLanguage } from "@/context/language-context";
import { Button } from "@/components/ui/button";
import careerOffers from "@/data/careers.json";

interface CareerOffer {
  id: string;
  title: string;
  titleEn?: string;
  department: string;
  departmentEn?: string;
  contract: string;
  contractEn?: string;
  location: string;
  locationEn?: string;
  openings?: number;
  deadline: string;
  deadlineEn?: string;
  description: string;
  descriptionEn?: string;
  points: string[];
  pointsEn?: string[];
  requirements?: string[];
  requirementsEn?: string[];
}

const careerPageContent = {
  fr: {
    badge: "Nous recrutons",
    title: "Façonnez l'avenir de votre carrière, rejoignez-nous.",
    hybrid: "Sur site / Hybride",
    openRolesTitle: "Postes ouverts actuellement",
    applyBtn: "Postuler à cette offre",
    deadlineLabel: "Date limite :",
    requirementsTitle: "Prérequis & Profil recherché",
    responsibilitiesTitle: "Missions & Responsabilités",
    openingsText: (count: number) =>
      count > 1 ? `${count} postes disponibles` : `${count} poste disponible`,
    viewDetails: "Voir les détails & prérequis",
    hideDetails: "Réduire les détails",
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
    applyBtn: "Apply for this role",
    deadlineLabel: "Deadline:",
    requirementsTitle: "Requirements & Qualifications",
    responsibilitiesTitle: "Key Responsibilities",
    openingsText: (count: number) =>
      count > 1 ? `${count} open positions` : `${count} open position`,
    viewDetails: "View details & requirements",
    hideDetails: "Hide details",
    spontaneousTitle: "Don't see the exact fit for your skills?",
    spontaneousDesc:
      "We are always eager to discover passionate talents (developers, product managers, engineers...). Drop us your CV and portfolio!",
    spontaneousBtn: "Send a spontaneous application",
  },
};

export default function CareerPage() {
  const { locale } = useLanguage();
  const t = careerPageContent[locale] || careerPageContent.fr;
  const jobs: CareerOffer[] = careerOffers as CareerOffer[];

  // Gestion de l'offre sélectionnée pour afficher les détails & requirements
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  const toggleJob = (id: string) => {
    setSelectedJobId((prev) => (prev === id ? null : id));
  };

  // Calcul du nombre total d'ouvertures
  const totalOpenings = jobs.reduce((acc, curr) => acc + (curr.openings || 1), 0);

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
              <span className="size-3 rounded-full bg-sky-500 animate-pulse" />
              <span>{t.badge}</span>
            </div>

            {/* Titre principal épuré */}
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-foreground leading-[1.12] text-center">
              {t.title}
            </h1>

            {/* Métriques / Informations clés rapides */}
            <div className="pt-4 flex flex-wrap items-center gap-y-2 gap-x-6 text-xs font-mono text-muted-foreground/90">
              <div className="flex items-center gap-2">
                <span className="text-amber-500 font-bold">{totalOpenings}</span>
                <span>{locale === "en" ? "TOTAL VACANCIES" : "POSTES À POURVOIR"}</span>
              </div>
              <span className="text-border">•</span>
              <div className="flex items-center gap-2">
                <Icon icon="carbon:airport-location" className="size-7" />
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
              <h2 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                {t.openRolesTitle}
              </h2>
            </div>
            <span className="text-xs font-mono text-muted-foreground">
              [ {jobs.length} rôles • {totalOpenings} postes ]
            </span>
          </div>

          {/* Grille / Liste des offres épurée */}
          <div className="space-y-4">
            {jobs.map((job) => {
              const isExpanded = selectedJobId === job.id;
              const jobTitle = locale === "en" ? job.titleEn || job.title : job.title;
              const jobDept = locale === "en" ? job.departmentEn || job.department : job.department;
              const jobContract = locale === "en" ? job.contractEn || job.contract : job.contract;
              const jobLocation = job.location;
              const jobOpenings = job.openings || 1;
              const jobDeadline = locale === "en" ? job.deadlineEn || job.deadline : job.deadline;
              const jobDesc = locale === "en" ? job.descriptionEn || job.description : job.description;
              const jobPoints = locale === "en" ? job.pointsEn || job.points : job.points;
              const jobReqs =
                locale === "en"
                  ? job.requirementsEn || job.requirements || []
                  : job.requirements || [];

              return (
                <div
                  key={job.id}
                  className={`border transition-all duration-300 backdrop-blur-xl ${
                    isExpanded
                      ? "border-amber-500 bg-background/80 dark:bg-zinc-950/80 shadow-lg"
                      : "border-border/70 hover:border-amber-500/50 bg-background/60 dark:bg-zinc-950/60"
                  }`}
                >
                  {/* VUE CONDENSÉE (TITRE, LIEU ET NOMBRE DE POSTES) */}
                  <div
                    onClick={() => toggleJob(job.id)}
                    className="p-6 sm:p-8 cursor-pointer select-none group flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono uppercase tracking-wider text-amber-500">
                          {jobDept}
                        </span>
                        <span className="text-border">•</span>
                        <span className="text-xs font-mono text-muted-foreground">
                          {jobContract}
                        </span>
                      </div>

                      {/* GROS TITRE DU POSTE */}
                      <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground group-hover:text-amber-500 transition-colors">
                        {jobTitle}
                      </h3>

                      {/* LIEU ET NOMBRE DE POSTES DISPONIBLES */}
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                          <Icon icon="lucide:map-pin" className="size-3.5 text-amber-500" />
                          <span>{jobLocation}</span>
                        </span>

                        <span className="text-border">•</span>

                        {/* Nombre de postes disponibles */}
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono font-medium border border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400">
                          <Icon icon="lucide:users" className="size-3" />
                          <span>{t.openingsText(jobOpenings)}</span>
                        </span>
                      </div>
                    </div>

                    {/* Bouton de sélection / expansion */}
                    <div className="pt-2 md:pt-0 flex items-center gap-3 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        className={`rounded-none font-mono text-xs gap-2 transition-all ${
                          isExpanded
                            ? "bg-amber-500 text-black border-amber-500 hover:bg-amber-400"
                            : "border-border/80 group-hover:border-amber-500 group-hover:text-amber-500"
                        }`}
                      >
                        <span>{isExpanded ? t.hideDetails : t.viewDetails}</span>
                        <Icon
                          icon="lucide:chevron-down"
                          className={`size-3.5 transition-transform duration-300 ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </Button>
                    </div>
                  </div>

                  {/* VUE DÉTAILLÉE : REQUIREMENTS & BOUTON POUR POSTULER */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="overflow-hidden border-t border-border/50"
                      >
                        <div className="p-6 sm:p-8 space-y-6 bg-muted/10">
                          {/* Description générale */}
                          <div className="space-y-2">
                            <p className="text-sm text-foreground/90 leading-relaxed max-w-3xl">
                              {jobDesc}
                            </p>
                          </div>

                          {/* Grille : Responsabilités & Requirements */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                            {/* Missions / Responsabilités */}
                            <div className="space-y-3 p-4 bg-background/50 border border-border/60">
                              <h4 className="text-xs font-mono uppercase tracking-wider text-amber-500 flex items-center gap-2">
                                <Icon icon="lucide:target" className="size-3.5" />
                                <span>{t.responsibilitiesTitle}</span>
                              </h4>
                              <div className="space-y-2 pt-1">
                                {jobPoints.map((point: string, idx: number) => (
                                  <div
                                    key={idx}
                                    className="flex items-start gap-2.5 text-xs text-foreground/80 leading-relaxed"
                                  >
                                    <span className="text-amber-500 font-mono text-[11px] mt-0.5">
                                      —
                                    </span>
                                    <span>{point}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Requirements / Prérequis du poste */}
                            <div className="space-y-3 p-4 bg-background/50 border border-border/60">
                              <h4 className="text-xs font-mono uppercase tracking-wider text-amber-500 flex items-center gap-2">
                                <Icon icon="lucide:check-circle-2" className="size-3.5" />
                                <span>{t.requirementsTitle}</span>
                              </h4>
                              <div className="space-y-2 pt-1">
                                {jobReqs.map((req: string, idx: number) => (
                                  <div
                                    key={idx}
                                    className="flex items-start gap-2.5 text-xs text-foreground/80 leading-relaxed"
                                  >
                                    <Icon
                                      icon="lucide:check"
                                      className="size-3.5 text-emerald-500 shrink-0 mt-0.5"
                                    />
                                    <span>{req}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Footer de l'offre détaillée : Date limite & Bouton Postuler */}
                          <div className="pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-border/50">
                            <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                              <Icon icon="lucide:calendar" className="size-3.5 text-amber-500" />
                              <span>
                                {t.deadlineLabel} <strong className="text-foreground">{jobDeadline}</strong>
                              </span>
                            </div>

                            <Link href={`/career/apply?job=${job.id}`}>
                              <Button className="rounded-none bg-amber-500 hover:bg-amber-400 text-black font-mono font-semibold text-xs gap-2 px-6">
                                <span>{t.applyBtn}</span>
                                <Icon icon="lucide:arrow-up-right" className="size-4" />
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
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
