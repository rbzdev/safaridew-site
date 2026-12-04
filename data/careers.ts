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
    description: isEn ? job.descriptionEn || job.description : job.description,
    points: isEn ? job.pointsEn || job.points : job.points,
    requirements: isEn
      ? job.requirementsEn || job.requirements || []
      : job.requirements || [],
    image: job.image?.trim() || undefined,
  };
}
