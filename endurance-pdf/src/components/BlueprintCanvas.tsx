import { useEffect, useState } from "react";
import { Crosshair } from "lucide-react";
import type { NupOptions } from "../lib/types";

export function BlueprintCanvas({options,pages,preview}:{options:NupOptions;pages:number;preview?:string}){
  const [coords,setCoords]=useState({x:50,y:50});
  useEffect(()=>{const id=window.setInterval(()=>setCoords({x:48+Math.random()*4,y:48+Math.random()*4}),1600);return()=>clearInterval(id)},[]);
  const n=options.mode==="standard"?1:options.perSheet;
  const cols=n===1?1:n===2?2:n===4||n===9?Math.sqrt(n):n===6?3:n===8?4:n===12?4:4;
  const rows=Math.ceil(n/cols);
  return <section className="preview-panel">
    <div className="panel-head"><span>SHEET BLUEPRINT</span><span className="mono">{options.sheet} / {options.orientation.toUpperCase()}</span></div>
    <div className="blueprint-stage">
      <svg className="dock-ring" viewBox="0 0 500 500" aria-hidden="true">
        <circle cx="250" cy="250" r="225" fill="none" stroke="currentColor" opacity=".12" strokeWidth="1"/>
        <circle cx="250" cy="250" r="205" fill="none" stroke="currentColor" opacity=".22" strokeDasharray="2 7"/>
        {Array.from({length:12},(_,i)=><g key={i} transform={`rotate(${i*30} 250 250)`}><rect x="239" y="10" width="22" height="15" rx="1" fill="none" stroke="currentColor" opacity=".32"/><line x1="250" y1="27" x2="250" y2="42" stroke="currentColor" opacity=".3"/></g>)}
        <path d={`M${coords.x*5} 250 H${500-coords.x*5} M250 ${coords.y*5} V${500-coords.y*5}`} stroke="#DE5424" opacity=".45" strokeWidth=".7"/>
      </svg>
      <div className="sheet">
        <div className="sheet-grid" style={{gridTemplateColumns:`repeat(${cols},1fr)`,gridTemplateRows:`repeat(${rows},1fr)`,gap:`${Math.max(2,options.gutter.value/2)}px`,padding:`${Math.max(0,options.margins.top.value)}px ${Math.max(0,options.margins.right.value)}px ${Math.max(0,options.margins.bottom.value)}px ${Math.max(0,options.margins.left.value)}px`}}>
          {Array.from({length:n},(_,i)=><div className={`sheet-cell ${options.border?"has-border":""}`} key={i}><span>{String(i+1).padStart(2,"0")}</span></div>)}
        </div>
        {preview&&<img className="preview-image" src={preview} alt="PDF page preview"/>}
      </div>
      <div className="crosshair"><Crosshair size={14}/><span className="mono">X {coords.x.toFixed(1)} / Y {coords.y.toFixed(1)}</span></div>
    </div>
    <div className="preview-foot mono"><span>INPUT {String(pages).padStart(2,"0")} PAGES</span><span>OUTPUT {String(Math.ceil(pages/n)).padStart(2,"0")} SHEETS</span></div>
  </section>
}