"use client";
import * as React from "react";
import Script from "next/script";

type Turnstile = {render:(element:HTMLElement,options:Record<string,unknown>)=>string;remove:(id:string)=>void};
declare global { interface Window { turnstile?:Turnstile } }
export function Captcha({onToken,reset=0}:{onToken:(token:string)=>void;reset?:number}) {
  const container=React.useRef<HTMLDivElement>(null);
  const callback=React.useRef(onToken);callback.current=onToken;
  const [ready,setReady]=React.useState(false);
  const sitekey=process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  React.useEffect(()=>{
    if(!sitekey||!ready||!container.current||!window.turnstile)return;
    callback.current("");
    const id=window.turnstile.render(container.current,{sitekey,theme:"auto",size:"flexible",callback:(token:string)=>callback.current(token),"expired-callback":()=>callback.current(""),"error-callback":()=>callback.current("")});
    return()=>{window.turnstile?.remove(id);callback.current("");};
  },[sitekey,ready,reset]);
  if(!sitekey)return <p className="text-xs text-muted-foreground">Xác minh chống bot chưa được cấu hình. Tài khoản thật cần được quản trị viên kích hoạt.</p>;
  return <><Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={()=>setReady(true)}/><div ref={container} className="min-h-16" aria-label="Xác minh chống bot"/></>;
}
