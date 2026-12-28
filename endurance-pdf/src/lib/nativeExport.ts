import { Capacitor } from "@capacitor/core";
import { Directory, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";

function toBase64(bytes:Uint8Array):string{
  let binary="";const chunk=0x8000;
  for(let i=0;i<bytes.length;i+=chunk)binary+=String.fromCharCode(...bytes.subarray(i,i+chunk));
  return btoa(binary);
}
export async function savePdfFile(bytes:Uint8Array, filename:string):Promise<void>{
  const safeName=filename.toLowerCase().endsWith(".pdf")?filename:`${filename}.pdf`;
  if(Capacitor.isNativePlatform()){
    const result=await Filesystem.writeFile({path:safeName,data:toBase64(bytes),directory:Directory.Cache,recursive:true});
    await Share.share({title:safeName, text:"PDF export", url:result.uri, dialogTitle:"Save PDF"});
    return;
  }
  const safeBuffer = new ArrayBuffer(bytes.byteLength);
new Uint8Array(safeBuffer).set(bytes);
const blob = new Blob([safeBuffer], { type: "application/pdf" });
const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href=url;a.download=safeName;document.body.appendChild(a);a.click();a.remove();
  window.setTimeout(()=>URL.revokeObjectURL(url),30_000);
}
