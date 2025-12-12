export interface Team {
  id: string;
  name: string;
  score: number;
  primaryColor: string; // Hex for glow
  bgGradient: string; // Tailwind gradient class
  accentColor: string; // For borders/highlights
  imageUrl: string; // URL da imagem personalizada da equipe
}

export type PointValue = 25 | 50 | 100;

export interface PointAction {
  value: PointValue;
  label: string;
}