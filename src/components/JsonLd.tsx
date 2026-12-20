import { portfolio } from "@/data/portfolio";

export default function JsonLd() {
  const url = portfolio.siteUrl;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${url}/#website`, url, name: `${portfolio.name} Portfolio`, inLanguage: "en", publisher: { "@id": `${url}/#person` } },
      {
        "@type": "Person",
        "@id": `${url}/#person`,
        name: portfolio.name,
        jobTitle: portfolio.role,
        description: portfolio.tagline,
        url,
        image: `${url}${portfolio.photo}`,
        email: `mailto:${portfolio.links.email}`,
        sameAs: [portfolio.links.github, portfolio.links.linkedin],
        address: { "@type": "PostalAddress", addressRegion: "Gujarat", addressCountry: "IN" },
        worksFor: { "@type": "Organization", name: "Sapphire Software Solutions" },
        alumniOf: [
          { "@type": "CollegeOrUniversity", name: "Smt. S. R. Patel Engineering College, Unjha" },
          { "@type": "EducationalOrganization", name: "Tolani F. G. Polytechnic" },
        ],
        knowsAbout: ["Manual testing", "Software testing", "Bug reporting", "Regression testing", "Technical support", "SQL", "React", "ASP.NET Core"],
      },
      { "@type": "ProfilePage", "@id": `${url}/#profile`, url, mainEntity: { "@id": `${url}/#person` }, isPartOf: { "@id": `${url}/#website` } },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
