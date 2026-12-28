import { useEffect, useMemo, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { App as CapApp } from "@capacitor/app";
import { FileUp, Moon, Sun, Download, FlaskConical, LayoutGrid, Wrench, Orbit, FileText } from "lucide-react";
import { Toaster, toast } from "sonner";
import { BlueprintCanvas } from "./components/BlueprintCanvas";
import { NupControls } from "./components/NupControls";
import { OpticalLab } from "./components/OpticalLab";
import { UtilityTools } from "./components/UtilityTools";
import { defaultOptions, type NupOptions, type OpticalOptions } from "./lib/types";
import { extractPages, getPageCount, imposePdf, loadPdf, mergePdfs, renderPdfPage, rotatePdf, samplePdf, transformPdf } from "./lib/pdfEngine";
import { savePdfFile } from "./lib/nativeExport";

type Tab="impose"|"lab"|"utilities";
export function App(){
 const [dark,setDark]=useState(false),[tab,setTab]=useState<Tab>("impose"),[options,setOptions]=useState<NupOptions>(defaultOptions);
 const [source,setSource]=useState<Uint8Array|null>(null),[filename,setFilename]=useState(""),[pages,setPages]=useState(0),[preview,setPreview]=useState<string>(),[busy,setBusy]=useState(false);
 const [lab,setLab]=useState<OpticalOptions>({invert:false,bw:true,contrast:100});
 const [mergeItems,setMergeItems]=useState<{file:File;pages:number}[]>([]);
 const [mobileControls,setMobileControls]=useState(false);
 const [lastOutput,setLastOutput]=useState<Uint8Array|null>(null);
 useEffect(()=>{document.documentElement.dataset.theme=dark?"dark":"light";},[dark]);
 useEffect(()=>{if(!Capacitor.isNativePlatform())return;const listener=CapApp.addListener("backButton",()=>{if(tab!=="impose")setTab("impose");else setMobileControls(false);});return()=>{listener.then(x=>x.remove());};},[tab]);
 const load=async(file:File)=>{try{const bytes=await loadPdf(file);const count=await getPageCount(bytes);setSource(bytes);setFilename(file.name.replace(/\.pdf$/i,""));setPages(count);setPreview(await renderPdfPage(bytes));setLastOutput(null);toast.success(`LOADED / ${count} PAGES`);}catch(e){toast.error(e instanceof Error?e.message:"Unable to read PDF");}};
 const output=async(bytes:Uint8Array,name:string)=>{setLastOutput(bytes);await savePdfFile(bytes,name);toast.success("EXPORT READY");};
 const run=async(fn:()=>Promise<Uint8Array>,name:string)=>{if(!source){toast.error("LOAD A SOURCE PDF");return;}setBusy(true);try{const bytes=await fn();await output(bytes,name);}catch(e){toast.error(e instanceof Error?e.message:"PDF operation failed");}finally{setBusy(false);}};
 const loadSample=async()=>{try{const b=await samplePdf();setSource(b);setFilename("endurance-sample");setPages(6);setPreview(await renderPdfPage(b));setLastOutput(null);toast.success("SAMPLE LOADED / 06 PAGES");}catch(e){toast.error(String(e));}};
 const exportNup=()=>run(()=>imposePdf(source!,options),"endurance-imposed.pdf");
 const exportLab=()=>run(()=>transformPdf(source!,lab),"endurance-optical.pdf");
 const merge=async(files:File[])=>{if(files.length<2){toast.error("ADD AT LEAST TWO PDFS");return;}setBusy(true);try{const b=await mergePdfs(await Promise.all(files.map(loadPdf)));await output(b,"endurance-merged.pdf");}catch(e){toast.error(String(e));}finally{setBusy(false);}};
 const extract=(range:string)=>run(()=>extractPages(source!,range),"endurance-extract.pdf");
 const rotate=(angle:90|180|270)=>run(()=>rotatePdf(source!,angle),"endurance-rotated.pdf");
 const nav=[{id:"impose" as const,label:"N-UP",icon:LayoutGrid},{id:"lab" as const,label:"OPTICAL LAB",icon:FlaskConical},{id:"utilities" as const,label:"UTILITIES",icon:Wrench}];
 return <main className="app-shell">
  <header className="topbar"><div className="brand"><div className="brand-mark"><Orbit size={19}/></div><div><div className="brand-name">ENDURANCE <span>// PDF</span></div><div className="brand-sub">LOCAL DOCUMENT SYSTEMS</div></div></div>
   <div className="top-actions"><span className="status-indicator"><i/> OFFLINE READY</span><button className="icon-button" aria-label="Toggle theme" onClick={()=>setDark(!dark)}>{dark?<Sun size={17}/>:<Moon size={17}/>}</button></div>
  </header>
  <nav className="tabs">{nav.map(n=><button key={n.id} className={tab===n.id?"tab active":"tab"} onClick={()=>setTab(n.id)}><n.icon size={15}/>{n.label}</button>)}</nav>
  {tab==="impose"&&<div className="workspace">
    <div className="left-column"><BlueprintCanvas options={options} pages={pages} preview={preview}/>
      <div className="source-strip"><div className="source-info"><FileText size={17}/><div><b>{filename||"NO SOURCE PDF"}</b><small className="mono">{pages?`${pages} PAGES · PDF`:"AWAITING INPUT"}</small></div></div><label className="load-button"><FileUp size={15}/> LOAD PDF<input type="file" accept="application/pdf" onChange={e=>e.target.files?.[0]&&load(e.target.files[0])}/></label><button className="sample-button" onClick={loadSample}>LOAD SAMPLE</button></div>
    </div>
    <div className="right-column"><div className="deck-heading"><span>IMPOSITION DECK</span><span className="mono">SYS / 01</span></div><NupControls value={options} onChange={setOptions}/></div>
  </div>}
  {tab==="lab"&&<div className="page-content"><div className="page-heading"><span>OPTICAL LAB</span><span className="mono">MODULE / 02</span></div><OpticalLab value={lab} onChange={setLab} preview={preview} onUpload={load}/>{source&&<div className="action-row"><button className="primary-action" disabled={busy} onClick={exportLab}><Download size={16}/>{busy?"PROCESSING":"EXPORT PDF"}</button></div>}</div>}
  {tab==="utilities"&&<div className="page-content"><div className="page-heading"><span>UTILITY BAY</span><span className="mono">MODULE / 03</span></div><div className="utility-source"><span>{filename||"NO SOURCE PDF"} · {pages||0} PAGES</span><label className="load-button"><FileUp size={15}/> LOAD PDF<input type="file" accept="application/pdf" onChange={e=>e.target.files?.[0]&&load(e.target.files[0])}/></label></div><UtilityTools items={mergeItems} setItems={setMergeItems} onMerge={merge} onExtract={extract} onRotate={rotate}/></div>}
  {tab==="impose"&&<footer className="export-bar"><div className="export-meta"><span className="mono">{options.perSheet}-UP / {options.sheet}</span><small>{pages?`${Math.ceil(pages/(options.mode==="standard"?1:options.perSheet))} OUTPUT SHEETS`:"NO SOURCE"}</small></div><button className="primary-action" disabled={!source||busy} onClick={exportNup}><Download size={16}/>{busy?"PROCESSING":"EXPORT PDF"}</button></footer>}
  <div className="mobile-export">{tab==="impose"&&<button className="primary-action" disabled={!source||busy} onClick={exportNup}><Download size={16}/>{busy?"PROCESSING":"EXPORT PDF"}</button>}</div>
  <Toaster position="top-center" richColors theme={dark?"dark":"light"}/>
 </main>;
}