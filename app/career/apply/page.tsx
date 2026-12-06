"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Icon } from "@iconify/react";
import { NavBar } from "@/components/Blocks/Navbar";
import { Footer } from "@/components/Blocks/Footer";
import { useLanguage } from "@/context/language-context";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitRecruitmentApplication } from "@/app/actions/recruitment";
import { careers, getCareerById, isCareerExpired } from "@/data/careers";

interface UploadedCv {
  name: string;
  size: number;
  type: string;
  base64: string;
}

function ApplyFormContent() {
  const { locale } = useLanguage();
  const searchParams = useSearchParams();
  const jobs = careers;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isFr = locale === "fr";

  // Lecture du paramètre URL
  const initialJobId = searchParams.get("job") || "spontaneous";

  // État du formulaire
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Fichier CV
  const [cvFile, setCvFile] = useState<UploadedCv | null>(null);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    jobId: initialJobId,
    jobTitle: "",
    experienceLevel: "1-3 ans",
    portfolioOrResumeUrl: "",
    message: "",
  });

  // Mise à jour du titre du job lorsque jobId change
  useEffect(() => {
    if (formData.jobId === "spontaneous") {
      setFormData((prev) => ({
        ...prev,
        jobTitle: isFr ? "Candidature spontanée" : "Spontaneous application",
      }));
    } else {
      const found = jobs.find((j) => j.id === formData.jobId);
      if (found) {
        setFormData((prev) => ({
          ...prev,
          jobTitle: !isFr && found.titleEn ? found.titleEn : found.title,
        }));
      }
    }
  }, [formData.jobId, isFr, jobs]);

  // Synchronisation avec l'URL param initial
  useEffect(() => {
    if (initialJobId) {
      setFormData((prev) => ({ ...prev, jobId: initialJobId }));
    }
  }, [initialJobId]);

  const selectedJob =
    formData.jobId && formData.jobId !== "spontaneous"
      ? getCareerById(formData.jobId)
      : undefined;
  const isSelectedJobExpired = selectedJob ? isCareerExpired(selectedJob) : false;
  const selectedJobDeadline = selectedJob
    ? !isFr && selectedJob.deadlineEn
      ? selectedJob.deadlineEn
      : selectedJob.deadline
    : undefined;

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrorMessage(null);
  };

  // Traitement de l'upload du CV
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Limite à 5 Mo
    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      setErrorMessage(
        isFr
          ? "Le fichier est trop volumineux. La taille maximale autorisée est de 5 Mo."
          : "File is too large. Maximum allowed size is 5 MB."
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Extraction de la partie Base64 pure (sans le data:application/pdf;base64,)
      const base64 = result.split(",")[1] || "";

      setCvFile({
        name: file.name,
        size: file.size,
        type: file.type || "application/octet-stream",
        base64,
      });
      setErrorMessage(null);
    };
    reader.onerror = () => {
      setErrorMessage(
        isFr
          ? "Erreur lors de la lecture du fichier."
          : "Error reading the uploaded file."
      );
    };
    reader.readAsDataURL(file);
  };

  const removeCvFile = () => {
    setCvFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Validation par étape
  const validateStep = (step: number): boolean => {
    if (isSelectedJobExpired) {
      setErrorMessage(
        isFr
          ? "La date limite de candidature pour cette offre est expirée."
          : "The application deadline for this role has expired."
      );
      return false;
    }

    if (step === 1) {
      if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
        setErrorMessage(
          isFr ? "Veuillez renseigner votre nom complet." : "Please provide your full name."
        );
        return false;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
        setErrorMessage(
          isFr ? "Veuillez indiquer une adresse email valide." : "Please provide a valid email."
        );
        return false;
      }
      if (!formData.phone.trim() || formData.phone.trim().length < 6) {
        setErrorMessage(
          isFr
            ? "Veuillez renseigner votre numéro de Téléphone ou WhatsApp."
            : "Please provide your Phone or WhatsApp number."
        );
        return false;
      }
      if (!formData.city.trim()) {
        setErrorMessage(
          isFr
            ? "Veuillez renseigner votre addresse."
            : "Please provide your address."
        );
        return false;
      }
    } else if (step === 2) {
      if (!formData.jobId) {
        setErrorMessage(
          isFr ? "Veuillez sélectionner un poste visé." : "Please select an open position."
        );
        return false;
      }
    } else if (step === 3) {
      if (!formData.message.trim() || formData.message.trim().length < 10) {
        setErrorMessage(
          isFr
            ? "Veuillez ajouter quelques mots de présentation (minimum 10 caractères)."
            : "Please write a short introduction (minimum 10 characters)."
        );
        return false;
      }
    }
    setErrorMessage(null);
    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 3));
    }
  };

  const handlePrev = () => {
    setErrorMessage(null);
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSelectedJobExpired || !validateStep(3)) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const result = await submitRecruitmentApplication({
        ...formData,
        cvFile: cvFile || undefined,
        locale: isFr ? "fr" : "en",
      });

      if (result.success) {
        setSubmitSuccess(true);
      } else {
        setErrorMessage(result.message);
      }
    } catch {
      setErrorMessage(
        isFr
          ? "Une erreur imprévue est survenue. Veuillez réessayer."
          : "An unexpected error occurred. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepsMeta = [
    { number: "01", label: isFr ? "Présentez vous" : "Let us know you" },
    { number: "02", label: isFr ? "En plus" : "And more" },
    { number: "03", label: isFr ? "Finaliser" : "Finalize" },
  ];

  const backHref =
    formData.jobId && formData.jobId !== "spontaneous" && getCareerById(formData.jobId)
      ? `/career/${formData.jobId}`
      : "/career";

  return (
    <div className="max-w-3xl mx-auto w-full">
      {/* En-tête / Retour */}
      <div className="mb-8">
        <Link
          href={backHref}
          className="inline-flex  mb-4"
        >
          <Button variant={"outline"}>
            <Icon icon="bytesize:arrow-left" className="size-3.5" />
            <span>
              {backHref !== "/career"
                ? isFr
                  ? "Retour"
                  : "Back"
                : isFr
                  ? "Retour aux offres carrières"
                  : "Back to career opportunities"}
            </span>
          </Button>
        </Link>

        <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-foreground">
          {isFr ? "Rejoindre l'équipe Safaridew" : "Join the Safaridew Team"}
        </h1>

        {/* <p className="mt-2 text-sm sm:text-base text-muted-foreground leading-relaxed">
          {isFr
            ? "Postulez en 3 étapes simples. Vos informations et votre CV sont directement transmis à notre pôle RH à Lubumbashi."
            : "Apply in 3 simple steps. Your profile and CV will be reviewed directly by our hiring team in Lubumbashi."}
        </p> */}
      </div>

      {/* Écran de Succès */}
      {submitSuccess ? (
        <Card className="border border-emerald-500/30 bg-background/70 dark:bg-zinc-950/70 backdrop-blur-xl p-8 sm:p-12 text-center rounded-none shadow-xl">
          <div className="mx-auto  flex items-center justify-center text-green-500 dark:text-emerald-400 mb-6">
            <Icon icon="andrsrxn:check-circle" className="size-20" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-semibold text-foreground tracking-tight mb-3">
            {isFr ? "Candidature bien reçue !" : "Application Successfully Received!"}
          </h2>

          <p className="text-sm text-muted-foreground leading-relaxed max-w-xl mx-auto mb-6">
            {isFr
              ? `Merci ${formData.fullName} pour votre intérêt pour Safaridew. Un accusé de réception a été envoyé à l'adresse ${formData.email}.`
              : `Thank you ${formData.fullName} for your interest in Safaridew. A confirmation email has been dispatched to ${formData.email}.`}
          </p>

          {cvFile && (
            <div className="mb-6 inline-flex items-center gap-2 px-3 py-1.5 bg-muted/40 border border-border/60 text-xs  text-muted-foreground">
              <Icon icon="lucide:file-check" className="size-3.5 text-emerald-500" />
              <span>{isFr ? "CV joint :" : "Attached CV:"} {cvFile.name}</span>
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/career">
              <Button className="rounded-none  text-xs gap-2">
                <Icon icon="andrsrxn:chair-gaming" className="size-5" />
                <span>{isFr ? "Voir les autres offres" : "Browse other roles"}</span>
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="rounded-none  text-xs">
                <span>{isFr ? "Retour à l'accueil" : "Back to Home"}</span>
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        /* Formulaire par étapes */
        <Card className="border border-border/80 bg-background/60 dark:bg-zinc-950/60 backdrop-blur-xl rounded-none shadow-xl">
          {/* Indicateur d'étapes (Stepper minimaliste) */}
          <div className="border-b border-border/70 p-4 sm:p-6 bg-muted/20">
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              {stepsMeta.map((s, idx) => {
                const stepIdx = idx + 1;
                const isActive = currentStep === stepIdx;
                const isPassed = currentStep > stepIdx;

                return (
                  <div
                    key={s.number}
                    className={`flex flex-col gap-1 border-t-2 pt-2 transition-colors ${isActive
                      ? "border-amber-500 text-foreground"
                      : isPassed
                        ? "border-emerald-500 text-muted-foreground"
                        : "border-border/60 text-muted-foreground/60"
                      }`}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] ">
                      <span>{s.number}</span>
                      {isPassed && (
                        <Icon icon="lucide:check" className="size-3 text-emerald-500" />
                      )}
                    </div>
                    <span className="text-xs font-medium truncate">{s.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <CardContent className="p-6 sm:p-8 space-y-6">
              {/* Alerte offre expirée */}
              {isSelectedJobExpired && (
                <div className="p-4 border border-destructive/40 bg-destructive/10 text-destructive space-y-3">
                  <div className="flex items-start gap-2.5 text-xs leading-relaxed">
                    <Icon icon="lucide:clock-alert" className="size-4 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-semibold">
                        {isFr
                          ? `Offre expirée${selectedJobDeadline ? ` (date limite : ${selectedJobDeadline})` : ""}`
                          : `Offer expired${selectedJobDeadline ? ` (deadline: ${selectedJobDeadline})` : ""}`}
                      </p>
                      <p className="text-destructive/90">
                        {isFr
                          ? "Les candidatures pour ce poste sont désormais closes. Vous ne pouvez plus postuler à cette offre, mais vous pouvez choisir un autre poste actif ou soumettre une candidature spontanée."
                          : "Applications for this role are now closed. You can no longer apply for this offer, though you may select another active position or submit a spontaneous application."}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pl-6">
                    {currentStep !== 2 && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setCurrentStep(2);
                          setErrorMessage(null);
                        }}
                        className="h-7 text-xs border-destructive/40 text-destructive hover:bg-destructive hover:text-white"
                      >
                        {isFr ? "Choisir un autre poste" : "Choose another role"}
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setFormData((prev) => ({ ...prev, jobId: "spontaneous" }));
                        setErrorMessage(null);
                      }}
                      className="h-7 text-xs border-destructive/40 text-destructive hover:bg-destructive hover:text-white"
                    >
                      {isFr ? "Passer en candidature spontanée" : "Switch to spontaneous application"}
                    </Button>
                  </div>
                </div>
              )}

              {/* Message d'erreur */}
              {errorMessage && (
                <div className="p-3.5 text-xs  bg-destructive/10 border border-destructive/30 text-destructive flex items-center gap-2">
                  <Icon icon="lucide:alert-circle" className="size-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* ÉTAPE 1 : COORDONNÉES */}
              {currentStep === 1 && (
                <div className="space-y-5 animate-in fade-in-50 duration-200">
                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold text-foreground">
                      {isFr ? "1. À propos de vous" : "1. About you"}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {isFr
                        ? "Ces informations nous permettront de vous joindre rapidement."
                        : "This information allows us to get in touch promptly."}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="fullName" className="text-xs ">
                        {isFr ? "Nom complet *" : "Full Name *"}
                      </Label>
                      <Input
                        id="fullName"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        placeholder={isFr ? "John Doe" : "e.g. John Doe"}
                        className=""
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-xs ">
                        {isFr ? "Adresse Email *" : "Email Address *"}
                      </Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="exemple@email.com"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-xs ">
                        {isFr ? "Téléphone ou WhatsApp *" : "Phone or WhatsApp *"}
                      </Label>
                      <Input
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="+243 970 000 000"
                        required
                      />
                    </div>

                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="city" className="text-xs ">
                        {isFr ? "Ville et Pays de résidence" : "City and Country of residence"}
                      </Label>
                      <Input
                        id="city"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        placeholder={isFr ? "Ex: Lubumbashi, RDC" : "e.g. Lubumbashi, DRC"}
                        className="rounded-none bg-background/80"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ÉTAPE 2 : POSTE & CV */}
              {currentStep === 2 && (
                <div className="space-y-5 animate-in fade-in-50 duration-200">
                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold text-foreground">
                      {isFr ? "2. Postule pour" : "2. Apply for"}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {isFr
                        ? "Qui êtes-vous, à quoi êtes-vous bon ?"
                        : "Who are you, what are you good at?"}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="jobId" className="text-xs ">
                        {isFr ? "Poste sollicité *" : "Position applied for *"}
                      </Label>
                      <select
                        id="jobId"
                        name="jobId"
                        value={formData.jobId}
                        onChange={handleInputChange}
                        className="w-full h-10 px-3 py-2 bg-background/80 border border-border/80 text-foreground text-sm rounded-none focus:outline-none focus:ring-1 focus:ring-amber-500"
                      >
                        {jobs.map((j) => {
                          const expired = isCareerExpired(j);
                          return (
                            <option key={j.id} value={j.id} disabled={expired}>
                              {!isFr && j.titleEn ? j.titleEn : j.title} ({j.department})
                              {expired ? ` — ${isFr ? "Expirée" : "Expired"}` : ""}
                            </option>
                          );
                        })}
                        <option value="spontaneous">
                          {isFr
                            ? "— Autre rôle / Candidature spontanée —"
                            : "— Other role / Spontaneous application —"}
                        </option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="experienceLevel" className="text-xs ">
                        {isFr ? "Niveau d'expérience globale" : "Experience Level"}
                      </Label>
                      <select
                        id="experienceLevel"
                        name="experienceLevel"
                        value={formData.experienceLevel}
                        onChange={handleInputChange}
                        className="w-full h-10 px-3 py-2 bg-background/80 border border-border/80 text-foreground text-sm rounded-none focus:outline-none focus:ring-1 focus:ring-amber-500"
                      >
                        <option value="Étudiant / Débutant">
                          {isFr ? "Débutant / Premier emploi (< 1 an)" : "Junior / Entry (< 1 yr)"}
                        </option>
                        <option value="1-3 ans">1 à 3 ans</option>
                        <option value="3-5 ans">3 à 5 ans</option>
                        <option value="5-8 ans">5 à 8 ans</option>
                        <option value="+8 ans">+8 ans (Senior / Lead)</option>
                      </select>
                    </div>

                    {/* CHAMP D'UPLOAD DU FICHIER CV */}
                    <div className="space-y-2 pt-1">
                      <Label className="text-xs  flex items-center justify-between">
                        <span>{isFr ? "Votre CV" : "Your Resume / CV (PDF or Word)"}</span>
                        <span className="text-[11px] text-muted-foreground">Max 5 Mo</span>
                      </Label>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        onChange={handleFileChange}
                        className="hidden"
                        id="cv-upload-input"
                      />

                      {cvFile ? (
                        <div className="p-3.5 border border-amber-500/50 bg-amber-500/5 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <Icon icon="lucide:file-text" className="size-5 text-amber-500 shrink-0" />
                            <div className="truncate">
                              <p className="text-xs font-medium text-foreground truncate">{cvFile.name}</p>
                              <p className="text-[11px] text-muted-foreground ">
                                {Math.round(cvFile.size / 1024)} Ko • {isFr ? "Prêt à l'envoi" : "Ready"}
                              </p>
                            </div>
                          </div>

                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={removeCvFile}
                            className="text-xs text-muted-foreground hover:text-destructive h-8 px-2"
                          >
                            <Icon icon="lucide:trash-2" className="size-3.5" />
                          </Button>
                        </div>
                      ) : (
                        <div
                          onClick={() => fileInputRef.current?.click()}
                          className="border border-dashed border-border/80 hover:border-amber-500/80 bg-background/40 hover:bg-muted/30 p-6 text-center cursor-pointer transition-colors group"
                        >
                          <Icon
                            icon="lucide:upload-cloud"
                            className="size-8 text-muted-foreground group-hover:text-amber-500 mx-auto mb-2 transition-colors"
                          />
                          <p className="text-xs font-medium text-foreground">
                            {isFr ? "Cliquez pour choisir un fichier" : "Click to select file"}
                          </p>
                          <p className="text-[11px] text-muted-foreground mt-1 ">
                            {isFr ? "Formats acceptés : PDF, DOC, DOCX" : "Accepted formats: PDF, DOC, DOCX"}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* LIEN OPTIONNEL PORTFOLIO / LINKEDIN */}
                    <div className="space-y-2 pt-2">
                      <Label htmlFor="portfolioOrResumeUrl" className="text-xs ">
                        {isFr
                          ? "Lien Portfolio / LinkedIn / GitHub (Optionnel)"
                          : "Portfolio / LinkedIn / GitHub link (Optional)"}
                      </Label>
                      <Input
                        id="portfolioOrResumeUrl"
                        name="portfolioOrResumeUrl"
                        value={formData.portfolioOrResumeUrl}
                        onChange={handleInputChange}
                        placeholder="https://linkedin.com/in/... ou Google Drive / Behance"
                        className="rounded-none bg-background/80"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ÉTAPE 3 : MOTIVATION & ENVOI */}
              {currentStep === 3 && (
                <div className="space-y-5 animate-in fade-in-50 duration-200">
                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold text-foreground">
                      {isFr ? "Récapitulatif" : "Overview"}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {isFr
                        ? "Pourquoi vous ? Ajoutez une note en bas."
                        : "Why you? Add a note below."}
                    </p>
                  </div>

                  {/* Récapitulatif rapide */}
                  <div className="p-3.5 bg-muted/30 border border-border/60 text-xs  space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{isFr ? "Candidat :" : "Candidate:"}</span>
                      <span className="font-semibold">{formData.fullName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{isFr ? "Poste visé :" : "Target role:"}</span>
                      <span className="text-amber-500 font-semibold">{formData.jobTitle}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{isFr ? "Contact :" : "Contact:"}</span>
                      <span>
                        {formData.email} • {formData.phone}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{isFr ? "CV joint :" : "Attached CV:"}</span>
                      <span className={cvFile ? "text-emerald-500 font-medium" : "text-muted-foreground"}>
                        {cvFile ? `${cvFile.name} (${Math.round(cvFile.size / 1024)} Ko)` : (isFr ? "Aucun fichier joint" : "No file attached")}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message" className="text-xs ">
                      {isFr ? "Message & Présentation *" : "Presentation & Motivation *"}
                    </Label>
                    <Textarea
                      id="message"
                      name="message"
                      rows={5}
                      value={formData.message}
                      onChange={handleInputChange}
                      placeholder={
                        isFr
                          ? "Présentez brièvement vos réalisations majeures et ce qui vous motive à collaborer avec Safaridew..."
                          : "Briefly share your key achievements and what excites you about Safaridew..."
                      }
                      className="rounded-none bg-background/80 leading-relaxed "
                      required
                      minLength={150}
                      maxLength={2500}
                    />

                    <div className="text-right">
                      <span className="text-sm text-gray-500 dark:text-gray-400">{formData.message.length}/2500</span>
                    </div>

                  </div>
                </div>
              )}

              {/* Boutons d'action par étape */}
              <div className="pt-4 flex items-center justify-between border-t border-border/60">
                {currentStep > 1 ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrev}
                    disabled={isSubmitting}
                    className=" gap-2"
                  >
                    <Icon icon="bytesize:arrow-left" className="size-3.5" />
                    <span>{isFr ? "Précédent" : "Previous"}</span>
                  </Button>
                ) : (
                  <div />
                )}

                {currentStep < 3 ? (
                  <Button
                    type="button"
                    onClick={handleNext}
                    disabled={isSelectedJobExpired}
                    className="rounded-none text-xs gap-2 bg-foreground text-background hover:text-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>{isFr ? "Continuer" : "Next step"}</span>
                    <Icon icon="bytesize:arrow-right" className="size-3.5" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    size="lg"
                    disabled={isSubmitting || isSelectedJobExpired}
                    className="disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Icon icon="lucide:loader-2" className="size-3.5 animate-spin" />
                        <span>{isFr ? "Envoi en cours..." : "Submitting..."}</span>
                      </>
                    ) : (
                      <>
                        <Icon icon="lucide:send" className="size-3.5" />
                        <span>{isFr ? "Envoyer ma candidature" : "Submit application"}</span>
                      </>
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </form>
        </Card>
      )}
    </div>
  );
}

export default function ApplyPage() {
  return (
    <main className="relative min-h-screen flex flex-col overflow-x-hidden bg-background text-foreground transition-colors selection:bg-amber-500 selection:text-white">
      <NavBar />

      <section className="relative pt-32 sm:pt-40 pb-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
        <Suspense
          fallback={
            <div className="py-20 text-center text-xs  text-muted-foreground flex items-center justify-center gap-2">
              <Icon icon="lucide:loader-2" className="size-4 animate-spin text-amber-500" />
              <span>Chargement du formulaire...</span>
            </div>
          }
        >
          <ApplyFormContent />
        </Suspense>
      </section>

      <Footer />
    </main>
  );
}
