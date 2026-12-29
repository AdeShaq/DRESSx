// What people can choose, in the words they see. The values are what the image model is given, so they stay as they are.

export type Race = 'None' | 'Black American' | 'Black' | 'Asian' | 'Indian' | 'White';
export type BodyType = 'fat' | 'chubby' | 'slim' | 'fit' | 'muscular' | 'model' | 'bulky' | 'shredded';
export type Background = 'Neutral Gray Studio' | 'Black Studio' | 'Outdoor City Street' | 'Beach Sunset' | 'Forest Path' | 'Cozy Cafe' | 'Urban Rooftop' | 'Minimalist White Room' | 'Vibrant Graffiti Wall';
export type Effect = 'None' | 'Movie-Like' | 'Golden Hour' | 'Dreamy' | 'VHS' | 'Black & White' | 'Sepia Tone' | 'High Contrast' | 'Infrared Glow';
export type Framing = 'full-body' | 'half-body' | 'portrait';
export type View = 'front' | 'back' | 'three-quarters';
export type ViewAngle = 'Eye-Level' | 'Low Angle' | 'High Angle' | "Worm's-Eye View" | 'Overhead Shot' | 'Fisheye Lens';

type Choice<T> = { value: T; label: string };

export const RACES: Choice<Race>[] = [
  { value: 'Black', label: 'Black' }, { value: 'Black American', label: 'Black American' }, { value: 'Asian', label: 'Asian' }, { value: 'Indian', label: 'Indian' }, { value: 'White', label: 'White' },
];
export const BUILDS: Choice<BodyType>[] = [
  { value: 'slim', label: 'Slim' }, { value: 'fit', label: 'Fit' }, { value: 'muscular', label: 'Muscular' }, { value: 'shredded', label: 'Lean and cut' },
  { value: 'model', label: 'Runway' }, { value: 'chubby', label: 'Curvy' }, { value: 'fat', label: 'Plus size' }, { value: 'bulky', label: 'Broad' },
];
export const VIEWS: Choice<View>[] = [{ value: 'front', label: 'Front' }, { value: 'three-quarters', label: 'Three-quarter' }, { value: 'back', label: 'Back' }];
export const FRAMINGS: Choice<Framing>[] = [{ value: 'full-body', label: 'Full body' }, { value: 'half-body', label: 'Waist up' }, { value: 'portrait', label: 'Portrait' }];
export const ANGLES: Choice<ViewAngle>[] = [
  { value: 'Eye-Level', label: 'Eye level' }, { value: 'Low Angle', label: 'From below' }, { value: 'High Angle', label: 'From above' }, { value: "Worm's-Eye View", label: 'From the ground' }, { value: 'Overhead Shot', label: 'Straight down' }, { value: 'Fisheye Lens', label: 'Fisheye' },
];

/** Settings, each with the wall and floor the fitting room takes on when you choose it. */
export const SETTINGS: (Choice<Background> & { wall: string; floor: string; dark?: boolean })[] = [
  { value: 'Neutral Gray Studio', label: 'Grey studio', wall: 'linear-gradient(#d3d5d4,#e6e7e5)', floor: 'linear-gradient(#cfd0ce,#b9bab8)' },
  { value: 'Black Studio', label: 'Black studio', wall: 'linear-gradient(#121314,#2b2d2f)', floor: 'linear-gradient(#232527,#0e0f10)', dark: true },
  { value: 'Minimalist White Room', label: 'White room', wall: 'linear-gradient(#f4f4f1,#ffffff)', floor: 'linear-gradient(#ecebe6,#dad9d3)' },
  { value: 'Outdoor City Street', label: 'City street', wall: 'linear-gradient(#a9bccb,#c7ccca 55%,#8f8d88 56%,#a29d95)', floor: 'linear-gradient(#6a6b6c,#4b4c4e)' },
  { value: 'Beach Sunset', label: 'Beach at sunset', wall: 'linear-gradient(#e98a5c,#f6c27e 58%,#3f7f93 59%,#6aa0a5)', floor: 'linear-gradient(#e3c596,#c8a470)' },
  { value: 'Forest Path', label: 'Forest path', wall: 'linear-gradient(#4f6b3c,#7f9455 60%,#3d5230)', floor: 'linear-gradient(#7b6242,#574330)' },
  { value: 'Cozy Cafe', label: 'Café', wall: 'linear-gradient(#5a3b28,#8a5b39 62%,#4a2f20 63%,#5c3b28)', floor: 'linear-gradient(#8f6a4a,#6b4c34)', dark: true },
  { value: 'Urban Rooftop', label: 'Rooftop', wall: 'linear-gradient(#7fa3c4,#d9c9b8 64%,#7d7873 65%,#8b8680)', floor: 'linear-gradient(#a5a19b,#827e79)' },
  { value: 'Vibrant Graffiti Wall', label: 'Graffiti wall', wall: 'linear-gradient(115deg,#e2425b 0 22%,#f3b229 22% 40%,#2a9d8f 40% 61%,#3b5bdb 61% 80%,#f06292 80%)', floor: 'linear-gradient(#8a8b8d,#696a6c)' },
];

/** Finishes, with a rough look of each for the preview only. */
export const FINISHES: (Choice<Effect> & { filter: string })[] = [
  { value: 'None', label: 'Natural', filter: 'none' },
  { value: 'Movie-Like', label: 'Film still', filter: 'contrast(1.12) saturate(.82) brightness(.94)' },
  { value: 'Golden Hour', label: 'Golden hour', filter: 'sepia(.32) saturate(1.45) brightness(1.04)' },
  { value: 'Dreamy', label: 'Dreamy', filter: 'brightness(1.12) contrast(.86) saturate(1.1)' },
  { value: 'VHS', label: 'VHS', filter: 'contrast(.92) saturate(1.5) hue-rotate(-8deg)' },
  { value: 'Black & White', label: 'Black and white', filter: 'grayscale(1) contrast(1.06)' },
  { value: 'Sepia Tone', label: 'Sepia', filter: 'sepia(.85)' },
  { value: 'High Contrast', label: 'High contrast', filter: 'contrast(1.5)' },
  { value: 'Infrared Glow', label: 'Infrared', filter: 'hue-rotate(130deg) saturate(1.7)' },
];

export interface ClothingItem {
  id: string;
  dataUri: string;
  /** A ready-made cut-out, for the sample clothes. */
  cut?: string;
}

export interface ModelConfig {
  id: string;
  race: Race;
  gender: 'male' | 'female';
  bodyType: BodyType;
  selectedTop: string | null;
  selectedBottom: string | null;
  selectedDress: string | null;
  selectedShoe: string | null;
  posePhoto: ClothingItem | null;
}

/** Pieces from the maker's own collections, so there is something to try on straight away. */
export const SAMPLES = [
  { kind: 'top', name: 'tee-enigma' }, { kind: 'top', name: 'jersey-black' }, { kind: 'top', name: 'jersey-white' }, { kind: 'top', name: 'jersey-red' }, { kind: 'bottom', name: 'trousers-black' },
] as const;
