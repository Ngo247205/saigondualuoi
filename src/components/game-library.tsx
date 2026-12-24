"use client";
import * as React from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import { Search, Heart, ArrowLeft, Gamepad2, RotateCcw, Star } from "lucide-react";
import { ClassicGame } from "@/components/classic-games";
import { Button } from "@/components/ui/button";

const games=[
  {id:"xo",title:"Cờ X / O",category:"Trí tuệ",description:"Hai người, một bàn cờ. Ai sẽ nối được ba ô trước?",detail:"2 người · Cùng thiết bị"},
  {id:"memory",title:"Lật thẻ trái cây",category:"Trí tuệ",description:"Ghi nhớ vị trí và tìm đủ bốn cặp trái cây.",detail:"1 người · Không giới hạn"},
  {id:"math",title:"Nhanh trí",category:"Trí tuệ",description:"Mười câu tính nhẩm. Bạn trả lời đúng bao nhiêu?",detail:"1 người · 10 câu hỏi"},
  {id:"stars",title:"Bắt sao",category:"Phản xạ",description:"Chạm thật nhanh, thu thập sao trong 20 giây.",detail:"1 người · 20 giây"},
];
export function GameLibrary(){
  const pathname=usePathname();
  const [category,setCategory]=React.useState("Tất cả");
  const [query,setQuery]=React.useState("");
  const [active,setActive]=React.useState<string|null>(null);
  const [saved,setSaved]=React.useState<string[]>([]);
  const stage=React.useRef<HTMLDivElement>(null);
  React.useEffect(()=>{try{const raw=JSON.parse(localStorage.getItem("vibe-saved-games")??"[]");if(Array.isArray(raw)&&raw.every(item=>typeof item==="string"))setSaved(raw);}catch{}},[]);
  const favorite=(id:string)=>setSaved(previous=>{const next=previous.includes(id)?previous.filter(value=>value!==id):[...previous,id];try{localStorage.setItem("vibe-saved-games",JSON.stringify(next));}catch{}return next;});
  const filtered=games.filter(game=>(category==="Tất cả"||category==="Đã lưu"&&saved.includes(game.id)||game.category===category)&&game.title.toLocaleLowerCase("vi").includes(query.toLocaleLowerCase("vi")));
  const selected=games.find(game=>game.id===active);
  React.useEffect(()=>{if(active)stage.current?.scrollIntoView({behavior:"smooth",block:"start"});},[active]);
  return <section className="game-hub"><div className="game-hero"><div><p className="mb-3 text-xs font-semibold text-violet-200">saigondualuoi Arcade</p><h1>Thêm một ván. Thêm niềm vui.</h1><p>Chọn trò bạn thích và chơi ngay trên saigondualuoi. Không cần tải về, không cần rời cuộc vui.</p><a href="https://www.y8.com/" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold underline">Khám phá thêm game trên Y8 ↗</a></div><span className="game-hero-icon" aria-hidden="true">🎮</span></div>
    <Link href={pathname.startsWith("/demo")?"/demo/arena":"/arena"} className="my-5 flex items-center justify-between gap-4 rounded-2xl border border-teal-500/40 bg-teal-500/10 p-6"><div><p className="text-xs text-teal-600 dark:text-teal-300">MOBA · Chơi với bot</p><h2 className="mt-1 text-2xl font-bold">Đấu trường Bến Sông</h2><p className="mt-2 text-sm text-muted-foreground">3 nhân vật, lính, trụ và kỹ năng · Bản thử 2D</p></div><span className="font-bold text-primary">Chơi ngay →</span></Link><div className="game-filters">{["Tất cả","Trí tuệ","Phản xạ","Đã lưu"].map(name=><button key={name} aria-pressed={category===name} onClick={()=>setCategory(name)}>{name}</button>)}<label className="ml-auto flex min-w-0 items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm"><Search className="h-4 w-4"/><input aria-label="Tìm kiếm game" className="w-36 bg-transparent outline-none" placeholder="Tìm kiếm game" value={query} onChange={event=>setQuery(event.target.value)}/></label></div>
    <div className="media-section-title"><h2>{category==="Đã lưu"?"Game của bạn":"Lựa chọn dành cho bạn"}</h2><span>Trò chơi độc lập · Chơi trực tiếp</span></div>
    <div className="game-grid">{filtered.map(game=><article key={game.id} className="game-card"><button className="block w-full text-left" aria-label={`Chơi ${game.title}`} onClick={()=>setActive(game.id)}><img src={`/art/game-${game.id}.svg`} alt={`Ảnh bìa ${game.title}`}/><div className="game-card-body"><strong>{game.title}</strong><p>{game.description}</p></div></button><div className="game-card-footer px-4 pb-4 pt-0"><span>{game.category}</span><button aria-label={`Lưu ${game.title}`} aria-pressed={saved.includes(game.id)} onClick={()=>favorite(game.id)}><Heart className={`h-4 w-4 ${saved.includes(game.id)?"fill-rose-500 text-rose-500":"text-muted-foreground"}`}/></button></div></article>)}</div>
    {!filtered.length&&<p className="rounded-xl border p-8 text-center text-sm text-muted-foreground">Chưa có game phù hợp. Hãy đổi từ khóa hoặc lưu một game bạn thích.</p>}
    {selected&&<div className="game-stage" ref={stage}><div className="game-stage-heading"><div><h2 className="text-xl font-bold">{selected.title}</h2><p className="mt-1 text-xs text-muted-foreground">{selected.detail}</p></div><Button variant="ghost" size="sm" onClick={()=>setActive(null)}><ArrowLeft className="h-4 w-4"/>Thư viện</Button></div><div className="classic-stage">{["xo","memory"].includes(selected.id)?<ClassicGame key={selected.id} initialGame={selected.id}/>:selected.id==="math"?<QuickMath/>:<CatchStars/>}</div></div>}
    <div className="mt-8 flex items-center gap-3 rounded-xl border bg-card p-5"><Gamepad2 className="h-7 w-7 shrink-0 text-primary"/><p className="text-sm text-muted-foreground">Game trên saigondualuoi chơi cục bộ. Bảng xếp hạng và chơi cùng bạn bè qua mạng chưa được mở.</p></div>
  </section>;
}

function QuickMath(){
  const [question,setQuestion]=React.useState({a:12,b:8,choices:[17,20,23,24]});
  const [round,setRound]=React.useState(0);
  const [score,setScore]=React.useState(0);
  const [feedback,setFeedback]=React.useState("");
  const next=()=>{const a=Math.floor(Math.random()*20)+1;const b=Math.floor(Math.random()*20)+1;const choices=[a+b,a+b+2,a+b-3,a+b+5];for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}setQuestion({a,b,choices});};
  return <div className="mx-auto max-w-md py-6 text-center"><p role="status" className="text-sm text-muted-foreground">{round===10?`Hoàn thành! ${score}/10 câu đúng`:`Câu ${round+1}/10 · ${score} điểm`}</p>{round<10?<><h3 className="my-8 text-5xl font-bold">{question.a} + {question.b} = ?</h3><div className="grid grid-cols-2 gap-3">{question.choices.map(value=><Button key={value} variant="outline" className="h-16 text-2xl" onClick={()=>{const right=value===question.a+question.b;if(right)setScore(previous=>previous+1);setFeedback(right?"Chính xác!":`Đáp án vừa rồi là ${question.a+question.b}.`);setRound(previous=>previous+1);next();}}>{value}</Button>)}</div><p className="mt-4 text-sm text-primary" aria-live="polite">{feedback}</p></>:<><p className="my-8 text-5xl">🎉</p><Button onClick={()=>{setRound(0);setScore(0);setFeedback("");next();}}><RotateCcw className="h-4 w-4"/>Chơi lại</Button></>}</div>;
}

function CatchStars(){
  const [playing,setPlaying]=React.useState(false);
  const [left,setLeft]=React.useState(20);
  const [score,setScore]=React.useState(0);
  const [target,setTarget]=React.useState([50,50]);
  React.useEffect(()=>{if(!playing)return;const timer=setInterval(()=>setLeft(previous=>Math.max(0,previous-1)),1000);return()=>clearInterval(timer);},[playing]);
  React.useEffect(()=>{if(left===0)setPlaying(false);},[left]);
  return <div><div className="mb-4 flex items-center justify-between text-sm font-semibold" role="status"><span>{score} ngôi sao</span><span>{left}s</span></div><div className="relative h-72 overflow-hidden rounded-2xl bg-[#171938] sm:h-96" style={{backgroundImage:"radial-gradient(circle at 15% 25%,#ffffff40 1px,transparent 2px)",backgroundSize:"37px 41px"}}>{playing?<button aria-label="Bắt ngôi sao" className="absolute grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-yellow-300/10 text-yellow-300" style={{left:`${target[0]}%`,top:`${target[1]}%`}} onClick={()=>{setScore(previous=>previous+1);setTarget([12+Math.random()*76,15+Math.random()*70]);}}><Star className="h-10 w-10 fill-current"/></button>:<div className="absolute inset-0 flex flex-col items-center justify-center gap-4"><Star className="h-12 w-12 fill-yellow-300 text-yellow-300"/><p className="text-center text-sm text-white/70">{left===0?`Hết giờ! Bạn bắt được ${score} ngôi sao.`:"Chạm vào sao để ghi điểm trong 20 giây."}</p><Button onClick={()=>{setLeft(20);setScore(0);setTarget([50,50]);setPlaying(true);}}>{left===0?"Chơi lại":"Bắt đầu"}</Button></div>}</div></div>;
}
