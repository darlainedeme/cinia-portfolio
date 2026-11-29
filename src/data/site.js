export const site = {
  name: 'Cinìa Pietrocola',
  background: 'Italian-Brazilian',
  email: 'mariacristinapietrocola@gmail.com',
  instagram: 'https://www.instagram.com/ciniapietrocola/',
  locations: ['Rio de Janeiro', 'São Paulo'],
  availability: 'Available worldwide',
  services: [
    'Editorial styling',
    'Campaign and commercial styling',
    'Talent and celebrity dressing',
    'Creative direction and shoot production',
  ],
};

export const aboutPortrait = {
  width: 622, height: 840,
  alt: `Cinìa Pietrocola, an ${site.background} fashion stylist, wears dark sunglasses and gold rings and rests her cheek on one hand at a table.`,
  files: [320, 480, 622].map(width => ({
    width,
    webp: 'images/about/cinia-pietrocola-' + width + '.webp',
    avif: 'images/about/cinia-pietrocola-' + width + '.avif',
  })),
};

// Order here controls the contents page and the next-project links.
export const projects = [
  {
    slug: 'a-face-in-colour', title: 'A Face in Colour', context: 'Schön! Magazine',
    category: 'Editorial', year: '2026', photographer: 'Thaïs Vandanezi',
    description: 'Sculpted cobalt hair, lacquered red gloves and a pale bow turn the beauty portrait into a study of silhouette.',
  },
  {
    slug: 'ethel', title: 'Ethel', context: 'Baile da Sephora',
    category: 'Event dressing', year: '2026', photographer: '@lucasafffonso',
    description: 'A blue-and-gold robe opens over black cutouts and feather trim for Ethel’s appearance at Baile da Sephora.',
  },
  {
    slug: 'alma-partida', title: 'Alma Partida', context: 'Numéro Netherlands',
    category: 'Editorial', year: '2026', photographer: 'Gabriel Ponton',
    description: 'On the Rio shoreline, dancers, scarlet flowers and black tailoring move through Gabriel Ponton’s story of belonging.',
  },
  {
    slug: 'monte-das-oliveiras', title: 'Monte das Oliveiras', context: 'L/DANA',
    category: 'Campaign', year: '2026', photographer: 'Anthony Garcia',
    description: 'Olive branches, translucent lace and a pleated ruff frame green stones in a series of intimate jewellery portraits.',
  },
  {
    slug: 'numero-sport', title: 'Numéro Sport', context: 'Lucas Pinheiro Braathen · Numéro Netherlands',
    category: 'Sport cover & film', year: '2026', photographer: 'Thaïs Vandanezi',
    description: 'On coastal rock, Lucas Pinheiro Braathen moves from cobalt technical layers to pale tailoring and a floral jacket.',
  },
  {
    slug: 'gq-hype', title: 'Lucas Pinheiro Braathen', context: 'GQ Hype Brasil',
    category: 'Cover & film', year: '2026', photographer: 'Thaïs Vandanezi',
    description: 'An open checked suit, a white wrap and a pink waistcoat give the GQ cover story three different ways to sit for a portrait.',
  },
  {
    slug: 'aquele-mormaco', title: 'Aquele Mormaço', context: 'BELA for Mormaço',
    category: 'Swimwear', year: '2026', photographer: 'Barbara Brasil',
    description: 'A polka-dot top meets a Dalmatian on Rio’s mosaic pavement, then the pattern returns in red swimwear.',
  },
  {
    slug: 'marina-sena', title: 'Marina Sena', context: 'Cult Gaia',
    category: 'Spring campaign', year: '2026', photographer: 'Ivan Erick Menezes',
    description: 'Printed cloth follows roots and leaves before a length of turquoise spills from a bench in Cult Gaia’s spring campaign.',
  },
  {
    slug: 'arc', title: 'Arc', context: 'Andy Villela for Arc',
    category: 'Accessories', year: '2025', photographer: 'Leandro Tumenas',
    description: 'Black chains trace the line of a shoulder, a boot and a bare back against sharply cut tailoring on Andy Villela.',
  },
  {
    slug: 'bananarrara', title: 'Bananarrara', context: 'Styling and production',
    category: 'Accessories', year: '2025', photographer: '@ju_saless',
    description: 'Eye-shaped rings, a striped tie and a hot-pink jacket turn a wall of drinks crates into a set for Bananarrara’s accessories.',
  },
];
