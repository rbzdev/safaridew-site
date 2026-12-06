"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from "framer-motion";
import { Icon } from "@iconify/react";
import { NavBar } from "@/components/Blocks/Navbar";
import { Footer } from "@/components/Blocks/Footer";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/language-context";
import {
  careers,
  getLocalizedCareer,
  type CareerOffer,
} from "@/data/careers";

const detailUiTexts = {
  fr: {
    backToList: "Retour",
    shareOffer: "Partager l'offre",
    linkCopied: "Lien copié !",
    applyNow: "Postuler à cette offre",
    applyClosed: "Candidatures closes",
    expiredBadge: "Expirée",
    deadlineLabel: "Date limite :",
    overviewTitle: "À propos du poste",
    responsibilitiesTitle: "Votre Mission",
    requirementsTitle: "Profil recherché",
    openingsText: (count: number) =>
      count > 1 ? `${count} postes disponibles` : `${count} poste disponible`,
    readyTitle: "Ce poste correspond à votre profil ?",
    readySubtitle:
      "Déposez votre candidature en 3 étapes simples avec votre CV et vos coordonnées.",
    otherRolesTitle: "Autres postes ouverts",
    viewRole: "Voir l'offre",
  },
  en: {
    backToList: "Back to open roles",
    shareOffer: "Share offer",
    linkCopied: "Link copied!",
    applyNow: "Apply for this role",
    applyClosed: "Applications closed",
    expiredBadge: "Expired",
    deadlineLabel: "Deadline:",
    overviewTitle: "About this Role",
    responsibilitiesTitle: "Your Mission",
    requirementsTitle: "Profile Requirements",
    openingsText: (count: number) =>
      count > 1 ? `${count} open positions` : `${count} open position`,
    readyTitle: "Does this role match your profile?",
    readySubtitle:
      "Submit your application in 3 simple steps with your CV and contact details.",
    otherRolesTitle: "Other open positions",
    viewRole: "View offer",
  },
};

export function CareerOfferDetailClient({ job }: { job: CareerOffer }) {
  const { locale } = useLanguage();
  const t = detailUiTexts[locale] || detailUiTexts.fr;
  const localized = getLocalizedCareer(job, locale);
  const [copied, setCopied] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [isFloatingApply, setIsFloatingApply] = useState(false);

  const { scrollYProgress } = useScroll();
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setIsFloatingApply(latest > 0.15);
  });

  const otherJobs = careers.filter((item) => item.id !== job.id);

  const renderApplyButton = (floating = false) => {
    if (localized.isExpired) {
      return (
        <Button
          size="lg"
          disabled
          className="text-sm cursor-not-allowed opacity-60"
        >
          <Icon icon="lucide:lock" className="size-4" />
          <span>{t.applyClosed}</span>
        </Button>
      );
    }

    return (
      <Link
        href={`/career/apply?job=${localized.id}`}
        tabIndex={floating ? undefined : isFloatingApply ? -1 : undefined}
      >
        <Button
          size="lg"
          className={`text-sm ${floating ? "shadow-xl ring-1 ring-border/40" : ""}`}
        >
          <span>{t.applyNow}</span>
          <Icon icon="lucide:arrow-up-right" className="size-4" />
        </Button>
      </Link>
    );
  };

  const handleShare = async () => {
    const shareUrl =
      typeof window !== "undefined"
        ? window.location.href
        : `https://safaridew.com/career/${job.id}`;

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else if (typeof document !== "undefined") {
        const textarea = document.createElement("textarea");
        textarea.value = shareUrl;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  };

  return (
    <main className="relative min-h-screen flex flex-col overflow-x-hidden bg-background text-foreground selection:bg-amber-500 selection:text-white">
      <NavBar />

      <article className="relative pt-32 sm:pt-36 pb-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
        {/* BARRE DE NAVIGATION SUPÉRIEURE */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-border/60">
          <Link
            href="/career"
            className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-all"
          >
            <Icon icon="bytesize:arrow-left" className="size-3.5" />
            <span>{t.backToList}</span>
          </Link>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleShare}
            className="rounded-none border-border/80 hover:border-amber-500 text-xs gap-2"
          >
            <Icon
              icon={copied ? "lucide:check" : "hugeicons:share-03"}
              className={`size-3.5 ${copied ? "text-emerald-500" : "dark:text-amber-500"}`}
            />
            <span>{copied ? t.linkCopied : t.shareOffer}</span>
          </Button>
        </div>

        {/* EN-TÊTE DE L'OFFRE */}
        <header className="py-8 sm:py-10 space-y-5 border-b border-border/60">
          <div className="flex flex-wrap items-center gap-3 font-medium">
            <span className="uppercase dark:text-amber-500 ">
              Département {localized.department}
            </span>
            <span className="text-border">•</span>
            <span className="text-muted-foreground">{localized.contract}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-foreground leading-[1.15]">
            {localized.title}
          </h1>

          {/* MÉTADONNÉES CLÉS */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium border border-border/70 bg-muted/30 text-muted-foreground">
              <Icon icon="basil:location-solid" className="size-3.5 dark:text-amber-500" />
              <span>{localized.location}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs border ">
              <Icon icon="coolicons:users-fill" className="size-3.5 dark:text-amber-500" />
              <span>{t.openingsText(localized.openings)}</span>
            </span>

            {localized.deadline && (
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs border ${
                  localized.isExpired
                    ? "border-destructive/40 bg-destructive/10 text-destructive"
                    : "border-border/70 bg-muted/30 text-muted-foreground"
                }`}
              >
                <Icon
                  icon="bi:calendar-minus"
                  className={`size-3.5 ${localized.isExpired ? "text-destructive" : "dark:text-amber-500"}`}
                />
                <span>
                  {t.deadlineLabel}{" "}
                  <strong className={localized.isExpired ? "text-destructive" : "text-foreground"}>
                    {localized.deadline}
                  </strong>
                  {localized.isExpired && ` (${t.expiredBadge})`}
                </span>
              </span>
            )}
          </div>

          {/* Apply Button */}
          <div
            aria-hidden={!localized.isExpired && isFloatingApply}
            className={`pt-3 flex flex-wrap items-center justify-end gap-3 transition-opacity duration-200 ${
              !localized.isExpired && isFloatingApply
                ? "opacity-0 pointer-events-none"
                : "opacity-100"
            }`}
          >
            {renderApplyButton(false)}
          </div>
        </header>

        {/* IMAGE FACULTATIVE DE L'OFFRE */}
        {localized.image && !imageFailed && (
          <div className="relative mt-8 w-full aspect-[16/9] max-h-[460px] overflow-hidden border border-border/70 bg-muted">
            <Image
              src={localized.image}
              alt={localized.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover object-center"
              onError={() => setImageFailed(true)}
            />
          </div>
        )}

        {/* CONTENU DÉTAILLÉ */}
        <div className="py-10 space-y-10">
          {/* À propos du poste */}
          <section className="space-y-3">
            <h2 className=" uppercase text-muted-foreground">
              {t.overviewTitle}
            </h2>
            <p className="text-base text-foreground/90 leading-relaxed">
              {localized.description}
            </p>
          </section>

          {/* Missions & Responsabilités */}
          <section className="p-6 sm:p-8 border border-border/70 bg-card/40 space-y-4">
            <h2 className="uppercase text-muted-foreground flex items-center gap-2">
              <span>{t.responsibilitiesTitle}</span>
            </h2>
            <ul className="space-y-3 pt-1">
              {localized.points.map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm text-foreground/85 leading-relaxed"
                >
                  <span className="text-amber-500 font-mono text-xs mt-0.5 shrink-0">
                    —
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Prérequis & Profil recherché */}
          {localized.requirements.length > 0 && (
            <section className="p-6 sm:p-8 border border-border/70 bg-card/40 space-y-4">
              <h2 className="uppercase text-muted-foreground flex items-center gap-2">
                <span>{t.requirementsTitle}</span>
              </h2>
              <ul className="space-y-3 pt-1">
                {localized.requirements.map((req, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm text-foreground/85 leading-relaxed"
                  >
                    <Icon
                      icon="lucide:check"
                      className="size-4 text-emerald-500 shrink-0 mt-0.5"
                    />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* AUTRES OFFRES DISPONIBLES */}
        {otherJobs.length > 0 && (
          <section className="mt-16 pt-10 border-t border-border/60 space-y-4">
            <h2 className="text-xs uppercase text-muted-foreground">
              {t.otherRolesTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {otherJobs.map((other) => {
                const otherLoc = getLocalizedCareer(other, locale);
                return (
                  <Link
                    key={other.id}
                    href={`/career/${other.id}`}
                    className="group p-5 border border-border/70 hover:border-amber-500/60 bg-card/30 transition-colors flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-mono uppercase">
                        {otherLoc.department}
                      </span>
                      <h3 className="text-base font-semibold text-foreground group-hover:text-amber-500 transition-colors">
                        {otherLoc.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-muted-foreground">
                        <span>{otherLoc.location}</span>
                        <span>•</span>
                        <span>{t.openingsText(otherLoc.openings)}</span>
                        {otherLoc.isExpired && (
                          <>
                            <span>•</span>
                            <span className="text-destructive">{t.expiredBadge}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground group-hover:text-amber-500 transition-colors pt-1">
                      <span>{t.viewRole}</span>
                      <Icon icon="lucide:arrow-up-right" className="size-3.5" />
                    </div>
                  </Link>
                );
              })}


            </div>

          </section>
        )}

        {/* Floating Apply Button (> 15% scroll) */}
        <AnimatePresence>
          {isFloatingApply && !localized.isExpired && (
            <motion.div
              initial={{ opacity: 0, y: -24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 280, damping: 24 }}
              className="fixed bottom-6 right-4 sm:right-6 z-40"
            >
              {renderApplyButton(true)}
            </motion.div>
          )}
        </AnimatePresence>
      </article>



      <Footer />
    </main>
  );
}
