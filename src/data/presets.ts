import { PresetScene } from '../types';

export const ART_STYLES = [
  { id: 'Classic Watercolor', label: 'Soft Classic Watercolor', desc: 'Layered translucent washes, soft edges, and delicate pencil linework' },
  { id: 'Textured Chalk & Colored Pencil', label: 'Chalk & Colored Pencil', desc: 'Hand-drawn paper texture with rich tactile grain and warm hatching' },
  { id: 'Whimsical Papercut Collage', label: 'Whimsical Papercut', desc: 'Layered craft paper shapes, subtle drop shadows, and clean folk shapes' },
  { id: 'Ink Wash & Gouache', label: 'Ink Wash & Soft Gouache', desc: 'Opaque velvety paints with classic dip-pen outline accents' },
  { id: 'Cozy Digital Vector', label: 'Cozy Digital Storybook', desc: 'Clean curved geometry, vibrant gradients, and charming minimalist characters' },
  { id: 'Vintage Book Lithograph', label: 'Vintage Fable Litho', desc: 'Nostalgic 19th-century children\'s book printing with soft crosshatching' },
];

export const AGE_GROUPS = [
  { id: 'Toddlers (Ages 2-4)', label: 'Toddlers (2-4 yrs)', desc: 'Simple shapes, bright friendly characters, gentle rhyme rhythm' },
  { id: 'Early Readers (Ages 5-7)', label: 'Early Readers (5-7 yrs)', desc: 'Whimsical adventure, charming story beats, clear vocabulary' },
  { id: 'Chapter Fables (Ages 8+)', label: 'Chapter Fables (8+ yrs)', desc: 'Richer scene detail, magical mystery, atmospheric storytelling' },
];

export const ASPECT_RATIOS = [
  { id: '1:1', label: '1:1 Square Page', cssAspect: 'aspect-square' },
  { id: '4:3', label: '4:3 Landscape Spread', cssAspect: 'aspect-[4/3]' },
  { id: '3:4', label: '3:4 Portrait Book Page', cssAspect: 'aspect-[3/4]' },
  { id: '16:9', label: '16:9 Panoramic Storybook', cssAspect: 'aspect-[16/9]' },
];

export const PRESET_SCENES: PresetScene[] = [
  {
    id: 'fox-lantern',
    category: 'nature',
    title: 'The Hedgehog\'s Glow',
    prompt: 'A tiny curious hedgehog holding a glowing brass lantern under a giant ancient oak tree filled with blue fireflies at twilight.',
    style: 'Classic Watercolor',
    ageGroup: 'Early Readers (Ages 5-7)',
    icon: '✨',
  },
  {
    id: 'bear-bakery',
    category: 'cozy',
    title: 'The Hollow Tree Bakery',
    prompt: 'A friendly fuzzy bear in a flour-dusted apron baking golden berry pies inside a cozy hollow tree kitchen filled with copper pots.',
    style: 'Textured Chalk & Colored Pencil',
    ageGroup: 'Toddlers (Ages 2-4)',
    icon: '🥧',
  },
  {
    id: 'owl-astronomer',
    category: 'magic',
    title: 'The Starlight Lighthouse',
    prompt: 'A wise little owl wearing round spectacles studying a starry glowing celestial map atop a moonlit coastal lighthouse.',
    style: 'Ink Wash & Gouache',
    ageGroup: 'Chapter Fables (Ages 8+)',
    icon: '🦉',
  },
  {
    id: 'squirrel-boat',
    category: 'adventure',
    title: 'The Acorn Sailor',
    prompt: 'A brave red squirrel wearing a tiny sailor hat steering a carved acorn boat down a sparkling forest stream surrounded by floating autumn leaves.',
    style: 'Whimsical Papercut Collage',
    ageGroup: 'Early Readers (Ages 5-7)',
    icon: '⛵',
  },
  {
    id: 'dragon-tea',
    category: 'fable',
    title: 'Tea with the Dragon',
    prompt: 'A gentle emerald dragon holding a tiny porcelain teacup, hosting a garden tea party for three friendly woodland mice in a blooming rose arbor.',
    style: 'Cozy Digital Vector',
    ageGroup: 'Early Readers (Ages 5-7)',
    icon: '🫖',
  },
  {
    id: 'whale-cloud',
    category: 'magic',
    title: 'The Cloud Voyager',
    prompt: 'A majestic blue whale swimming peacefully through pink marshmallow clouds over a tiny sleeping village illuminated by golden stars.',
    style: 'Classic Watercolor',
    ageGroup: 'Toddlers (Ages 2-4)',
    icon: '🐋',
  },
];
