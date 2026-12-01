import type { Kind, Terrain } from '../types/battlefield';
export const presets: Record<Kind, [number,number,number]> = {Wall:[6,1,4],Box:[3,3,3],Cylinder:[3.25,3.25,4.9167],Triangle:[4,3,3]};
export const clamp = (n:number,min:number,max:number) => Math.max(min,Math.min(max,n));
export const angle = (n:number) => ((Math.round(n)%360)+360)%360;
export function rotate(x:number,y:number,a:number){const r=a*Math.PI/180;return {x:x*Math.cos(r)-y*Math.sin(r),y:x*Math.sin(r)+y*Math.cos(r)};}
export function makeTerrain(kind:Kind,id:string,x:number,y:number):Terrain {const [length,width,height]=presets[kind];return {id,kind,x,y,length,width,height,angle:0};}
