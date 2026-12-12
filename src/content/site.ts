/**
 * POSIDONIA — website content.
 *
 * Everything a non-developer may need to change lives in this file:
 * company details, contact settings, founder names/photos and all section copy.
 * The pages are pre-rendered from this file at build time, so search engines
 * see the full text. After editing, run `npm run build` (or keep `npm run dev`
 * running — the page reloads automatically).
 *
 * Accuracy rules for anyone editing this file:
 *  - Do not add performance figures, certifications, awards, investment or
 *    partnerships unless they are real and documented.
 *  - Keep product statuses honest ("In development" / "Future research").
 */

/* ------------------------------------------------------------------ */
/* Company & contact settings                                          */
/* ------------------------------------------------------------------ */

export const company = {
  name: 'POSIDONIA',
  location: 'Cyprus',
  /** IANA time zone used for the "local time in Cyprus" clock. */
  timeZone: 'Asia/Nicosia',
  /** Year shown in the copyright line. */
  copyrightYear: 2026,

  /**
   * Public URL of the deployed site, ending with "/".
   * Used for the canonical link, social-sharing image and sitemap.
   */
  siteUrl: 'https://ruslanfsb.github.io/Sait-fof-POSIDONIA/',

  /** Public contact email, e.g. 'hello@your-domain.com'. Empty = "To be published". */
  email: '',

  /**
   * Contact form & anonymous statistics backend (Supabase, EU — Frankfurt).
   * The publishable key is public by design (it can only add rows, not read
   * them), but it is still kept out of the source code: the build reads it from
   * the SUPABASE_PUBLISHABLE_KEY environment variable (GitHub → Settings →
   * Secrets and variables → Actions → Variables).
   * Without the key the form falls back to email (if set) or stays inactive.
   */
  supabase: {
    url: 'https://ddqhkazkhntmcpiwvvkx.supabase.co',
    publishableKey: process.env.SUPABASE_PUBLISHABLE_KEY ?? '',
    /** Record anonymous page views (no cookies, no IP addresses). */
    analytics: true,
  },

  /** Optional third-party form endpoint (e.g. Formspree). Used only if Supabase is not configured. */
  formEndpoint: '',

  /** Social profiles. Only entries with a URL are shown. */
  socials: [
    { label: 'LinkedIn', url: '' },
    { label: 'Instagram', url: '' },
  ] as { label: string; url: string }[],
};

/* ------------------------------------------------------------------ */
/* SEO                                                                 */
/* ------------------------------------------------------------------ */

export const seo = {
  title: 'POSIDONIA — Sustainable Materials from Mediterranean Seagrass | Cyprus',
  description:
    'POSIDONIA is a Cyprus-based startup developing natural insulation and eco-plastic from responsibly sourced, beach-cast Posidonia oceanica — the start of a new family of sustainable materials.',
  ogImageAlt: 'POSIDONIA — From the Mediterranean. For a Sustainable Future.',
  themeColor: '#123F37',
};

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

export const navigation = [
  { id: 'story', label: 'Story' },
  { id: 'about', label: 'About' },
  { id: 'innovations', label: 'Materials' },
  { id: 'sustainability', label: 'Responsibility' },
  { id: 'team', label: 'Team' },
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'faq', label: 'FAQ' },
];

/* ------------------------------------------------------------------ */
/* Hero + story ("From sea to material")                               */
/* ------------------------------------------------------------------ */

export const hero = {
  eyebrow: 'Sustainable materials · Cyprus',
  /** Rendered as two lines; the word in `accent` is set in italics. */
  title: ['From the Mediterranean.', 'For a Sustainable Future.'],
  accent: 'Mediterranean.',
  lead: 'Transforming Mediterranean seagrass into innovative materials for a more sustainable world.',
  primaryCta: { label: 'Explore Our Vision', href: '#about' },
  secondaryCta: { label: 'Partner With Us', href: '#partner' },
  stage: 'Early-stage · Research & prototype development',
  coordinates: '35° N · 33° E — Cyprus',
  scrollHint: 'Scroll to follow a leaf from sea to material',
};

export type ChapterTheme = 'sea' | 'shore' | 'lab';

export interface Chapter {
  id: string;
  numeral: string;
  kicker: string;
  title: string;
  text: string[];
  theme: ChapterTheme;
  fact?: { text: string; source: { label: string; url: string } };
  commitment?: string;
  showProcess?: boolean;
  cta?: { label: string; href: string };
}

export const story = {
  label: 'From sea to material',
  chapters: [
    {
      id: 'story',
      numeral: 'I',
      kicker: 'The plant',
      title: 'A flowering plant, not a seaweed.',
      text: [
        'Posidonia oceanica grows only in the Mediterranean Sea. Like plants on land it has roots, creeping stems called rhizomes and ribbon-like leaves — and it can flower and bear fruit.',
        'Its meadows shelter marine life, store carbon in the seabed and soften wave energy along the coast.',
      ],
      theme: 'sea',
      fact: {
        text: 'Posidonia beds are listed as a priority habitat in Annex I of the EU Habitats Directive.',
        source: {
          label: 'EU Publications Office',
          url: 'https://op.europa.eu/publication/manifestation_identifier/PUB_KH0125197ENN',
        },
      },
    },
    {
      id: 'chapter-renewal',
      numeral: 'II',
      kicker: 'Renewal',
      title: 'Every year, the meadow lets go.',
      text: [
        'The plant sheds its older leaves, especially in autumn. Currents and waves carry them towards the shore.',
      ],
      theme: 'sea',
    },
    {
      id: 'chapter-shore',
      numeral: 'III',
      kicker: 'Stage 01 · Responsible sourcing',
      title: 'What the sea brings ashore.',
      text: [
        'On the beach, the leaves build up into deposits known as banquettes, together with rounded fiber balls often called “Neptune balls”.',
        'These deposits help protect shorelines from erosion and return nutrients to coastal ecosystems. They are not simply waste.',
      ],
      theme: 'shore',
      commitment:
        'We never harvest living meadows. We work only with suitable beach-cast material, collected legally with the necessary permissions — and deposits that matter stay where they are.',
    },
    {
      id: 'chapter-preparation',
      numeral: 'IV',
      kicker: 'Stage 02 · Material preparation',
      title: 'Clean, dry, ready.',
      text: ['Sand, salt and impurities are removed, and the material is dried in a controlled way.'],
      theme: 'lab',
    },
    {
      id: 'chapter-fiber',
      numeral: 'V',
      kicker: 'Stage 03 · Fiber processing',
      title: 'From leaf to fiber.',
      text: ['The leaves are separated, opened and graded into fibers suited to each application.'],
      theme: 'lab',
    },
    {
      id: 'chapter-material',
      numeral: 'VI',
      kicker: 'Stage 04 · Product development',
      title: 'From fiber to material.',
      text: [
        'Fibers become loose-fill insulation, insulation boards and an eco-plastic — all three in development.',
      ],
      theme: 'lab',
      showProcess: true,
      cta: { label: 'Meet the materials', href: '#innovations' },
    },
  ] satisfies Chapter[],
  processNote: 'A proposed process we are researching and refining — not an operating production line.',
};

/** The six stages of the proposed process (shown in the last chapter). */
export const processStages = [
  { title: 'Responsible sourcing', shown: true },
  { title: 'Material preparation', shown: true },
  { title: 'Fiber processing', shown: true },
  { title: 'Product development', shown: true },
  { title: 'Testing & validation', shown: false },
  { title: 'Future manufacturing', shown: false },
];

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

export const about = {
  label: 'About POSIDONIA',
  /** Large statement; words wrapped in *asterisks* are set in italics. */
  statement:
    'POSIDONIA is a startup from Cyprus giving a *second life* to what the Mediterranean washes ashore — developing natural insulation and an eco-plastic from suitable, legally collected beach-cast seagrass, and building the research base for a *new family of materials*.',
  philosophy:
    'Nature provides valuable resources. Technology and responsible innovation can help transform them into practical solutions for the future.',
  pillars: [
    {
      title: 'Mission',
      text: 'To transform Mediterranean marine plant resources into innovative, useful and environmentally responsible products while supporting circular economy principles.',
    },
    {
      title: 'Vision',
      text: 'To become a recognized European innovator in sustainable materials derived from Mediterranean seagrass.',
    },
    {
      title: 'Approach',
      text: 'Start with practical applications, validate them through testing, then expand — combining scientific research, modern manufacturing and commercial viability.',
    },
  ],
  facts: [
    { label: 'Based in', value: 'Cyprus' },
    { label: 'Founded by', value: 'Four young entrepreneurs' },
    { label: 'Stage', value: 'Research & prototyping' },
    { label: 'Focus', value: 'Materials from marine plant fibers' },
  ],
};

/* ------------------------------------------------------------------ */
/* Innovations                                                         */
/* ------------------------------------------------------------------ */

export type ProductArt = 'loosefill' | 'boards' | 'ecoplastic';

export interface Product {
  name: string;
  /** Short status line shown on the card — keep it honest. */
  statusLabel: string;
  summary: string;
  base: string;
  applications: string;
  focusLabel: string;
  focus: string[];
  note?: string;
  art: ProductArt;
  /** Caption for the magnified "micro-structure" illustration. */
  micro: string;
}

export const innovations = {
  label: 'Materials',
  title: 'One plant. *Three materials* in development.',
  intro:
    'Our first products are two natural insulation materials for buildings and an eco-plastic. They are the beginning of a wider materials platform — and every claim about them will wait for testing.',
  products: [
    {
      name: 'Loose-Fill Insulation',
      statusLabel: 'In development · First prototypes',
      summary:
        'Processed Posidonia fibers as loose-fill insulation for wall cavities, roof structures, attic spaces and other suitable construction applications.',
      base: 'Processed beach-cast Posidonia fibers',
      applications: 'Wall cavities · Roof structures · Attic spaces',
      focusLabel: 'Under investigation',
      focus: ['Thermal performance', 'Acoustic properties', 'Durability', 'Environmental impact'],
      note: 'Performance will be stated only after testing.',
      art: 'loosefill',
      micro: 'Open, tangled fibers',
    },
    {
      name: 'Insulation Boards',
      statusLabel: 'In development',
      summary:
        'Rigid and semi-rigid panels that combine processed fibers with natural or low-impact binding systems, for selected building insulation applications.',
      base: 'Processed fibers + natural or low-impact binders',
      applications: 'Selected building insulation applications',
      focusLabel: 'Research areas',
      focus: [
        'Binding systems',
        'Pressing & forming',
        'Thermal conductivity',
        'Moisture & fire performance',
        'Industrial scalability',
      ],
      art: 'boards',
      micro: 'Pressed fibers held by a binder',
    },
    {
      name: 'Eco-Plastic',
      statusLabel: 'In development · Early research',
      summary:
        'A bio-based plastic material that combines processed Posidonia fibers with suitable binders or biopolymers — for products where conventional plastic could be partly replaced.',
      base: 'Processed fibers + suitable binders or biopolymers',
      applications: 'Products where conventional plastic could be partly replaced',
      focusLabel: 'Research areas',
      focus: [
        'Fiber–biopolymer formulations',
        'Strength & flexibility',
        'Molding & processing',
        'Moisture behavior',
        'End-of-life options',
      ],
      note: 'Biodegradability, compostability or food-contact suitability will be claimed only after testing.',
      art: 'ecoplastic',
      micro: 'Fibers embedded in a polymer matrix',
    },
  ] satisfies Product[],
  future: {
    label: 'Future research',
    title: 'Where the material could go next',
    items: [
      'Sustainable packaging',
      'Molded fiber products',
      'Composite panels',
      'Decorative interior materials',
      'Consumer products',
    ],
    note: 'Ideas for later research stages — not products in development.',
  },
  disclaimer:
    'Illustrations are conceptual — not photographs or micrographs. No POSIDONIA product is commercially available or certified at this stage.',
};

/* ------------------------------------------------------------------ */
/* Sustainability                                                      */
/* ------------------------------------------------------------------ */

export const sustainability = {
  label: 'Responsibility',
  title: 'Responsibility is part of the *material*.',
  intro:
    'A material that comes from the sea carries a responsibility to the sea. These principles guide every decision we make — from where material is collected to what we say about our products.',
  commitmentsTitle: 'What we commit to',
  commitments: [
    'No harvesting of living Posidonia meadows.',
    'Collection only with the required permissions and in line with local rules.',
    'Deposits that serve an ecological role stay where they are.',
    'No environmental or performance claims without supporting evidence.',
  ],
  principles: [
    {
      title: 'Marine ecosystem protection',
      text: 'Living meadows are never harvested. Protecting Posidonia habitats comes before any commercial interest.',
    },
    {
      title: 'Responsible resource use',
      text: 'We work only with suitable beach-cast material, collected legally and in ways that respect coastal ecology.',
    },
    {
      title: 'Circular economy',
      text: 'We investigate how a naturally renewed material can become a long-lasting product, instead of relying entirely on newly extracted resources.',
    },
    {
      title: 'Materials innovation',
      text: 'Natural origin is a starting point, not a guarantee. Our products must meet real technical requirements.',
    },
    {
      title: 'Evidence before claims',
      text: 'We will describe performance or reduced dependence on conventional resources only where testing and data support it.',
    },
    {
      title: 'Long-term responsibility',
      text: 'We aim to work with scientists, authorities and coastal communities to build a sourcing model that can last.',
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Team                                                                */
/* ------------------------------------------------------------------ */

export interface Founder {
  /** Leave empty until the founder's name should be published. */
  name: string;
  /** Path to a square photo in /public, e.g. 'team/ceo.jpg'. Leave empty for the generated portrait. */
  photo: string;
  monogram: string;
  role: string;
  summary: string;
  responsibilities: string[];
}

export const team = {
  label: 'Team',
  title: 'Four founders. *One shared ambition.*',
  intro:
    'POSIDONIA was founded in Cyprus by four young entrepreneurs. We bring fresh thinking, speed and long-term commitment to a field that needs new ideas — and we organize our work like the company we intend to become, with clear ownership of every area.',
  founders: [
    {
      name: '',
      photo: '',
      monogram: 'CEO',
      role: 'Chief Executive Officer',
      summary: 'Leads the company and turns its long-term vision into an actionable strategy.',
      responsibilities: [
        'Company leadership & business strategy',
        'Long-term development planning',
        'Team coordination',
        'Marketing strategy & brand management',
        'Digital infrastructure, website & online presence',
        'Technology strategy',
      ],
    },
    {
      name: '',
      photo: '',
      monogram: 'PD',
      role: 'Head of Product Development',
      summary: 'Leads material research and turns raw fiber into working prototypes.',
      responsibilities: [
        'Material research',
        'Product formulations',
        'Prototype development',
        'Technical testing & product quality',
        'New applications & material properties',
      ],
    },
    {
      name: '',
      photo: '',
      monogram: 'MO',
      role: 'Head of Manufacturing & Operations',
      summary: 'Designs how POSIDONIA materials will be processed and produced.',
      responsibilities: [
        'Production planning & processes',
        'Equipment selection',
        'Workshop organization',
        'Raw material processing & logistics',
        'Production efficiency & future automation',
      ],
    },
    {
      name: '',
      photo: '',
      monogram: 'BD',
      role: 'Head of Business Development & Partnerships',
      summary: 'Builds the relationships that take POSIDONIA from research to market.',
      responsibilities: [
        'Strategic partnerships',
        'Investor communication',
        'Supplier & customer relationships',
        'Commercial negotiations',
        'Networking & new opportunities',
      ],
    },
  ] satisfies Founder[],
};

/* ------------------------------------------------------------------ */
/* Roadmap & future manufacturing                                      */
/* ------------------------------------------------------------------ */

export const roadmap = {
  label: 'Roadmap',
  title: 'A staged path from *prototype* to production.',
  intro:
    'Each stage builds on evidence from the one before. We move forward when results justify it — not to a fixed calendar.',
  stages: [
    {
      title: 'Research & Prototyping',
      text: 'Development of initial material concepts and physical samples.',
      current: true,
    },
    {
      title: 'Testing & Validation',
      text: 'Technical testing, optimization, and assessment of commercial viability.',
      current: false,
    },
    {
      title: 'Pilot Production',
      text: 'Development of a small-scale manufacturing process and initial market partnerships.',
      current: false,
    },
    {
      title: 'Industrial Expansion',
      text: 'Scaling manufacturing, increasing automation, and exploring European markets.',
      current: false,
    },
  ],
  currentLabel: 'We are here',
  focusTitle: 'Current focus',
  focus: [
    'Developing our first insulation prototypes',
    'Researching eco-plastic formulations',
    'Researching suitable processing methods',
    'Investigating material properties',
    'Evaluating production costs',
    'Studying industrial manufacturing possibilities',
    'Exploring future product applications',
    'Establishing relationships with potential partners',
    'Preparing our business development strategy',
  ],
  competition:
    'In 2027 we are preparing to take part in a student entrepreneurship competition in Cyprus, with the possibility of advancing to a European final in Luxembourg.',
  facility: {
    label: 'Future manufacturing',
    title: 'A modern facility in Cyprus — the plan.',
    text: [
      'Our long-term goal is a manufacturing facility in Cyprus designed to grow with demand and to support several product categories over time.',
      'We intend to begin with a combination of manual work and industrial equipment, then automate suitable stages as demand grows and automation becomes economically justified.',
    ],
    caption: 'Concept layout — a future plan, not an existing facility.',
    zones: [
      'Raw material reception & storage',
      'Cleaning & preparation',
      'Sand & impurity separation',
      'Drying',
      'Fiber processing',
      'Loose-fill production',
      'Board manufacturing',
      'Packaging',
      'Quality control',
      'Finished product storage',
      'Research & development',
    ],
  },
};

/* ------------------------------------------------------------------ */
/* Partnerships & investment                                           */
/* ------------------------------------------------------------------ */

export interface Audience {
  id: string;
  label: string;
  /** Value preselected in the contact form. Must match a contact topic. */
  topic: string;
  seek: string;
  offer: string;
}

export const partnership = {
  label: 'Partnerships & Investment',
  title: 'Let’s Build the Future of Sustainable Materials.',
  intro:
    'We are looking for people and organizations who want to help a new material move from the workbench to real buildings and products. Choose who you are — early conversations shape what we build next.',
  audiences: [
    {
      id: 'investors',
      label: 'Investors',
      topic: 'investment',
      seek: 'Early conversations with investors interested in sustainable materials and the circular economy, as we prepare the next stages of development.',
      offer: 'A clear view of our development plan, research approach and roadmap — and regular, honest updates on what testing shows.',
    },
    {
      id: 'research',
      label: 'Research & science',
      topic: 'research',
      seek: 'Research institutions and material scientists for characterization and joint research: thermal, acoustic, mechanical, moisture and fire behavior, formulations and binders.',
      offer: 'An underexplored natural fiber to study, and a motivated team ready to prepare samples and work through experiments together.',
    },
    {
      id: 'industry',
      label: 'Manufacturers & suppliers',
      topic: 'manufacturing',
      seek: 'Processing, forming and molding know-how, and equipment for cleaning, drying and fiber processing.',
      offer: 'A long-term partner planning a manufacturing facility in Cyprus, with production designed in from the start.',
    },
    {
      id: 'construction',
      label: 'Construction',
      topic: 'construction',
      seek: 'Real-world requirements for insulation products, and future pilot applications.',
      offer: 'Early input into product design — so our materials fit how buildings are actually built.',
    },
    {
      id: 'sustainability',
      label: 'Sustainability organizations',
      topic: 'sustainability',
      seek: 'Guidance on responsible sourcing and coastal stewardship.',
      offer: 'A firm commitment to protect living meadows — and to make no environmental claims without evidence.',
    },
  ] satisfies Audience[],
  seekLabel: 'What we are looking for',
  offerLabel: 'What you can expect from us',
  cta: 'Start a conversation',
  disclaimer:
    'POSIDONIA is an early-stage company. Nothing on this website is an offer of securities or a promise of financial returns.',
};

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

export const faq = {
  label: 'FAQ',
  title: 'Questions, answered *honestly*.',
  items: [
    {
      q: 'Is Posidonia a seaweed?',
      a: 'No. Posidonia oceanica is a flowering marine plant with roots, rhizomes and leaves, found only in the Mediterranean Sea. It forms underwater meadows rather than growing like algae.',
    },
    {
      q: 'Do you harvest living seagrass meadows?',
      a: 'Never. We work only with suitable beach-cast material — leaves that the plant has already shed — collected legally and with the necessary permissions.',
    },
    {
      q: 'Isn’t it better to leave beach-cast Posidonia on the beach?',
      a: 'Often, yes. Beach-cast deposits help protect shorelines from erosion and return nutrients to coastal ecosystems. That is why we do not aim to remove them all: deposits that serve an ecological role stay where they are, and any collection must follow local rules and responsible coastal management.',
    },
    {
      q: 'Can I buy your products?',
      a: 'Not yet. Loose-fill insulation, insulation boards and eco-plastic are all in development. None of them is commercially available or certified at this stage.',
    },
    {
      q: 'How well do your materials insulate?',
      a: 'We do not publish performance figures yet. Thermal, acoustic, moisture and fire behavior must be validated through appropriate testing first — we will share results only when they are supported by data.',
    },
    {
      q: 'Is the eco-plastic biodegradable?',
      a: 'This has not been tested. We will make claims about biodegradability, compostability or food-contact suitability only after proper testing.',
    },
    {
      q: 'How can we work with you?',
      a: 'Tell us who you are and what you have in mind through the contact form — research institutions, manufacturers, construction companies, sustainability organizations and investors are all welcome.',
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */

export const contact = {
  label: 'Contact',
  title: 'Start a *conversation*.',
  intro:
    'Whether you represent a research institution, a company or an investor — or you are simply curious about Posidonia — we would be glad to hear from you.',
  emailPending: 'To be published',
  /** Values must match the allowed topics in the database (contact_messages.topic). */
  topics: [
    { value: 'partnership', label: 'Partnership' },
    { value: 'investment', label: 'Investment' },
    { value: 'research', label: 'Research collaboration' },
    { value: 'manufacturing', label: 'Manufacturing & equipment' },
    { value: 'construction', label: 'Construction' },
    { value: 'sustainability', label: 'Sustainability' },
    { value: 'media', label: 'Media' },
    { value: 'other', label: 'Other' },
  ],
};

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

export const footer = {
  description:
    'A Cyprus-based startup researching sustainable materials made from responsibly sourced Mediterranean seagrass.',
  stageNote:
    'POSIDONIA is in research and prototype development. Products described on this website are under development and are not commercially available.',
};

/* ------------------------------------------------------------------ */
/* Photography (Wikimedia Commons, free licences — credit is required) */
/* ------------------------------------------------------------------ */

export interface Photo {
  /** File prefix in public/photos: <name>-<width>.(avif|webp|jpg) */
  name: string;
  width: number;
  height: number;
  /** Available widths; the largest also exists as JPEG. */
  widths: number[];
  alt: string;
  caption: string;
  author: string;
  authorUrl: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
}

export const photos = {
  meadow: {
    name: 'meadow',
    width: 1280,
    height: 853,
    widths: [640, 960, 1280],
    alt: 'A dense Posidonia oceanica meadow underwater',
    caption: 'Posidonia meadow, Calanque de Sormiou, France',
    author: 'Karim Saari',
    authorUrl: 'https://commons.wikimedia.org/wiki/User:Karim_saari',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Posidonia_oceanica_meadow_-_Underwater_observation_and_exploration_-_Calanque_de_Sormiou_-_2022.jpg',
  },
  meadowFish: {
    name: 'meadow-fish',
    width: 1280,
    height: 719,
    widths: [768, 1280],
    alt: 'A Posidonia meadow with a school of salema fish swimming above it',
    caption: 'Posidonia meadow with a school of salema, Calanque de Sormiou, France',
    author: 'Karim Saari',
    authorUrl: 'https://commons.wikimedia.org/wiki/User:Karim_saari',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Posidonia_oceanica_meadow_and_school_of_Salema_porgy_-_Exploration_and_observation_-_Calanque_de_Sormiou_-_June_2022.jpg',
  },
  neptuneBall: {
    name: 'neptune-ball',
    width: 1280,
    height: 960,
    widths: [768, 1280],
    alt: 'A Neptune ball of Posidonia fibers on a sandy Mediterranean beach',
    caption: 'Neptune ball — Posidonia fibers rolled by the waves',
    author: 'Ezu (Martino A. Sabia)',
    authorUrl: 'https://www.flickr.com/photos/ezu/',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Posidonia_oceanica_spheroid.jpg',
  },
} satisfies Record<string, Photo>;

/** Full-bleed photo moment between "About" and "Materials". */
export const band = {
  label: 'The source',
  title: 'Protected. *Never harvested.*',
  text: 'Posidonia meadows are a priority habitat in the EU. We work only with suitable leaves the meadow has already shed — collected legally, with the necessary permissions.',
};

/** Words in the moving band. */
export const marquee = ['Seagrass', 'Fiber', 'Insulation', 'Eco-plastic', 'Cyprus', 'Circular by design'];
