export type Locale = "fr" | "en";

export interface ArticleContent {
  title: string;
  excerpt: string;
  lead: string;
  sections: {
    heading?: string;
    paragraphs: string[];
    bulletPoints?: {
      title?: string;
      desc: string;
    }[];
  }[];
  cta?: {
    label: string;
    url: string;
    external?: boolean;
    hint?: string;
  };
}

export interface ArticleItem {
  slug: string;
  thumbnail: string;
  images?: string[];
  publishedAt: string;
  category: {
    fr: string;
    en: string;
  };
  readTime: {
    fr: string;
    en: string;
  };
  fr: ArticleContent;
  en: ArticleContent;
}

export const articles: ArticleItem[] = [
  {
    slug: "lancement-projet-vira",
    thumbnail:
      "https://i.pinimg.com/736x/5a/b2/74/5ab274e0577d622404295596f2f05724.jpg",
    images: [
      "https://i.pinimg.com/736x/5a/b2/74/5ab274e0577d622404295596f2f05724.jpg",
      "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1556742049-0a67c5574f73?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=1200&auto=format&fit=crop"
    ],
    publishedAt: "2026-11-10",
    category: {
      fr: "Mobilité & Transport",
      en: "Mobility & Transport",
    },
    readTime: {
      fr: "4 min de lecture",
      en: "4 min read",
    },
    fr: {
      title:
        "Lancement de Vira : la solution de mobilité qui réinvente la réservation de billets et désengorge les gares en RDC",
      excerpt:
        "Découvrez Vira, l'application mobile et le réseau de guichets autonomes par QR Code qui transforment le voyage interurbain en Afrique centrale.",
      lead:
        "Safaridew annonce officiellement le lancement de Vira, une plateforme technologique moderne dédiée aux déplacements interurbains. En combinant une application mobile fluide et un concept inédit de guichets autonomes par QR Code, Vira élimine les longues files d'attente aux guichets physiques et redéfinit l'expérience du voyageur en République démocratique du Congo.",
      sections: [
        {
          heading: "1. Réservation mobile de billets de bus et d'avion interurbains",
          paragraphs: [
            "Jusqu'à présent, réserver un trajet interurbain exigeait souvent de se rendre physiquement en gare ou en agence plusieurs heures, voire plusieurs jours à l'avance, sans garantie sur la disponibilité des places ou la stabilité des tarifs.",
            "L'application mobile Vira permet aux voyageurs de comparer en temps réel les horaires et tarifs des compagnies de transport partenaires, de choisir leur siège et de réserver directement depuis leur smartphone. Dès la validation du paiement par Mobile Money (M-Pesa, Airtel Money, Orange Money) ou carte bancaire, un e-billet sécurisé doté d'un QR code unique et infalsifiable est généré.",
          ],
        },
        {
          heading: "2. Les guichets autonomes par QR Code : zéro attroupement en gare",
          paragraphs: [
            "L'une des innovations majeures apportées par Safaridew avec Vira réside dans le déploiement de guichets autonomes devant les agences de transport et les gares routières.",
            "Pendant les heures de pointe et les veilles de fêtes, les guichets physiques font face à des afflux massifs d'usagers, entraînant des bousculades et une saturation des équipes au comptoir. Vira résout ce goulet d'étranglement grâce à un dispositif simple et hautement efficace :",
          ],
          bulletPoints: [
            {
              title: "Des affiches et bornes visuelles :",
              desc: "Installées à l'entrée des agences et dans les halls d'attente, affichant des QR Codes dynamiques.",
            },
            {
              title: "Un scan instantané :",
              desc: "Le passager scanne le code avec l'appareil photo de son smartphone pour accéder immédiatement au portail de réservation dédié de la compagnie.",
            },
            {
              title: "Désengorgement massif :",
              desc: "En moins de deux minutes, plusieurs voyageurs effectuent simultanément leur achat en toute autonomie. Les guichets physiques se désengorgent considérablement et les attroupements sont totalement évités.",
            },
          ],
        },
        {
          heading: "3. Conçu pour nos réalités locales et panafricaines",
          paragraphs: [
            "Développée par les équipes d'ingénieurs de Safaridew à Lubumbashi, Vira intègre une architecture résiliente adaptée aux conditions de connectivité locales, avec un contrôle des billets fonctionnant même hors-ligne pour les agents d'embarquement.",
            "La plateforme ouvre également ses API aux compagnies de transport souhaitant digitaliser l'ensemble de leur flotte et centraliser leur comptabilité.",
          ],
        },
      ],
      cta: {
        label: "Accéder à la plateforme Vira",
        url: "https://vira.safaridew.com",
        external: true,
        hint: "Visitez VIRA pour explorer le service ou intégrer votre compagnie",
      },
    },
    en: {
      title:
        "Launching Vira: The Mobility Platform Revolutionizing Ticket Booking and Relieving Station Bottlenecks in the DRC",
      excerpt:
        "Discover Vira, the mobile app and autonomous QR Code ticketing network transforming intercity travel across Central Africa.",
      lead:
        "Safaridew officially announces the rollout of Vira, an innovative technological platform dedicated to intercity travel. Combining a user-friendly mobile application and autonomous QR Code kiosks, Vira ends congested physical queues and redefines the passenger travel experience in the Democratic Republic of the Congo.",
      sections: [
        {
          heading: "1. Seamless Mobile Booking for Intercity Bus & Airline Tickets",
          paragraphs: [
            "Historically, booking an intercity trip often required travelers to make lengthy trips to bus terminals or flight offices days ahead, without real-time seat transparency or schedule reliability.",
            "With the Vira mobile application, passengers view live timetables, compare verified transport providers, select seats, and complete booking directly on their smartphone. Once paid via Mobile Money (M-Pesa, Airtel Money, Orange Money) or bank card, a digital e-ticket with a secure tamper-proof verification code is delivered instantly.",
          ],
        },
        {
          heading: "2. Autonomous QR Code Terminals: Ending Terminal Crowds",
          paragraphs: [
            "One of Safaridew's standout innovations with Vira is the installation of autonomous ticketing points right outside transit agencies and stations.",
            "During peak morning and evening departures, counters become bottlenecked with overwhelming crowds. Vira resolves this challenge with an effortless, scalable solution:",
          ],
          bulletPoints: [
            {
              title: "High-visibility signage & kiosks:",
              desc: "Prominently stationed posters with dynamic QR Codes placed right outside agencies and waiting lobbies.",
            },
            {
              title: "Instant smartphone scan:",
              desc: "Travelers scan the code using their phone camera and are instantly taken to the carrier's dedicated portal.",
            },
            {
              title: "Massive queue reduction:",
              desc: "In under two minutes, dozens of passengers book independently at the same time. Ticket counter congestion vanishes, avoiding queues and physical crowds.",
            },
          ],
        },
        {
          heading: "3. Engineered for African Network & Payment Realities",
          paragraphs: [
            "Engineered by Safaridew in Lubumbashi, Vira operates on a resilient architecture optimized for local connectivity conditions, including offline ticket verification for boarding agents.",
            "The platform also provides open APIs for transport companies eager to automate fleet ticketing and streamline financial reconciliation.",
          ],
        },
      ],
      cta: {
        label: "Visit Vira Platform",
        url: "https://vira.safaridew.com",
        external: true,
        hint: "Visit VIRA to discover the service or onboard your fleet",
      },
    },
  },
  {
    slug: "nouvelle-adresse-safaridew-lubumbashi",
    thumbnail:
      "https://i.pinimg.com/1200x/29/d3/3d/29d33d53b5d6bbf42ea0daff706319ae.jpg",
    images: [
      "https://i.pinimg.com/1200x/29/d3/3d/29d33d53b5d6bbf42ea0daff706319ae.jpg",
      "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1200&auto=format&fit=crop"
    ],
    publishedAt: "2026-11-05",
    category: {
      fr: "Vie de l'entreprise • Locaux",
      en: "Company Life • Headquarters",
    },
    readTime: {
      fr: "2 min de lecture",
      en: "2 min read",
    },
    fr: {
      title:
        "Safaridew s'installe au cœur de Lubumbashi : découvrez notre nouvelle adresse",
      excerpt:
        "Retrouvez désormais nos équipes au Numéro 17, Avenue Kilela Balanda à Lubumbashi, au sein d'un espace moderne dédié à l'innovation numérique.",
      lead:
        "Afin d'accompagner la croissance de nos activités et d'offrir un cadre de travail optimal à notre équipe, Safaridew a le plaisir de vous annoncer son installation dans de nouveaux locaux spacieux et modernes, situés au centre de la ville de Lubumbashi.",
      sections: [
        {
          heading: "Une adresse centrale pour mieux vous accueillir",
          paragraphs: [
            "Notre nouvelle adresse officielle est : Numéro 17, Avenue Kilela Balanda, Lubumbashi, province du Haut-Katanga, République démocratique du Congo.",
            "Facilement accessible, ce nouvel emplacement nous rapproche de nos partenaires institutionnels, des startups émergentes et des entreprises que nous accompagnons chaque jour dans leur transformation digitale.",
          ],
        },
        {
          heading: "Un hub dédié à l'ingénierie et à la créativité",
          paragraphs: [
            "Conçus pour favoriser la collaboration interdisciplinaire, nos nouveaux bureaux abritent nos pôles de développement mobile et web, nos laboratoires d'intelligence artificielle ainsi que notre studio de branding et design.",
            "C'est ici que sont imaginées, conçues et déployées les solutions technologiques qui façonnent le paysage numérique congolais et panafricain.",
          ],
          bulletPoints: [
            {
              title: "Accessibilité directe :",
              desc: "Situé à proximité des grands axes de communication et du centre névralgique de Lubumbashi.",
            },
            {
              title: "Espaces d'échanges :",
              desc: "Salles de réunion équipées pour des sessions de brainstorming, démonstrations de prototypes et revues de projets.",
            },
            {
              title: "Accueil partenaires :",
              desc: "Un cadre chaleureux pour recevoir nos clients, collaborateurs et talents technologiques.",
            },
          ],
        },
        {
          heading: "Venez nous rencontrer !",
          paragraphs: [
            "Que vous ayez un projet à concrétiser, un partenariat à explorer ou simplement envie de découvrir notre écosystème, notre porte vous est grande ouverte.",
          ],
        },
      ],
      cta: {
        label: "Voir sur Google Maps",
        url: "https://maps.app.goo.gl/ibJdk5ge8sGcS9tD8",
        external: true,
        hint: "Numéro 17, Avenue Kilela Balanda, Lubumbashi, RDC",
      },
    },
    en: {
      title:
        "Safaridew Moves to the Heart of Lubumbashi: Discover Our New Headquarters",
      excerpt:
        "Our team has officially relocated to Number 17, Avenue Kilela Balanda in Lubumbashi, in a modern space built for technological innovation.",
      lead:
        "To support the expansion of our technological products and provide an inspiring work environment for our engineers and designers, Safaridew is thrilled to announce our relocation to brand-new headquarters in the business district of Lubumbashi.",
      sections: [
        {
          heading: "A Central Hub to Better Serve You",
          paragraphs: [
            "Our new official office address is: Number 17, Avenue Kilela Balanda, Lubumbashi, Haut-Katanga, Democratic Republic of the Congo.",
            "Centrally located, this new space places us closer to commercial partners, emerging African startups, and enterprise clients undergoing digital transformation.",
          ],
        },
        {
          heading: "An Environment Built for Engineering & Creativity",
          paragraphs: [
            "Engineered to spark cross-functional collaboration, our new offices host our mobile and web development units, AI integration labs, and our brand design studio.",
            "This is where impactful solutions shaping Central Africa's digital ecosystem are conceived, tested, and scaled.",
          ],
          bulletPoints: [
            {
              title: "Seamless Accessibility:",
              desc: "Close to prime transit hubs and business centers in central Lubumbashi.",
            },
            {
              title: "Collaborative Spaces:",
              desc: "Modern meeting rooms equipped for prototype demos, workshops, and strategic project reviews.",
            },
            {
              title: "Partner Hospitality:",
              desc: "A warm and professional environment to welcome clients, partners, and tech talents.",
            },
          ],
        },
        {
          heading: "Drop By and Say Hello!",
          paragraphs: [
            "Whether you have a digital initiative to launch, a strategic partnership to discuss, or simply want to discover our work, we look forward to welcoming you.",
          ],
        },
      ],
      cta: {
        label: "View on Google Maps",
        url: "https://maps.app.goo.gl/ibJdk5ge8sGcS9tD8",
        external: true,
        hint: "Number 17, Avenue Kilela Balanda, Lubumbashi, DRC",
      },
    },
  },
];

