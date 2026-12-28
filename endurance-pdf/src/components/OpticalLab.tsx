import type { OpticalOptions } from "../lib/types";
type Props={value:OpticalOptions;onChange:(v:OpticalOptions)=>void;preview?:string;onUpload:(f:File)=>void};
export function OpticalLab({value,onChange,preview,onUpload}:Props){
 const set=(p:Partial<OpticalOptions>)=>onChange({...value,...p});
 return <div className="lab-layout"><div className="lab-controls">
  <div className="section-title">OPTICAL TRANSFORM</div>
  <label className="check-row"><input type="checkbox" checked={value.bw} onChange={e=>{const bw=e.target.checked;set({bw,invert:bw?value.invert:true});}}/> BLACK & WHITE</label>
  <label className="check-row"><input type="checkbox" checked={value.invert} onChange={e=>set({invert:e.target.checked})}/> INVERT COLORS</label>
  <label className="field"><span>CONTRAST <b className="mono">{value.contrast}%</b></span><input type="range" min="80" max="160" step="1" value={value.contrast} onChange={e=>set({contrast:Number(e.target.value)})}/></label>
  <label className="upload-zone"><span>LOAD PDF</span><input type="file" accept="application/pdf" onChange={e=>e.target.files?.[0]&&onUpload(e.target.files[0])}/></label>
 </div><div className="lab-preview"><div className="section-title">SOURCE PREVIEW</div>{preview?<img src={preview} alt="PDF preview"/>:<div className="empty-preview">NO SOURCE LOADED</div>}</div></div>
}