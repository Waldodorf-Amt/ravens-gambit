import type { Terrain } from '../../types/battlefield';
export default function TerrainShape({t}:{t:Terrain}) {
 const props={fill:'#687460',stroke:'#414d39',strokeWidth:0.12};
 if(t.kind==='Cylinder') return <circle r={t.width/2} {...props}/>;
 if(t.kind==='Triangle') return <polygon points={`0,${-t.length/2} ${-t.width/2},${t.length/2} ${t.width/2},${t.length/2}`} {...props}/>;
 return <rect x={-t.width/2} y={-t.length/2} width={t.width} height={t.length} {...props}/>;
}
