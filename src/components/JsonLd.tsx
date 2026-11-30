import { allSkills, identity, projects } from '@/content/portfolio';

/**
 * Structured data for the portfolio: a Person, the profile page itself,
 * and an item list of the eight projects.
 *
 * No URLs are invented here. Project item URLs are their GitHub URLs;
 * live demo URLs are deliberately not included (only two projects have
 * one, and they are already linked from the project data itself).
 */
export default function JsonLd() {
  const personId = identity.githubUrl;

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': personId,
        name: identity.name,
        jobTitle: identity.role,
        description: identity.tagline,
        url: identity.githubUrl,
        email: identity.email,
        sameAs: [identity.githubUrl, identity.linkedinUrl],
        knowsAbout: allSkills,
      },
      {
        '@type': 'ProfilePage',
        mainEntity: { '@id': personId },
      },
      {
        '@type': 'ItemList',
        name: `${identity.name} — Projects`,
        itemListElement: projects.map((project, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'SoftwareSourceCode',
            name: project.title,
            description: project.description,
            url: project.github,
            codeRepository: project.github,
          },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}
