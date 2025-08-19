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
export type Framing = 'full-body' | 'Top' | 'Bottom' | 'portrait' | 'left hand' | 'right hand' | 'left leg' | 'right leg' | 'neck';
export type View = 'front' | 'back' | 'three-quarters';
export type ViewAngle = 'Eye-Level' | 'Low Angle' | 'High Angle' | "Worm's-Eye View" | 'Overhead Shot' | 'Fisheye Lens';
export type Theme = 'light' | 'dark';

export type AccessorySlot =
  'wristL' | 'wristR' |
  'handL' | 'handR' |
  'fingerL_thumb' | 'fingerL_index' | 'fingerL_middle' | 'fingerL_ring' | 'fingerL_pinky' |
  'fingerR_thumb' | 'fingerR_index' | 'fingerR_middle' | 'fingerR_ring' | 'fingerR_pinky' |
  'ankleL' | 'ankleR' |
  'feetL' | 'feetR' |
  'neck' |
  'eyeColor' |
  'glasses' |
  'nose' |
  'hair' |
  'earL' | 'earR' |
  'headset';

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
  accessories: {
    [key in AccessorySlot]?: string;
  };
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
  wristItems: ClothingItem[];
  handItems: ClothingItem[];
  fingerItems: ClothingItem[];
  ankleItems: ClothingItem[];
  feetItems: ClothingItem[];
  neckItems: ClothingItem[];
  eyeColorItems: ClothingItem[];
  glassesItems: ClothingItem[];
  noseItems: ClothingItem[];
  hairItems: ClothingItem[];
  earItems: ClothingItem[];
  headsetItems: ClothingItem[];
  savedAt: number; // Timestamp
}

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: number;
}

export interface GalleryPost {
  id: string;
  imageUrl: string;
  creatorId: string;
  creatorName: string;
  createdAt: number;
  likes: number;
  likedBy: string[];
  comments: Comment[];
}
