import type { SiteData } from "@/lib/types";

export default function JsonLd({ data }: { data: SiteData }) {
  const { profile, links, jsonLd } = data;
  const url = profile.siteUrl;
  const sameAs = [links.github, links.linkedin, links.instagram, links.twitter, links.website].filter(Boolean);
  const handle =
    links.instagram?.replace(/\/+$/, "").split("/").pop() ||
    links.linkedin?.replace(/\/+$/, "").split("/").pop() ||
    "";
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${url}/#website`,
        url,
        name: `${profile.name} Portfolio`,
        inLanguage: "en",
        publisher: { "@id": `${url}/#person` },
      },
      {
        "@type": "Person",
        "@id": `${url}/#person`,
        name: profile.name,
        ...(handle ? { alternateName: handle } : {}),
        jobTitle: profile.role,
        description: profile.tagline,
        url,
        mainEntityOfPage: { "@id": `${url}/#profile` },
        image: /^https?:\/\//i.test(profile.photo) ? profile.photo : `${url}${profile.photo}`,
        email: `mailto:${links.email}`,
        sameAs,
        address: {
          "@type": "PostalAddress",
          addressRegion: jsonLd.addressRegion,
          addressCountry: jsonLd.addressCountry,
        },
        hasOccupation: {
          "@type": "Occupation",
          name: profile.role,
          occupationLocation: {
            "@type": "State",
            name: `${jsonLd.addressRegion}, ${jsonLd.addressCountry}`,
          },
        },
        worksFor: { "@type": "Organization", name: jsonLd.worksFor },
        alumniOf: jsonLd.alumniOf.map((name) => ({ "@type": "EducationalOrganization", name })),
        knowsAbout: jsonLd.knowsAbout,
      },
      {
        "@type": "ProfilePage",
        "@id": `${url}/#profile`,
        url,
        mainEntity: { "@id": `${url}/#person` },
        isPartOf: { "@id": `${url}/#website` },
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
    />
  );
}
