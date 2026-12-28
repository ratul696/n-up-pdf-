import { useState } from "react";
import { ArrowDown, ArrowUp, FilePlus2, RotateCw, Scissors, Combine } from "lucide-react";
type PdfItem={file:File;pages:number};
type Props={onMerge:(files:File[])=>void;onExtract:(range:string)=>void;onRotate:(angle:90|180|270)=>void;items:PdfItem[];setItems:(v:PdfItem[])=>void};
export function UtilityTools({onMerge,onExtract,onRotate,items,setItems}:Props){
 const [range,setRange]=useState("1-4, 7");
 return <div className="utility-grid">
  <section className="tool-card"><div className="section-title"><Combine size={15}/> MERGE PDFS</div><label className="upload-zone"><span>ADD PDF FILES</span><input type="file" accept="application/pdf" multiple onChange={e=>{const fs=Array.from(e.target.files??[]);setItems([...items,...fs.map(file=>({file,pages:0}))]);}}/></label>
   {items.map((it,i)=><div className="file-row" key={`${it.file.name}-${i}`}><span>{it.file.name}</span><div><button aria-label="Move up" onClick={()=>{if(i){const a=[...items];[a[i-1],a[i]]=[a[i],a[i-1]];setItems(a);}}}><ArrowUp size={14}/></button><button aria-label="Move down" onClick={()=>{if(i<items.length-1){const a=[...items];[a[i+1],a[i]]=[a[i],a[i+1]];setItems(a);}}}><ArrowDown size={14}/></button></div></div>)}
   <button className="secondary-action" disabled={!items.length} onClick={()=>onMerge(items.map(x=>x.file))}>MERGE FILES</button>
  </section>
  <section className="tool-card"><div className="section-title"><Scissors size={15}/> EXTRACT / SPLIT</div><label className="field"><span>PAGE RANGES</span><input value={range} onChange={e=>setRange(e.target.value)} placeholder="1-4, 7, 10-12"/></label><button className="secondary-action" onClick={()=>onExtract(range)}>EXTRACT PAGES</button></section>
  <section className="tool-card"><div className="section-title"><RotateCw size={15}/> ROTATE PAGES</div><div className="rotate-actions"><button onClick={()=>onRotate(90)}>90° CW</button><button onClick={()=>onRotate(270)}>90° CCW</button><button onClick={()=>onRotate(180)}>180°</button></div></section>
 </div>
}