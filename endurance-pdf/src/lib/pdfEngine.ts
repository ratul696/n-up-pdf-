import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";
import * as pdfjs from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import type { NupOptions, Unit } from "./types";

(pdfjs as any).GlobalWorkerOptions.workerSrc = pdfWorker;

const pt = (v:number, u:Unit) => v * ({mm:72/25.4, cm:72/2.54, in:72, pt:1}[u]);
const sizes: Record<string,[number,number]> = {
  A4:[595.28,841.89], A3:[841.89,1190.55], A5:[419.53,595.28],
  Letter:[612,792], Legal:[612,1008], Tabloid:[792,1224]
};

export async function loadPdf(file: File): Promise<Uint8Array> { return new Uint8Array(await file.arrayBuffer()); }

export async function renderPdfPage(bytes: Uint8Array, pageNumber=1, scale=1.2): Promise<string> {
  const doc = await pdfjs.getDocument({data: bytes.slice()}).promise;
  const page = await doc.getPage(Math.min(Math.max(1,pageNumber),doc.numPages));
  const viewport = page.getViewport({scale});
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
  const ctx = canvas.getContext("2d")!;
  await page.render({canvasContext:ctx, viewport, canvas} as any).promise;
  const url = canvas.toDataURL("image/jpeg", .86);
  await doc.destroy();
  return url;
}

export async function getPageCount(bytes: Uint8Array): Promise<number> {
  const doc = await PDFDocument.load(bytes, {ignoreEncryption:false});
  return doc.getPageCount();
}

function orderedSlots(count:number, cols:number, rows:number, o:NupOptions) {
  const result:number[] = [];
  for(let i=0;i<count;i++) {
    let r:number,c:number;
    if(o.axis==="row") { r=Math.floor(i/cols); c=i%cols; }
    else { c=Math.floor(i/rows); r=i%rows; }
    if(o.horizontal==="rtl") c=cols-1-c;
    if(o.vertical==="btt") r=rows-1-r;
    result.push(r*cols+c);
  }
  return result;
}

function gridFor(n:number, w:number, h:number) {
  const candidates:[number,number][] = n===1?[[1,1]]:n===2?[[2,1],[1,2]]:
    n===4?[[2,2]]:n===6?[[3,2],[2,3]]:n===8?[[4,2],[2,4]]:
    n===9?[[3,3]]:n===12?[[4,3],[3,4]]:[[4,4]];
  return candidates.sort((a,b)=>{
    const score=(x:number,y:number)=>Math.min(w/x,h/y);
    return score(b[0],b[1])-score(a[0],a[1]);
  })[0];
}

export async function imposePdf(input:Uint8Array, o:NupOptions):Promise<Uint8Array> {
  const source=await PDFDocument.load(input);
  const out=await PDFDocument.create();
  const n=o.mode==="standard"?1:o.perSheet;
  const [baseW,baseH]=sizes[o.sheet];
  let sheetW=baseW,sheetH=baseH;
  if(o.orientation==="landscape" || (o.orientation==="auto" && n>1 && baseW<baseH && n%2===0)) [sheetW,sheetH]=[baseH,baseW];
  if(o.orientation==="portrait") [sheetW,sheetH]=[Math.min(baseW,baseH),Math.max(baseW,baseH)];
  const m=o.margins;
  const left=pt(m.left.value,m.left.unit), right=pt(m.right.value,m.right.unit);
  const top=pt(m.top.value,m.top.unit), bottom=pt(m.bottom.value,m.bottom.unit);
  const gutter=pt(o.gutter.value,o.gutter.unit);
  const usableW=sheetW-left-right, usableH=sheetH-top-bottom;
  if(usableW<=0 || usableH<=0) throw new Error("Outer margins exceed sheet dimensions.");
  const [cols,rows]=gridFor(n,usableW,usableH);
  const cellW=(usableW-gutter*(cols-1))/cols, cellH=(usableH-gutter*(rows-1))/rows;
  if(cellW<=0 || cellH<=0) throw new Error("Inner gutter exceeds available sheet area.");
  const pages=source.getPages();
  const order=orderedSlots(n,cols,rows,o);
  for(let start=0;start<pages.length;start+=n) {
    const sheet=out.addPage([sheetW,sheetH]);
    for(let j=0;j<n && start+j<pages.length;j++) {
      const srcIndex=start+j, src=pages[srcIndex], slot=order[j];
      const row=Math.floor(slot/cols), col=slot%cols;
      const x=left+col*(cellW+gutter), y=sheetH-top-(row+1)*cellH-row*gutter;
      const embedded=await out.embedPage(src);
      const scale=Math.min(cellW/embedded.width,cellH/embedded.height);
      const drawW=embedded.width*scale, drawH=embedded.height*scale;
      const dx=x+(cellW-drawW)/2, dy=y+(cellH-drawH)/2;
      sheet.drawPage(embedded,{x:dx,y:dy,width:drawW,height:drawH});
      if(o.border) sheet.drawRectangle({x,y,width:cellW,height:cellH,borderColor:rgb(.42,.43,.43),borderWidth:.45,opacity:.9});
    }
  }
  if(o.optical.invert || o.optical.bw || o.optical.contrast!==100) {
    // Optical transforms are applied to rendered page images to preserve predictable visual output.
    (window as any).__enduranceOptical = o.optical;
    const rendered=await rasterizePdf(new Uint8Array(await out.save()));
    const transformed=await PDFDocument.create();
    for(const dataUrl of rendered) {
      const blob=await (await fetch(dataUrl)).blob();
      const buf=new Uint8Array(await blob.arrayBuffer());
      const img=await transformed.embedJpg(buf);
      const p=transformed.addPage([img.width,img.height]);
      p.drawImage(img,{x:0,y:0,width:img.width,height:img.height});
    }
    return new Uint8Array(await transformed.save());
  }
  return new Uint8Array(await out.save());
}

async function rasterizePdf(bytes:Uint8Array):Promise<string[]> {
  const doc=await pdfjs.getDocument({data:bytes}).promise; const out:string[]=[];
  for(let i=1;i<=doc.numPages;i++){
    const p=await doc.getPage(i), v=p.getViewport({scale:1.8}), c=document.createElement("canvas");
    c.width=Math.ceil(v.width);c.height=Math.ceil(v.height);
    const ctx=c.getContext("2d",{willReadFrequently:true})!;
    await p.render({canvasContext:ctx,viewport:v,canvas:c} as any).promise;
    const im=ctx.getImageData(0,0,c.width,c.height), d=im.data;
    // Raster pipeline for optical modes; preserves alpha and supports grayscale, inversion and contrast.
    for(let k=0;k<d.length;k+=4){
      let r=d[k],g=d[k+1],b=d[k+2];
      if(false) { r=g=b=0; }
      if((window as any).__enduranceOptical?.bw){const y=.2126*r+.7152*g+.0722*b;r=g=b=y;}
      if((window as any).__enduranceOptical?.invert){r=255-r;g=255-g;b=255-b;}
      const contrast=((window as any).__enduranceOptical?.contrast ?? 100)/100;
      d[k]=Math.max(0,Math.min(255,(r-128)*contrast+128));
      d[k+1]=Math.max(0,Math.min(255,(g-128)*contrast+128));
      d[k+2]=Math.max(0,Math.min(255,(b-128)*contrast+128));
    }
    ctx.putImageData(im,0,0);out.push(c.toDataURL("image/jpeg",.92));
  }
  await doc.destroy();return out;
}

export async function transformPdf(input:Uint8Array, optical:{invert:boolean;bw:boolean;contrast:number}):Promise<Uint8Array>{
  (window as any).__enduranceOptical=optical;
  const images=await rasterizePdf(input), out=await PDFDocument.create();
  for(const src of images){const b=await (await fetch(src)).blob();const jpg=await out.embedJpg(new Uint8Array(await b.arrayBuffer()));const p=out.addPage([jpg.width,jpg.height]);p.drawImage(jpg,{x:0,y:0,width:jpg.width,height:jpg.height});}
  return new Uint8Array(await out.save());
}

export async function mergePdfs(inputs:Uint8Array[]):Promise<Uint8Array>{
  const out=await PDFDocument.create();
  for(const bytes of inputs){const doc=await PDFDocument.load(bytes);const copied=await out.copyPages(doc,doc.getPageIndices());copied.forEach(p=>out.addPage(p));}
  return new Uint8Array(await out.save());
}
export async function extractPages(input:Uint8Array, ranges:string):Promise<Uint8Array>{
  const doc=await PDFDocument.load(input), ids=parseRanges(ranges,doc.getPageCount()), out=await PDFDocument.create();
  const pages=await out.copyPages(doc,ids.map(n=>n-1));pages.forEach(p=>out.addPage(p));return new Uint8Array(await out.save());
}
export function parseRanges(s:string,total:number):number[]{
  const set=new Set<number>();
  for(const part of s.split(",").map(x=>x.trim()).filter(Boolean)){
    const m=part.match(/^(\d+)\s*(?:-\s*(\d+))?$/);if(!m)throw new Error(`Invalid page range: ${part}`);
    const a=Number(m[1]),b=Number(m[2]??m[1]);if(a<1||b<a||b>total)throw new Error(`Page range ${part} is outside 1-${total}.`);
    for(let i=a;i<=b;i++)set.add(i);
  }
  if(!set.size)throw new Error("Enter at least one page number.");
  return [...set].sort((a,b)=>a-b);
}
export async function rotatePdf(input:Uint8Array, angle:90|180|270, selected?:number[]):Promise<Uint8Array>{
  const doc=await PDFDocument.load(input);doc.getPages().forEach((p,i)=>{if(!selected||selected.includes(i+1))p.setRotation(degrees((p.getRotation().angle+angle)%360));});
  return new Uint8Array(await doc.save());
}
export async function samplePdf():Promise<Uint8Array>{
  const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold);
  const titles=["MISSION BRIEF","ORBITAL MECHANICS","POWER SYSTEMS","CREW SYSTEMS","NAVIGATION","FLIGHT PLAN"];
  titles.forEach((title,i)=>{const p=doc.addPage([595.28,841.89]);p.drawRectangle({x:0,y:0,width:595.28,height:841.89,color:rgb(.035,.045,.065)});
    p.drawText("ENDURANCE // FLIGHT SYSTEMS",{x:42,y:790,size:9,font,color:rgb(.35,.68,.85)});
    p.drawText(`0${i+1} / 06`,{x:500,y:790,size:9,font,color:rgb(.85,.55,.24)});
    p.drawText(title,{x:42,y:680,size:27,font:bold,color:rgb(.94,.94,.9)});
    p.drawRectangle({x:42,y:650,width:510,height:1,color:rgb(.85,.34,.15)});
    for(let j=0;j<8;j++){p.drawText(`${String(j+1).padStart(2,"0")}  ${["SYSTEM STATUS","TRAJECTORY DATA","THERMAL LIMIT","FLIGHT TELEMETRY"][j%4]}`,{x:44,y:600-j*48,size:11,font,color:rgb(.65,.73,.8)});
      p.drawText(`${(i+1)*(j+3)*17}.4  /  NOMINAL`,{x:350,y:600-j*48,size:10,font,color:rgb(.85,.55,.24)});}
    p.drawText("LOCAL TEST DOCUMENT  •  NO NETWORK REQUIRED",{x:42,y:35,size:8,font,color:rgb(.4,.48,.56)});
  });
  return new Uint8Array(await doc.save());
}