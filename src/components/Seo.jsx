import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { canonicalUrlFor, createStructuredData, getSeoPage, SEO_IMAGE_URL } from "../seo";

function setMetaContent(selector, attribute, value, content) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, value);
    document.head.append(element);
  }
  element.setAttribute("content", content);
}

export default function Seo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const page = getSeoPage(pathname);
    const canonicalUrl = page.indexable === false ? null : canonicalUrlFor(page.path);
    document.title = page.title;
    setMetaContent('meta[name="description"]', "name", "description", page.description);
    setMetaContent(
      'meta[name="robots"]',
      "name",
      "robots",
      page.indexable === false ? "noindex, nofollow" : "index, follow",
    );
    setMetaContent('meta[property="og:title"]', "property", "og:title", page.title);
    setMetaContent('meta[property="og:description"]', "property", "og:description", page.description);
    setMetaContent('meta[property="og:type"]', "property", "og:type", "website");
    setMetaContent('meta[property="og:site_name"]', "property", "og:site_name", "TechAlfa Community");
    setMetaContent('meta[property="og:image"]', "property", "og:image", SEO_IMAGE_URL);
    setMetaContent('meta[property="og:image:alt"]', "property", "og:image:alt", "TechAlfa Technology & Innovation logo");
    setMetaContent('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    setMetaContent('meta[name="twitter:title"]', "name", "twitter:title", page.title);
    setMetaContent('meta[name="twitter:description"]', "name", "twitter:description", page.description);
    setMetaContent('meta[name="twitter:image"]', "name", "twitter:image", SEO_IMAGE_URL);

    if (canonicalUrl) {
      let canonical = document.head.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.setAttribute("rel", "canonical");
        document.head.append(canonical);
      }
      canonical.setAttribute("href", canonicalUrl);
      setMetaContent('meta[property="og:url"]', "property", "og:url", canonicalUrl);

      let structuredData = document.getElementById("techalfa-structured-data");
      if (!structuredData) {
        structuredData = document.createElement("script");
        structuredData.id = "techalfa-structured-data";
        structuredData.type = "application/ld+json";
        document.head.append(structuredData);
      }
      structuredData.textContent = JSON.stringify(createStructuredData(page));
    } else {
      document.head.querySelector('link[rel="canonical"]')?.remove();
      document.head.querySelector('meta[property="og:url"]')?.remove();
      document.getElementById("techalfa-structured-data")?.remove();
    }
    setMetaContent('meta[property="og:locale"]', "property", "og:locale", "en_IN");
  }, [pathname]);

  return null;
}
