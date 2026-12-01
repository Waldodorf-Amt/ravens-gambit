import type { Terrain } from '../../types/battlefield';
export default function TerrainShape({t}:{t:Terrain}) {
 const c=t.color||'#79519c', x=t.width/2,y=t.length/2;
 const zone={fill:c,fillOpacity:.18,stroke:c,strokeWidth:.18,strokeDasharray:'.5 .25'};
 if(t.kind==='Spawn'||t.kind==='Zone') return t.shape==='circle'?<ellipse rx={x} ry={y} {...zone}/>:<rect x={-x} y={-y} width={t.width} height={t.length} {...zone}/>;
 if(t.kind==='Objective') return <g><rect x={-x} y={-y} width={t.width} height={t.length} fill="transparent"/><path d={`M${-x} ${y}V${-y}H${x}L${x*.5} 0H${-x}`} fill={c} stroke={c} strokeWidth=".18"/></g>;
 if(t.kind==='Gate') return <g><rect x={-x} y={-y} width={t.width} height={t.length} fill="transparent"/><path d={`M${-x} 0H${x}`} stroke={c} strokeDasharray=".5 .3" strokeWidth=".15"/><rect x={-x} y={-y} width={Math.min(.5,t.width/3)} height={t.length} fill={c}/><rect x={x-Math.min(.5,t.width/3)} y={-y} width={Math.min(.5,t.width/3)} height={t.length} fill={c}/></g>;
 if(t.kind==='Checkpoint') return <polygon points={`0,${-y} ${x},0 0,${y} ${-x},0`} fill={c}/>;
 if(t.kind==='Heavy object') return <g><rect x={-x} y={-y} width={t.width} height={t.length} rx=".15" fill={c}/><path d={`M${-x} ${-y}L${x} ${y}M${x} ${-y}L${-x} ${y}`} stroke="white" strokeWidth=".12"/></g>;
 const props={fill:'#687460',stroke:'#414d39',strokeWidth:0.12};
 if(t.kind==='Cylinder') return <circle r={t.width/2} {...props}/>;
 if(t.kind==='Triangle') return <polygon points={`0,${-t.length/2} ${-t.width/2},${t.length/2} ${t.width/2},${t.length/2}`} {...props}/>;
 return <rect x={-t.width/2} y={-t.length/2} width={t.width} height={t.length} {...props}/>;
}
