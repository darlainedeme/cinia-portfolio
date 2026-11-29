// Homepage frames follow the project-page identifiers. The project list supplies the chapter order.
export const chapters = {
  'a-face-in-colour': { spread: 'triptych', outlet: 'Schön! Magazine', frames: ['01', '02', '03'] },
  'ethel': { spread: 'folio', outlet: 'Baile da Sephora', frames: ['02', '01', '03'] },
  'alma-partida': { spread: 'paired', reverse: true, outlet: 'Numéro Netherlands', frames: ['02', '01', '05'] },
  'monte-das-oliveiras': { spread: 'folio', outlet: 'L/DANA', frames: ['02', '01', '03'] },
  'numero-sport': { spread: 'triptych', outlet: 'Numéro Netherlands', frames: ['03', '02', '04'] },
  'gq-hype': { spread: 'folio', reverse: true, outlet: 'GQ Hype Brasil', frames: ['01', '02', '04'] },
  'aquele-mormaco': { spread: 'triptych', outlet: 'Mormaço', frames: ['02', '01', '04'] },
  'marina-sena': { spread: 'folio', outlet: 'Cult Gaia', frames: ['04', '01', '02'] },
  'arc': { spread: 'triptych', outlet: 'Arc', frames: ['01', '02', '04'] },
  'bananarrara': { spread: 'folio', reverse: true, outlet: 'Bananarrara', frames: ['03', '01', '04'] },
};

// Each cutout links back to the photograph it came from.
export const openingFrames = [
  { key: 'bananarrara/03', alt: 'A fuchsia jacket and striped tie frame a woven clutch with an eye motif.' },
  { key: 'numero-sport/07', alt: 'Lucas Pinheiro Braathen in an ivory stand-collar suit with a gold ear ornament.' },
  { key: 'arc/04', alt: 'Andy Villela in a belted black jacket and sculptural necklace, photographed in monochrome.' },
  { key: 'alma-partida/01', alt: 'A barefoot figure in white with fingerless lace gloves and red floral accents.' },
  { key: 'gq-hype/06', alt: 'Lucas Pinheiro Braathen in an all-black suit, standing with one foot turned out.' },
];
