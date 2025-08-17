export interface ClothingItem {
  id: string;
  dataUri: string;
}

export type PageStatus = 'loading' | 'onboarding' | 'ready';
export type Section = 'models' | 'scene' | 'wardrobe' | 'preview';
export type GenerationMode = 'stock' | 'custom';
export type Race = 'None' | 'Black American' | 'Black' | 'Asian' | 'Indian' | 'White';
export type BodyType = 'fat' | 'chubby' | 'slim' | 'fit' | 'muscular' | 'model' | 'bulky' | 'shredded';
export type Background = 'Neutral Gray Studio' | 'Black Studio' |'Outdoor City Street' | 'Beach Sunset' | 'Forest Path' | 'Cozy Cafe' | 'Urban Rooftop' | 'Minimalist White Room' | 'Vibrant Graffiti Wall';
export type Effect = 'None' | 'Movie-Like' | 'Golden Hour' | 'Dreamy' | 'VHS' | 'Black & White' | 'Sepia Tone' | 'High Contrast' | 'Infrared Glow';
export type Framing = 'full-body' | 'Top' | 'Bottom' | 'portrait';
export type View = 'front' | 'back' | 'three-quarters';
export type ViewAngle = 'Eye-Level' | 'Low Angle' | 'High Angle' | "Worm's-Eye View" | 'Overhead Shot' | 'Fisheye Lens';
export type Theme = 'light' | 'dark';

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

export interface WorkspaceState {
  generationMode: GenerationMode;
  userPhoto: ClothingItem | null;
  models: ModelConfig[];
  view: View;
  viewAngle: ViewAngle;
  framing: Framing;
  background: Background;
  effect: Effect;
  tops: ClothingItem[];
  bottoms: ClothingItem[];
  dresses: ClothingItem[];
  shoes: ClothingItem[];
  savedAt: number; // Timestamp
}
