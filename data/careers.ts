import careerOffers from "./careers.json";
import type { Locale } from "./services";

export interface CareerOffer {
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
  image?: string;
}

export const careers: CareerOffer[] = careerOffers as CareerOffer[];

export function getCareerById(id: string): CareerOffer | undefined {
  return careers.find((job) => job.id === id);
}

export function resolveOfferOgImage(image?: string): string {
  const cleanImage = image?.trim();
  if (!cleanImage) {
    return "https://safaridew.com/og-image.png";
  }
  if (cleanImage.startsWith("http://") || cleanImage.startsWith("https://")) {
    return cleanImage;
  }
  return `https://safaridew.com${cleanImage.startsWith("/") ? cleanImage : `/${cleanImage}`}`;
}

const MONTH_MAP: Record<string, number> = {
  janvier: 0,
  janv: 0,
  january: 0,
  jan: 0,
  fevrier: 1,
  fevr: 1,
  february: 1,
  feb: 1,
  mars: 2,
  march: 2,
  mar: 2,
  avril: 3,
  avr: 3,
  april: 3,
  apr: 3,
  mai: 4,
  may: 4,
  juin: 5,
  june: 5,
  jun: 5,
  juillet: 6,
  juil: 6,
  july: 6,
  jul: 6,
  aout: 7,
  august: 7,
  aug: 7,
  septembre: 8,
  sept: 8,
  september: 8,
  sep: 8,
  octobre: 9,
  oct: 9,
  october: 9,
  novembre: 10,
  nov: 10,
  november: 10,
  decembre: 11,
  dec: 11,
  december: 11,
};

function buildEndOfDay(year: number, monthIndex: number, day: number): Date | null {
  const date = new Date(year, monthIndex, day, 23, 59, 59, 999);
  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== monthIndex ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function parseDeadlineDate(deadline?: string): Date | null {
  const raw = deadline?.trim();
  if (!raw) return null;

  // Format ISO : YYYY-MM-DD ou YYYY/MM/DD
  const isoMatch = raw.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (isoMatch) {
    return buildEndOfDay(
      Number(isoMatch[1]),
      Number(isoMatch[2]) - 1,
      Number(isoMatch[3])
    );
  }

  // Format numérique : DD/MM/YYYY ou DD-MM-YYYY
  const dmyMatch = raw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmyMatch) {
    return buildEndOfDay(
      Number(dmyMatch[3]),
      Number(dmyMatch[2]) - 1,
      Number(dmyMatch[1])
    );
  }

  // Format textuel FR/EN (ex: "15 Janvier 2027", "1er février 2026", "January 15, 2027")
  const normalized = raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[,]/g, " ")
    .replace(/\b(\d+)(?:er|eme|st|nd|rd|th)\b/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

  const frTextMatch = normalized.match(/^(\d{1,2})\s+([a-z]+)\s+(\d{4})$/);
  if (frTextMatch) {
    const monthIndex = MONTH_MAP[frTextMatch[2]];
    if (monthIndex !== undefined) {
      return buildEndOfDay(
        Number(frTextMatch[3]),
        monthIndex,
        Number(frTextMatch[1])
      );
    }
  }

  const enTextMatch = normalized.match(/^([a-z]+)\s+(\d{1,2})\s+(\d{4})$/);
  if (enTextMatch) {
    const monthIndex = MONTH_MAP[enTextMatch[1]];
    if (monthIndex !== undefined) {
      return buildEndOfDay(
        Number(enTextMatch[3]),
        monthIndex,
        Number(enTextMatch[2])
      );
    }
  }

  const fallback = new Date(raw);
  if (!Number.isNaN(fallback.getTime())) {
    return buildEndOfDay(
      fallback.getFullYear(),
      fallback.getMonth(),
      fallback.getDate()
    );
  }

  return null;
}

export function isCareerExpired(
  job: Pick<CareerOffer, "deadline" | "deadlineEn">,
  referenceDate: Date = new Date()
): boolean {
  const deadlineDate =
    parseDeadlineDate(job.deadline) ?? parseDeadlineDate(job.deadlineEn);
  if (!deadlineDate) return false;
  return referenceDate.getTime() > deadlineDate.getTime();
}

export function getLocalizedCareer(job: CareerOffer, locale: Locale = "fr") {
  const isEn = locale === "en";
  return {
    id: job.id,
    title: isEn ? job.titleEn || job.title : job.title,
    department: isEn ? job.departmentEn || job.department : job.department,
    contract: isEn ? job.contractEn || job.contract : job.contract,
    location: isEn ? job.locationEn || job.location : job.location,
    openings: job.openings || 1,
    deadline: isEn ? job.deadlineEn || job.deadline : job.deadline,
    isExpired: isCareerExpired(job),
    description: isEn ? job.descriptionEn || job.description : job.description,
    points: isEn ? job.pointsEn || job.points : job.points,
    requirements: isEn
      ? job.requirementsEn || job.requirements || []
      : job.requirements || [],
    image: job.image?.trim() || undefined,
  };
}
