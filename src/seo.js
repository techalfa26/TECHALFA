export const SITE_URL = "https://techalfa.vercel.app/";
export const SEO_IMAGE_URL = `${SITE_URL}techalfa-logo.png`;

export const SEO_PAGES = [
  {
    path: "/",
    title: "TechAlfa Community | Technology, Innovation & Student Developer Community in Nagpur",
    description: "TechAlfa is a technology and innovation community in Nagpur focused on student development, coding, AI, hackathons, events, collaboration and career opportunities.",
    breadcrumbLabel: "Home",
  },
  {
    path: "/about",
    title: "About TechAlfa | Technology & Innovation Community in Nagpur",
    description: "Learn about TechAlfa, a student developer community in Nagpur connecting students, colleges, and industry through technology, practical learning, and collaboration.",
    breadcrumbLabel: "About",
  },
  {
    path: "/events",
    title: "Hackathons & Tech Events in Nagpur | TechAlfa Community",
    description: "Explore TechAlfa hackathons and tech events in Nagpur, including student challenges, workshops, community activities, and event recaps.",
    breadcrumbLabel: "Events",
  },
  {
    path: "/team",
    title: "Meet the Team | TechAlfa Community Nagpur",
    description: "Meet the TechAlfa Community team in Nagpur: the people supporting student learning, collaboration, technology events, and innovation.",
    breadcrumbLabel: "Team",
  },
  {
    path: "/gallery",
    title: "TechAlfa Event Gallery | Student Tech Community Nagpur",
    description: "Explore photos from TechAlfa Community events, hackathons, and student technology activities in Nagpur.",
    breadcrumbLabel: "Gallery",
  },
  {
    path: "/opportunities",
    title: "Student Opportunities | TechAlfa Community Nagpur",
    description: "Find updates on learning, collaboration, and professional opportunities from the TechAlfa student developer community in Nagpur.",
    breadcrumbLabel: "Opportunities",
  },
  {
    path: "/contact",
    title: "Contact TechAlfa | Technology Community in Nagpur",
    description: "Contact the TechAlfa team about joining, student development, coding, AI, technology events, or collaborating with the community in Nagpur.",
    breadcrumbLabel: "Contact",
  },
  {
    path: "/join",
    title: "Join TechAlfa | Student Developer Community Nagpur",
    description: "Join TechAlfa, a student developer community in Nagpur for coding, AI, hackathons, technology events, collaboration, and innovation.",
    breadcrumbLabel: "Join the community",
  },
  {
    path: "/events/technova-26",
    title: "TECHNOVA '26 | TechAlfa Technology & Innovation",
    description: "Discover TECHNOVA '26, a TechAlfa technology and innovation event in Nagpur featuring coding, AI agent challenges, a startup pitch, and student collaboration.",
    breadcrumbLabel: "TECHNOVA '26",
  },
];

export function canonicalUrlFor(path) {
  return path === "/" ? SITE_URL : `${SITE_URL}${path.slice(1)}`;
}

export function getSeoPage(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const page = SEO_PAGES.find((item) => item.path === path);
  if (page) return page;

  return {
    path,
    title: "Page not found | TechAlfa Community",
    description: "This page could not be found. Explore the TechAlfa Community website.",
    breadcrumbLabel: "Page not found",
    indexable: false,
  };
}

export function createStructuredData(page) {
  if (page.indexable === false) return null;

  const canonicalUrl = canonicalUrlFor(page.path);
  const breadcrumbs = [{ label: "Home", path: "/" }];
  if (page.path.startsWith("/events/")) {
    breadcrumbs.push({ label: "Events", path: "/events" });
  }
  if (page.path !== "/") {
    breadcrumbs.push({ label: page.breadcrumbLabel, path: page.path });
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}#organization`,
        name: "TechAlfa Technology & Innovation",
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: SEO_IMAGE_URL,
          width: 1412,
          height: 1114,
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}#website`,
        name: "TechAlfa Community",
        url: SITE_URL,
        description: SEO_PAGES[0].description,
        publisher: { "@id": `${SITE_URL}#organization` },
      },
      {
        "@type": "WebPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: page.title,
        description: page.description,
        isPartOf: { "@id": `${SITE_URL}#website` },
        breadcrumb: { "@id": `${canonicalUrl}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: breadcrumbs.map((breadcrumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: breadcrumb.label,
          item: canonicalUrlFor(breadcrumb.path),
        })),
      },
    ],
  };
}
