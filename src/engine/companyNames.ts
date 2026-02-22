import { copycat } from '@snaplet/copycat';

const PREFIXES = [
  'Apex', 'Cascade', 'Meridian', 'Vertex', 'Summit', 'Pinnacle', 'Atlas',
  'Horizon', 'Nexus', 'Quantum', 'Vanguard', 'Eclipse', 'Catalyst',
  'Elevate', 'Forge', 'Nova', 'Prism', 'Zenith', 'Cobalt', 'Ember',
  'Ironclad', 'Mosaic', 'Onyx', 'Radiant', 'Sterling', 'Titan',
  'Beacon', 'Crest', 'Frontier', 'Harbor', 'Keystone', 'Lumen',
  'Orbit', 'Pacific', 'Raven', 'Sapphire', 'Terrace', 'Unity',
  'Vortex', 'Arcadia', 'Blueshift', 'Coral', 'Delphi', 'Falcon',
  'Glacier', 'Helix', 'Ionic', 'Jasper', 'Alpine', 'Crimson',
];

const CORE_WORDS = [
  'Systems', 'Technologies', 'Solutions', 'Analytics', 'Dynamics',
  'Ventures', 'Networks', 'Digital', 'Innovations', 'Consulting',
  'Capital', 'Media', 'Labs', 'Works', 'Logic',
  'Cloud', 'Data', 'Software', 'Health', 'Energy',
  'Research', 'Services', 'Partners', 'Advisory', 'Global',
  'Strategic', 'Creative', 'Design', 'Engineering', 'Intelligence',
];

export function generateCompanyName(seed: string): string {
  const prefix = copycat.oneOf(seed, PREFIXES);
  const core = copycat.oneOf(seed + '_core', CORE_WORDS);
  return `${prefix} ${core}`;
}
