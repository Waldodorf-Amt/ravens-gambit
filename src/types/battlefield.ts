export type Kind = 'Wall' | 'Box' | 'Cylinder' | 'Triangle';
export type Terrain = { id: string; kind: Kind; x: number; y: number; length: number; width: number; height: number; angle: number };
