import type PptxGenJS from "pptxgenjs";
declare global {interface Window {PptxGenJS?:typeof PptxGenJS}}
let pending:Promise<typeof PptxGenJS>|null=null;
export function loadPowerPointRuntime():Promise<typeof PptxGenJS>{
 if(window.PptxGenJS)return Promise.resolve(window.PptxGenJS);
 if(pending)return pending;
 pending=new Promise((resolve,reject)=>{
  const script=document.createElement("script");script.src="/vendor/pptxgen.bundle.js";script.async=true;
  const timeout=setTimeout(()=>{script.remove();pending=null;reject(new Error("Tải bộ xuất PowerPoint quá lâu. Vui lòng thử lại."));},20000);
  script.onload=()=>{clearTimeout(timeout);if(window.PptxGenJS)resolve(window.PptxGenJS);else{script.remove();pending=null;reject(new Error("Không khởi tạo được bộ xuất PowerPoint."));}};
  script.onerror=()=>{clearTimeout(timeout);script.remove();pending=null;reject(new Error("Không tải được bộ xuất PowerPoint. Vui lòng thử lại."));};
  document.head.appendChild(script);
 });return pending;
}
