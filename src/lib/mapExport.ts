export type MapFormat='svg'|'png'|'jpg'|'pdf';
export type MapPreset='current'|'player'|'setup';
export async function exportMap(source:SVGSVGElement,format:MapFormat,preset:MapPreset,name:string){
 const map=source.cloneNode(true) as SVGSVGElement;
 map.querySelectorAll('[data-editor-only]').forEach(e=>e.remove());
 if(preset!=='current')map.querySelectorAll('[data-map-layer]').forEach(e=>{const layer=e.getAttribute('data-map-layer');if(preset==='player'&&['measurements','grid','dimensions'].includes(layer||''))e.remove();else e.removeAttribute('display');});
 map.removeAttribute('class');map.removeAttribute('style');map.setAttribute('xmlns','http://www.w3.org/2000/svg');map.setAttribute('font-family','Arial, sans-serif');
 const v=source.viewBox.baseVal; const scale=2400/Math.max(v.width,v.height);const width=Math.round(v.width*scale),height=Math.round(v.height*scale);
 map.setAttribute('width',String(width));map.setAttribute('height',String(height));
 const bg=document.createElementNS('http://www.w3.org/2000/svg','rect');bg.setAttribute('x',String(v.x));bg.setAttribute('y',String(v.y));bg.setAttribute('width',String(v.width));bg.setAttribute('height',String(v.height));bg.setAttribute('fill','white');map.prepend(bg);
 const xml=new XMLSerializer().serializeToString(map);const blob=new Blob([xml],{type:'image/svg+xml;charset=utf-8'});const filename=(name.replace(/[^\w -]/g,'_').trim()||'Battlefield')+'-'+preset;
 function download(b:Blob,ext:string){const url=URL.createObjectURL(b);const a=document.createElement('a');a.href=url;a.download=filename+'.'+ext;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
 if(format==='svg'){download(blob,'svg');return;}
 if(format==='pdf'){
  const win=window.open('','_blank');if(!win)throw new Error('Allow pop-ups to print your PDF.');
  const doc=win.document;doc.title=filename;const style=doc.createElement('style');style.textContent='@page {size: '+(width>=height?'landscape':'portrait')+';margin:12mm} body{font-family:Arial;margin:0;color:#283128} h1{font-size:18pt;margin:0 0 8px} svg{display:block;width:100%;height:auto;max-height:78vh} @media print{svg{max-height:165mm} *{print-color-adjust:exact;-webkit-print-color-adjust:exact}}';doc.head.append(style);const title=doc.createElement('h1');title.textContent=name;doc.body.append(title,doc.importNode(map,true));win.focus();win.print();return;
 }
 const url=URL.createObjectURL(blob);try{const img=new Image();await new Promise<void>((resolve,reject)=>{img.onload=()=>resolve();img.onerror=()=>reject(new Error('Could not render map image.'));img.src=url;});const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas unavailable.');ctx.fillStyle='white';ctx.fillRect(0,0,width,height);ctx.drawImage(img,0,0,width,height);const result=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Image export failed.')),format==='jpg'?'image/jpeg':'image/png',.95));download(result,format);}finally{URL.revokeObjectURL(url);}
}
