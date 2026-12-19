export const SITE_URL = "https://techalfa.in/";
export const SEO_IMAGE_URL = `${SITE_URL}techalfa-logo.png`;

export const SEO_PAGES = [
  {
    path: "/",
    title: "TechAlfa India | Student Tech Community in Nagpur",
    description: "Join TechAlfa India, Nagpur's student technology community for coding, AI, hackathons, practical learning, collaboration and career opportunities.",
    breadcrumbLabel: "Home",
  },
  {
    path: "/about",
    title: "About TechAlfa India | Student Tech Community",
    description: "Learn how TechAlfa India connects students, colleges and industry through technology, hands-on learning and collaboration in Nagpur.",
    breadcrumbLabel: "About",
  },
  {
    path: "/events",
    title: "Tech Events & Hackathons in Nagpur | TechAlfa India",
    description: "Discover TechAlfa India hackathons, workshops and student technology events in Nagpur, plus highlights from past community programs.",
    breadcrumbLabel: "Events",
  },
  {
    path: "/team",
    title: "Meet the TechAlfa India Team | Nagpur",
    description: "Meet the people supporting student learning, collaboration, innovation and technology events at TechAlfa India in Nagpur.",
    breadcrumbLabel: "Team",
  },
  {
    path: "/gallery",
    title: "TechAlfa India Event Gallery | Nagpur",
    description: "View photos from TechAlfa India hackathons, workshops and student technology events in Nagpur.",
    breadcrumbLabel: "Gallery",
  },
  {
    path: "/opportunities",
    title: "Student Opportunities | TechAlfa India",
    description: "Explore learning, collaboration and professional opportunities from the TechAlfa India student technology community.",
    breadcrumbLabel: "Opportunities",
  },
  {
    path: "/contact",
    title: "Contact TechAlfa India | Nagpur",
    description: "Contact TechAlfa India about joining, student development, technology events or collaborating with our community in Nagpur.",
    breadcrumbLabel: "Contact",
  },
  {
    path: "/join",
    title: "Join TechAlfa India | Student Tech Community",
    description: "Join the TechAlfa India community in Nagpur to learn, build, collaborate and explore coding, AI, hackathons and technology.",
    breadcrumbLabel: "Join the community",
  },
  {
    path: "/privacy-policy",
    title: "Privacy Policy | TechAlfa India",
    description: "Read the TechAlfa India privacy policy covering website forms, data use, Firebase storage, sharing and privacy requests.",
    breadcrumbLabel: "Privacy Policy",
  },
  {
    path: "/terms-and-conditions",
    title: "Terms and Conditions | TechAlfa India",
    description: "Read the TechAlfa India website and community terms covering participation, events, user responsibilities and intellectual property.",
    breadcrumbLabel: "Terms and Conditions",
  },
  {
    path: "/events/techalfa-2-0",
    title: "TECHALFA 2.0 | TechAlfa India",
    description: "Learn about TECHALFA 2.0, TechAlfa India's upcoming technology and innovation event for students, developers and technology enthusiasts.",
    breadcrumbLabel: "TECHALFA 2.0",
  },
  {
    path: "/events/techalfa-1-0",
    title: "TECHALFA 1.0 24-Hour Hackathon | TechAlfa India",
    description: "See highlights from TECHALFA 1.0, TechAlfa India's 24-hour hackathon that brought together more than 150 student teams.",
    breadcrumbLabel: "TECHALFA 1.0",
  },
  {
    path: "/events/rising-india-hackathon",
    title: "Rising India Hackathon | TechAlfa India",
    description: "Learn about TechAlfa India's support for the Rising India Hackathon at Nagpur Institute of Technology, bringing students together to build and share ideas.",
    breadcrumbLabel: "Rising India Hackathon",
  },
  {
    path: "/events/cyber-hunt",
    title: "Cyber Hunt Online Challenge | TechAlfa India",
    description: "Explore Cyber Hunt, TechAlfa India's online cybersecurity challenge that brought 100 teams together to test technical knowledge and problem-solving skills.",
    breadcrumbLabel: "Cyber Hunt",
  },
  {
    path: "/events/technova-26",
    title: "TECHNOVA '26 | TechAlfa India",
    description: "Discover TECHNOVA '26, TechAlfa India's technology and innovation event at Priyadarshini College of Engineering in Nagpur.",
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
  title: "Page not found | TechAlfa India",
  description: "This page could not be found. Explore the TechAlfa India website.",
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
        name: "TechAlfa India",
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: SEO_IMAGE_URL,
          width: 1412,
          height: 1114,
        },
        description: SEO_PAGES[0].description,
        areaServed: [
          { "@type": "City", name: "Nagpur" },
          { "@type": "Country", name: "India" },
        ],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "community enquiries",
          email: "techalfa2026@gmail.com",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}#website`,
        name: "TechAlfa India",
        url: SITE_URL,
        description: SEO_PAGES[0].description,
        inLanguage: "en-IN",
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
