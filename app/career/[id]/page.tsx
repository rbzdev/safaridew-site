import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { careers, getCareerById, resolveOfferOgImage } from "@/data/careers";
import { CareerOfferDetailClient } from "./CareerOfferDetailClient";

interface CareerDetailPageProps {
  params: Promise<{ id: string }>;
}

function resolveExistingOfferImage(image?: string): string | undefined {
  const cleanImage = image?.trim();
  if (!cleanImage) return undefined;

  if (cleanImage.startsWith("http://") || cleanImage.startsWith("https://")) {
    return cleanImage;
  }

  const normalizedRelative = cleanImage.replace(/^\/+/, "");
  const publicFilePath = path.join(process.cwd(), "public", normalizedRelative);
  return fs.existsSync(publicFilePath) ? `/${normalizedRelative}` : undefined;
}

export async function generateStaticParams() {
  return careers.map((job) => ({
    id: job.id,
  }));
}

export async function generateMetadata({
  params,
}: CareerDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const job = getCareerById(id);

  if (!job) {
    return {
      title: "Offre introuvable",
    };
  }

  const openings = job.openings || 1;
  const title = `${job.title} (${openings} ${openings > 1 ? "postes" : "poste"}) — Carrières`;
  const description = `${job.department} • ${job.location} • ${job.contract} — ${job.description}`;
  const url = `https://safaridew.com/career/${job.id}`;
  const verifiedImage = resolveExistingOfferImage(job.image);
  const hasCustomImage = Boolean(verifiedImage);
  const ogImageUrl = resolveOfferOgImage(verifiedImage);

  const ogImageMeta = hasCustomImage
    ? {
        url: ogImageUrl,
        secureUrl: ogImageUrl,
        alt: `${job.title} — Safaridew Carrières`,
      }
    : {
        url: ogImageUrl,
        secureUrl: ogImageUrl,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: `${job.title} — Safaridew Carrières`,
      };

  return {
    title,
    description,
    alternates: {
      canonical: `/career/${job.id}`,
    },
    openGraph: {
      title: `${job.title} | Safaridew Recrute`,
      description,
      url,
      siteName: "Safaridew",
      type: "website",
      locale: "fr_CD",
      images: [ogImageMeta],
    },
    twitter: {
      card: "summary_large_image",
      title: `${job.title} | Safaridew Recrute`,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function CareerDetailPage({
  params,
}: CareerDetailPageProps) {
  const { id } = await params;
  const job = getCareerById(id);

  if (!job) {
    notFound();
  }

  const verifiedImage = resolveExistingOfferImage(job.image);

  return <CareerOfferDetailClient job={{ ...job, image: verifiedImage }} />;
}
