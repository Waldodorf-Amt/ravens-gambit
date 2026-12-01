export type Kind = 'Wall' | 'Box' | 'Cylinder' | 'Triangle' | 'Spawn' | 'Objective' | 'Gate' | 'Checkpoint' | 'Zone' | 'Heavy object';
export type Terrain = { id: string; kind: Kind; x: number; y: number; length: number; width: number; height: number; angle: number; presetId?: number; name?: string; color?: string; shape?: 'circle' | 'rectangle' };
