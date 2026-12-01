'use client';
import {useState,useRef} from 'react';
import type {PointerEvent} from 'react';
import type {Kind,Terrain} from '../../types/battlefield';
import {angle,clamp,makeTerrain,rotate} from '../../lib/terrain';
import TerrainShape from './TerrainShape';
type Point={x:number;y:number};
type Anchor={id?:string; x:number;y:number; edge?:'left'|'right'|'top'|'bottom'};
type Dimension={id:number;a:Anchor;b:Anchor;mode:'direct'|'horizontal'|'vertical';offset:number};
type Drag={start:Terrain; x:number;y:number; mode:'move'|'resize'|'rotate'; hx:number;hy:number; before:Terrain[]};
const button='rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm hover:bg-gray-100 disabled:opacity-40';
const field='w-24 rounded-lg border border-gray-300 p-2';
export default function BattlefieldDesigner(){
 const [w,setW]=useState(100),[h,setH]=useState(50),[grid,setGrid]=useState(1),[zoom,setZoom]=useState(100);
 const [items,setItems]=useState<Terrain[]>([]),[selected,setSelected]=useState<string|null>(null),[placing,setPlacing]=useState<Kind|null>(null),[snap,setSnap]=useState(false);
 const [past,setPast]=useState<Terrain[][]>([]),[future,setFuture]=useState<Terrain[][]>([]);
 const svg=useRef<SVGSVGElement>(null), drag=useRef<Drag|null>(null), serial=useRef(0);
 const [measuring,setMeasuring]=useState(false),[first,setFirst]=useState<Anchor|null>(null),[dimensions,setDimensions]=useState<Dimension[]>([]),[mode,setMode]=useState<Dimension['mode']>('direct'),[visible,setVisible]=useState(true),[activeDimension,setActiveDimension]=useState<number|null>(null);
 const dimensionSerial=useRef(0);
 function resolve(a:Anchor):Point|null {if(a.edge)return {x:a.edge==='left'?0:a.edge==='right'?w:a.x,y:a.edge==='top'?0:a.edge==='bottom'?h:a.y};if(!a.id)return a;const t=items.find(t=>t.id===a.id);if(!t)return null;const q=rotate(a.x*t.width,a.y*t.length,t.angle);return {x:t.x+q.x,y:t.y+q.y};}
 function pick(a:Anchor){if(!first){setFirst(a);return;}const id=++dimensionSerial.current;setDimensions(old=>[...old,{id,a:first,b:a,mode,offset:0}]);setFirst(null);setActiveDimension(id);}
 function terrainAnchor(t:Terrain,p:Point):Anchor{const q=rotate(p.x-t.x,p.y-t.y,-t.angle);return {id:t.id,x:q.x/t.width,y:q.y/t.length};}
 const current=items.find(t=>t.id===selected);
 function point(e:PointerEvent){const s=svg.current!;const p=s.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(s.getScreenCTM()!.inverse());}
 function remember(before:Terrain[]){setPast(p=>[...p,before]);setFuture([]);}
 function commit(next:Terrain[]){remember(items);setItems(next);}
 function edit(p:Partial<Terrain>){if(current)commit(items.map(t=>t.id===current.id?{...t,...p}:t));}
 function start(e:PointerEvent,t:Terrain,mode:Drag['mode'],hx=0,hy=0){if(e.button!==0)return;e.stopPropagation();if(measuring){pick(terrainAnchor(t,point(e)));return;}setSelected(t.id);setPlacing(null);const p=point(e);drag.current={start:t,x:p.x,y:p.y,mode,hx,hy,before:items};svg.current!.setPointerCapture(e.pointerId);}
 function move(e:PointerEvent){const d=drag.current;if(!d)return;const p=point(e),t=d.start;let next={...t};const dx=p.x-d.x,dy=p.y-d.y;
 if(d.mode==='move'){const round=(v:number)=>snap?Math.round(v/grid)*grid:v;next.x=clamp(round(t.x+dx),0,w);next.y=clamp(round(t.y+dy),0,h);}
 if(d.mode==='rotate'){next.angle=angle(Math.atan2(p.x-t.x,-(p.y-t.y))*180/Math.PI);}
 if(d.mode==='resize'){const q=rotate(dx,dy,-t.angle);let nw=d.hx?Math.max(.25,t.width+d.hx*q.x):t.width;let nl=d.hy?Math.max(.25,t.length+d.hy*q.y):t.length;
 if(t.kind==='Cylinder'){const size=d.hx&&d.hy?Math.max(nw,nl):d.hx?nw:nl;nw=size;nl=size;}
 const shift=rotate(d.hx*(nw-t.width)/2,d.hy*(nl-t.length)/2,t.angle);next={...t,width:nw,length:nl,x:t.x+shift.x,y:t.y+shift.y};}
 setItems(old=>old.map(o=>o.id===t.id?next:o));}
 function finish(){if(drag.current){remember(drag.current.before);drag.current=null;}}
 function cancel(){if(drag.current){setItems(drag.current.before);drag.current=null;}}
 function place(e:PointerEvent){if(e.button!==0)return;const p=point(e);if(measuring){if(p.x<0||p.x>w||p.y<0||p.y>h)return;const d=[p.x,w-p.x,p.y,h-p.y];const i=d.indexOf(Math.min(...d));const edges=['left','right','top','bottom'] as const;pick(Math.min(...d)<.6?{x:p.x,y:p.y,edge:edges[i]}:{x:snap?clamp(Math.round(p.x/grid)*grid,0,w):p.x,y:snap?clamp(Math.round(p.y/grid)*grid,0,h):p.y});return;}if(placing&&p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h){const round=(v:number)=>snap?Math.round(v/grid)*grid:v;const t=makeTerrain(placing,`${placing[0]}${++serial.current}`,clamp(round(p.x),0,w),clamp(round(p.y),0,h));commit([...items,t]);setSelected(t.id);setPlacing(null);}else setSelected(null);}
 function undo(){if(!past.length)return;setFuture(f=>[items,...f]);setItems(past[past.length-1]);setPast(p=>p.slice(0,-1));setSelected(null);}
 function redo(){if(!future.length)return;setPast(p=>[...p,items]);setItems(future[0]);setFuture(f=>f.slice(1));setSelected(null);}
 const handle=Math.max(.35,(w+12)/150*100/zoom);
 return <main className="min-h-screen bg-[#f4f5f2] text-[#283128]">
 <header className="bg-[#30243e] px-5 py-4 text-white"><div className="mx-auto max-w-7xl"><h1 className="text-xl font-semibold">The Ravens&apos; Gambit</h1><p className="text-sm text-purple-200">Battlefield Designer</p></div></header>
 <div className="mx-auto max-w-7xl space-y-4 p-4">
 <section className="flex flex-wrap items-end gap-4 rounded-xl border border-gray-200 bg-white p-4">
 <label className="flex flex-col gap-1 text-sm">Length (ft)<input key={`w-${w}`} type="number" min={1} max={500} defaultValue={w} onBlur={e=>setW(clamp(Number(e.target.value)||100,1,500))} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur();}} className={field}/></label>
 <label className="flex flex-col gap-1 text-sm">Width (ft)<input key={`h-${h}`} type="number" min={1} max={500} defaultValue={h} onBlur={e=>setH(clamp(Number(e.target.value)||50,1,500))} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur();}} className={field}/></label>
 <div><p className="mb-1 text-sm">Grid size</p><div className="flex gap-1">{[1,5].map(n=><button key={n} aria-pressed={grid===n} className={`${button} ${grid===n?'!bg-[#30243e] text-white':''}`} onClick={()=>setGrid(n)}>{n}′ × {n}′</button>)}</div></div>
 <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={snap} onChange={e=>setSnap(e.target.checked)}/>Snap placement</label>
 </section>
 <section className="overflow-hidden rounded-xl border border-gray-200 bg-white"><div className="flex justify-between p-4"><b>Battlefield</b><span className="text-sm">{w}′ × {h}′</span></div>
 <div className="max-h-[65vh] overflow-auto bg-[#dce1d7] p-4"><div style={{width:`${zoom}%`,minWidth:280}}>
 <svg ref={svg} viewBox={`-6 -6 ${w+12} ${h+12}`} className="block h-auto w-full select-none" style={{touchAction:'none',cursor:placing||measuring?'crosshair':'default'}} onPointerDown={place} onPointerMove={move} onPointerUp={finish} onPointerCancel={cancel} onLostPointerCapture={finish} aria-label="Battlefield map">
 <defs><pattern id="grid" width={grid} height={grid} patternUnits="userSpaceOnUse"><path d={`M${grid} 0H0V${grid}`} fill="none" stroke="#aab5a0" strokeWidth=".07"/></pattern><pattern id="major" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M5 0H0V5" fill="none" stroke="#839077" strokeWidth=".13"/></pattern></defs>
 <rect width={w} height={h} fill="#e8eddf"/><rect width={w} height={h} fill="url(#grid)"/><rect width={w} height={h} fill="url(#major)"/><rect width={w} height={h} fill="none" stroke="#52604b" strokeWidth=".25"/>
 <text x={w/2} y={-2} textAnchor="middle" fontSize="2" fill="#34402e">{w} ft</text><text x={-2} y={h/2} textAnchor="middle" fontSize="2" fill="#34402e" transform={`rotate(-90 -2 ${h/2})`}>{h} ft</text>
 {items.map(t=><g key={t.id} transform={`translate(${t.x} ${t.y}) rotate(${t.angle})`} onPointerDown={e=>start(e,t,'move')} style={{cursor:measuring?'crosshair':'move'}}><TerrainShape t={t}/></g>)}
 {visible&&dimensions.map(d=>{const a=resolve(d.a),b=resolve(d.b);if(!a||!b)return null;const dx=b.x-a.x,dy=b.y-a.y;const dist=d.mode==='horizontal'?Math.abs(dx):d.mode==='vertical'?Math.abs(dy):Math.hypot(dx,dy);const n=Math.hypot(dx,dy)||1;const shift=d.mode==='horizontal'?{x:0,y:d.offset}:d.mode==='vertical'?{x:d.offset,y:0}:{x:-dy/n*d.offset,y:dx/n*d.offset};const u={x:a.x+shift.x,y:a.y+shift.y},v={x:(d.mode==='vertical'?a.x:b.x)+shift.x,y:(d.mode==='horizontal'?a.y:b.y)+shift.y};return <g key={d.id} pointerEvents="none" stroke="#365e92" strokeWidth=".18"><path d={`M${a.x} ${a.y}L${u.x} ${u.y}L${v.x} ${v.y}L${b.x} ${b.y}`} fill="none"/><circle cx={a.x} cy={a.y} r=".3" fill="#365e92"/><circle cx={b.x} cy={b.y} r=".3" fill="#365e92"/><text x={(u.x+v.x)/2} y={(u.y+v.y)/2-.5} fontSize="1.5" textAnchor="middle" fill="#365e92" stroke="#e8eddf" strokeWidth=".5" paintOrder="stroke" fontWeight="bold">{Number(dist.toFixed(2))} ft</text></g>;})}
 {measuring&&first&&(()=>{const a=resolve(first);return a?<circle cx={a.x} cy={a.y} r=".6" fill="#365e92" pointerEvents="none"/>:null;})()}
 {current&&!measuring&&<g transform={`translate(${current.x} ${current.y}) rotate(${current.angle})`}>
 <rect x={-current.width/2} y={-current.length/2} width={current.width} height={current.length} fill="none" stroke="#79519c" strokeWidth=".16" strokeDasharray=".4 .2" pointerEvents="none"/>
 <path d={`M0 ${-current.length/2}V${-current.length/2-handle*4}`} stroke="#79519c" strokeWidth=".15" pointerEvents="none"/>
 <circle cy={-current.length/2-handle*4} r={handle} fill="#79519c" stroke="white" strokeWidth=".12" onPointerDown={e=>start(e,current,'rotate')} style={{cursor:'grab'}}/>
 {[-1,0,1].flatMap(x=>[-1,0,1].filter(y=>x||y).map(y=><rect key={`${x},${y}`} x={x*current.width/2-handle/2} y={y*current.length/2-handle/2} width={handle} height={handle} fill="#79519c" stroke="white" strokeWidth=".08" onPointerDown={e=>start(e,current,'resize',x,y)} style={{cursor:'crosshair'}}/>))}
 </g>}
 </svg></div></div>
 <div className="flex flex-wrap items-center justify-center gap-2 p-3"><button className={button} disabled={!past.length} onClick={undo}>Undo</button><button className={button} disabled={!future.length} onClick={redo}>Redo</button><button className={button} onClick={()=>setZoom(z=>Math.max(50,z-25))}>−</button><span>{zoom}%</span><button className={button} onClick={()=>setZoom(z=>Math.min(800,z+25))}>+</button><button className={button} onClick={()=>setZoom(100)}>Fit</button></div></section>
 <section className="rounded-xl border border-gray-200 bg-white p-4"><h2 className="mb-3 font-semibold">Terrain</h2><div className="flex flex-wrap gap-2"><button className={button} onClick={()=>{setPlacing(null);setMeasuring(false);setFirst(null);}}>Select</button>{(['Wall','Box','Cylinder','Triangle'] as Kind[]).map(k=><button key={k} className={`${button} ${placing===k?'!bg-[#30243e] text-white':''}`} onClick={()=>{setPlacing(k);setSelected(null);setMeasuring(false);setFirst(null);}}>{k}</button>)}</div><p className="mt-2 text-sm text-gray-600">{placing?`Tap the field to place a ${placing.toLowerCase()}.`:'Select a terrain type to add it, or tap an existing piece to edit.'}</p></section>
 <section className="rounded-xl border border-gray-200 bg-white p-4"><div className="flex flex-wrap items-center gap-2"><button className={`${button} ${measuring?'!bg-[#30243e] text-white':''}`} onClick={()=>{setMeasuring(!measuring);setFirst(null);setPlacing(null);setSelected(null);setVisible(true);}}>Measure</button><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={visible} onChange={e=>setVisible(e.target.checked)}/>Show measurements</label>{measuring&&<select aria-label="Measurement direction" className={button} value={mode} onChange={e=>{setMode(e.target.value as Dimension['mode']);setFirst(null);}}><option value="direct">Direct</option><option value="horizontal">Horizontal</option><option value="vertical">Vertical</option></select>}</div>{measuring&&<p className="mt-2 text-sm">{first?'Select the ending point.':'Select the starting point on terrain or the field.'}</p>}{dimensions.length>0&&<div className="mt-3 flex flex-wrap gap-2"><select className={button} aria-label="Select measurement" value={activeDimension??''} onChange={e=>setActiveDimension(Number(e.target.value))}><option value="">Select measurement</option>{dimensions.map(d=><option key={d.id} value={d.id}>Measurement {d.id}{!resolve(d.a)||!resolve(d.b)?' (missing terrain)':''}</option>)}</select>{activeDimension!==null&&dimensions.some(d=>d.id===activeDimension)&&<><label className="flex items-center gap-2 text-sm">Line offset (ft)<input className={field} type="number" step=".5" value={dimensions.find(d=>d.id===activeDimension)!.offset} onChange={e=>setDimensions(old=>old.map(d=>d.id===activeDimension?{...d,offset:Number(e.target.value)||0}:d))}/></label><button className={button} onClick={()=>{setDimensions(old=>old.filter(d=>d.id!==activeDimension));setActiveDimension(null);}}>Delete measurement</button></>}</div>}</section>
 {current&&<section className="rounded-xl border border-gray-200 bg-white p-4"><div className="mb-3 flex flex-wrap items-center gap-2"><b className="mr-auto">{current.kind} {current.id}</b><button className={button} onClick={()=>{const t={...current,id:`${current.kind[0]}${++serial.current}`,x:clamp(current.x+2,0,w),y:clamp(current.y+2,0,h)};commit([...items,t]);setSelected(t.id);}}>Duplicate</button><button className={button} onClick={()=>{commit(items.filter(t=>t.id!==selected));setSelected(null);}}>Delete</button></div>
 <div className="flex flex-wrap gap-3">{(current.kind==='Cylinder'?['width','height']:['length','width','height','angle']).map(k=>{const key=k as 'length'|'width'|'height'|'angle';return <label key={`${current.id}-${key}-${current[key]}`} className="flex flex-col gap-1 text-sm">{key==='angle'?'Rotation (°)':key==='width'&&current.kind==='Cylinder'?'Diameter (ft)':`${key[0].toUpperCase()+key.slice(1)} (ft)`}<input className={field} type="number" step={key==='angle'?1:'any'} defaultValue={Number(current[key].toFixed(3))} onBlur={e=>{const n=Number(e.target.value);if(!e.target.value||!Number.isFinite(n))return;const v=key==='angle'?angle(n):clamp(n,.25,500);if(v!==current[key])edit(current.kind==='Cylinder'&&key==='width'?{width:v,length:v}:{[key]:v});}} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur();}}/></label>;})}</div></section>}
 <footer className="text-center text-sm text-gray-500">{(w*h).toLocaleString()} sq ft · {items.length} terrain pieces · v0.1.0</footer>
 </div></main>;
}
