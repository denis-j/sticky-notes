export interface Note {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  createdAt: number;
  // Neue Eigenschaft für den Pfeil (optional)
  targetPosition?: {
    x: number;
    y: number;
  } | null;
}

export interface StorageData {
  [urlKey: string]: Note[];
}

export const NOTE_COLORS = [
  '#fff740', // Gelb (Standard)
  '#feff9c', // Hellgelb
  '#7afcff', // Blau
  '#ff65a3', // Pink
  '#91ff87', // Grün
];
