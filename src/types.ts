export interface ColorSwatch {
  hex: string;
  name: string;
  role: string;
}

export interface StorybookMetadata {
  title: string;
  enhancedPrompt: string;
  caption: string;
  readingAge: string;
  artStyleDescription: string;
  paletteTheme: string;
  storybookMoral?: string;
  colorPalette: ColorSwatch[];
}

export interface StorybookConcept {
  id: string;
  sceneDescription: string;
  style: string;
  ageGroup: string;
  aspectRatio: string;
  metadata: StorybookMetadata;
  image: string | null;
  error?: string | null;
  modelUsed: string;
  createdAt: string;
}

export interface PresetScene {
  id: string;
  category: 'nature' | 'cozy' | 'magic' | 'adventure' | 'fable';
  title: string;
  prompt: string;
  style: string;
  ageGroup: string;
  icon: string;
}
