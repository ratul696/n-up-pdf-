import type { NupOptions, Unit } from "../lib/types";
import { Lock, Unlock } from "lucide-react";
type Props={value:NupOptions;onChange:(v:NupOptions)=>void};
const units:Unit[]=["mm","cm","in","pt"];
export function NupControls({value:v,onChange}:Props){
  const set=(patch:Partial<NupOptions>)=>onChange({...v,...patch});
  const margin=(side:"top"|"left"|"right"|"bottom")=> <label className="field"><span>{side.toUpperCase()}</span><div className="input-unit"><input type="number" min="0" step=".5" value={v.margins[side].value} onChange={e=>{const value=Number(e.target.value);const margins={...v.margins,[side]:{...v.margins[side],value}};if(v.locked)Object.keys(margins).forEach(k=>(margins as any)[k]={...margins[side]});set({margins});}}/><select value={v.margins[side].unit} onChange={e=>set({margins:{...v.margins,[side]:{...v.margins[side],unit:e.target.value as Unit}}})}>{units.map(u=><option key={u}>{u}</option>)}</select></div></label>;
  return <div className="control-stack">
    <section className="control-section"><div className="section-title">PAGE LAYOUT</div>
      <div className="segmented"><button className={v.mode==="nup"?"active":""} onClick={()=>set({mode:"nup"})}>MULTIPLE / SHEET</button><button className={v.mode==="standard"?"active":""} onClick={()=>set({mode:"standard",perSheet:1})}>STANDARD</button></div>
      <div className="field"><span>PAGES / SHEET</span><div className="pills">{[1,2,4,6,8,9,12,16].map(n=><button key={n} className={v.perSheet===n?"selected":""} onClick={()=>set({perSheet:n,mode:"nup"})}>{n}</button>)}</div></div>
      <div className="quick-pills">{[2,4,6,9].map(n=><button key={n} onClick={()=>set({perSheet:n,mode:"nup"})}>{n}-UP</button>)}</div>
      <label className="check-row"><input type="checkbox" checked={v.border} onChange={e=>set({border:e.target.checked})}/> WITH BORDER</label>
    </section>
    <section className="control-section"><div className="section-title">READING DIRECTION</div>
      <div className="field"><span>PRIMARY AXIS</span><div className="segmented"><button className={v.axis==="row"?"active":""} onClick={()=>set({axis:"row"})}>ROW BY ROW</button><button className={v.axis==="column"?"active":""} onClick={()=>set({axis:"column"})}>COLUMN</button></div></div>
      <div className="two-fields"><label className="field"><span>HORIZONTAL</span><select value={v.horizontal} onChange={e=>set({horizontal:e.target.value as any})}><option value="ltr">LEFT TO RIGHT</option><option value="rtl">RIGHT TO LEFT</option></select></label><label className="field"><span>VERTICAL</span><select value={v.vertical} onChange={e=>set({vertical:e.target.value as any})}><option value="ttb">TOP TO BOTTOM</option><option value="btt">BOTTOM TO TOP</option></select></label></div>
    </section>
    <section className="control-section"><div className="section-title">SHEET GEOMETRY</div>
      <div className="two-fields"><label className="field"><span>SHEET SIZE</span><select value={v.sheet} onChange={e=>set({sheet:e.target.value as any})}>{["A4","A3","A5","Letter","Legal","Tabloid"].map(x=><option key={x}>{x}</option>)}</select></label><label className="field"><span>ORIENTATION</span><select value={v.orientation} onChange={e=>set({orientation:e.target.value as any})}><option value="auto">AUTOMATIC</option><option value="portrait">PORTRAIT</option><option value="landscape">LANDSCAPE</option></select></label></div>
    </section>
    <section className="control-section"><div className="section-title">OUTER MARGIN <button className={`lock-button ${v.locked?"locked":""}`} onClick={()=>set({locked:!v.locked})}>{v.locked?<Lock size={13}/>:<Unlock size={13}/>} LOCK</button></div>
      <div className="margin-grid">{margin("top")}{margin("left")}{margin("right")}{margin("bottom")}</div>
    </section>
    <section className="control-section"><div className="section-title">INNER GUTTER</div>
      <div className="two-fields"><label className="field"><span>SPACING</span><input type="number" min="0" value={v.gutter.value} onChange={e=>set({gutter:{...v.gutter,value:Number(e.target.value)}})}/></label><label className="field"><span>UNIT</span><select value={v.gutter.unit} onChange={e=>set({gutter:{...v.gutter,unit:e.target.value as Unit}})}>{units.map(u=><option key={u}>{u}</option>)}</select></label></div>
      <div className="segmented"><button className={v.spacingMode==="minimum"?"active":""} onClick={()=>set({spacingMode:"minimum"})}>MINIMUM</button><button className={v.spacingMode==="exact"?"active":""} onClick={()=>set({spacingMode:"exact"})}>EXACT / FIXED</button></div>
    </section>
    <section className="control-section"><div className="section-title">OPTICAL</div>
      <label className="check-row"><input type="checkbox" checked={v.optical.invert} onChange={e=>set({optical:{...v.optical,invert:e.target.checked}})}/> INVERT COLORS</label>
      <label className="check-row"><input type="checkbox" checked={v.optical.bw} onChange={e=>set({optical:{...v.optical,bw:e.target.checked}})}/> BLACK & WHITE</label>
    </section>
  </div>
}