// Central place for everything personal on the site — edit here, not in the components.

export const site = {
  name: 'Dmytro Zahorodnii',
  handle: 'dmytrozahor',
  role: 'Full-stack Java Developer',
  company: { name: 'EnBW', url: 'https://www.enbw.com' },
  tagline: 'Full-stack Java development and mathematics — building software for the energy transition.',
  location: 'Karlsruhe, Germany',
  // Telegram channel the site's posts go to (the workflow posts there via the TELEGRAM_CHAT_ID secret).
  // Fill in once the channel exists, e.g. { channel: '@mychannel', url: 'https://t.me/mychannel', note: 'in Ukrainian' }.
  // While empty, the Telegram links in the footer and on the blog page are hidden.
  telegram: { channel: '@wellpaka', url: 'https://t.me/wellpaka', note: 'in Ukrainian' },
  description:
    'Personal site of Dmytro Zahorodnii, Full-stack Java Developer at EnBW. Articles on mathematics, programming and more.',

  // Pictures: drop your files into public/img/ and point these at them,
  // e.g. avatar: '/img/profile.jpg', banner: '/img/banner.jpg', portrait: '/img/about.jpg'.
  // Until then the GitHub avatar and a purple gradient banner are used.
  avatar: 'https://avatars.githubusercontent.com/u/39193746?v=4',
  banner: '',
  portrait: '',

  // Analytics: PostHog (EU cloud), cookieless: nothing is stored in the visitor's browser, so no
  // consent banner. Paste the project API key (starts with phc_) here, or set the repository
  // variable POSTHOG_KEY. While both are empty, no analytics code is loaded at all.
  analytics: {
    posthogKey: 'phc_Aqw2A8ajPVuhSB3eJFFxd3dCmqg8oepGt8GJst9xS97i',
    posthogHost: 'https://eu.i.posthog.com',
  },

  // Used for the "Edit on GitHub" / "Discuss on GitHub" links on every post.
  repo: { owner: 'dmytrozahor', name: 'dmitrijza', branch: 'main' },

  socials: [
    // { label: 'LinkedIn', href: 'https://www.linkedin.com/in/<your-handle>', icon: 'linkedin' },
    // { label: 'Email', href: 'mailto:you@example.com', icon: 'mail' },
    { label: 'RSS', href: '/rss.xml', icon: 'rss' },
  ],

  projects: [
    {
      name: 'Fides',
      href: 'https://github.com/FidesDE',
      description: 'Robust real property management and trading platform.',
      tags: ['real estate', 'platform'],
      featured: true,
      // Optional: rows of the spec sheet on /projects/ (leave out what isn't settled), and a related article.
      spec: { Domain: 'Real estate', Type: 'Platform' } as Record<string, string>,
    },
    {
      name: 'BULP',
      href: 'https://github.com/dmytrozahor/BULP',
      description: 'Evidence-based lexicon for exploring the history and regional variation of Ukrainian word forms.',
      tags: ['Ukrainian', 'NLP', 'corpus'],
      featured: false,
      article: { href: '/articles/bulp-etymology-through-nlp/', label: 'Read the article' },
    },
    {
      name: 'jminima',
      href: 'https://github.com/dmytrozahor/jminima',
      description: 'Minimalistic declarative JVM instrumentation library on top of ASM.',
      tags: ['jvm', 'bytecode'],
      featured: false,
      article: { href: '/articles/jvm-bytecode-instrumentation-with-asm/', label: 'Related article' },
    },
    {
      name: 'keiko-plugin-inspector',
      href: 'https://github.com/dmytrozahor/keiko-plugin-inspector',
      description: 'Bukkit/Spigot/Bungee plugin inspector with runtime connectivity and file access control.',
      tags: ['security', 'minecraft'],
      featured: false,
    },
  ],
};

export type Project = (typeof site.projects)[number];

// Article categories. The key is what you put in an article's front-matter: `category: mathematics`.
// Rename `title` / `description` freely; changing a key also changes its URL (/articles/category/<key>/).
export const categories = {
  mathematics: {
    kicker: 'Field notes · 01',
    subtitle: 'Proofs, structures & the maths behind the code',
    illustration: 'math',
    title: 'Mathematics',
    description: 'Proofs, algorithms and the maths behind the code: number theory, linear algebra, probability.',
    icon: 'sigma',
  },
  programming: {
    kicker: 'Field guide · 02',
    subtitle: 'Full-stack Java, the JVM & distributed systems',
    illustration: 'network',
    title: 'Programming',
    description: 'Full-stack Java: the JVM, Spring, concurrency, frontend, architecture and tooling.',
    icon: 'code',
  },
  personal: {
    kicker: 'Essays · 03',
    subtitle: 'Engineering practice, AI & the craft',
    illustration: 'orbit',
    title: 'Beyond Code',
    description: 'Essays beyond code: engineering practice, AI, career and learning.',
    icon: 'spark',
  },
} as const;

export type Category = keyof typeof categories;
export const categoryKeys = Object.keys(categories) as [Category, ...Category[]];

