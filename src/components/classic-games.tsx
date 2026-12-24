"use client";
import * as React from "react";
import {Gamepad2,RotateCcw} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Card} from "@/components/ui/card";
export function ClassicGame({initialGame = "xo"}: {initialGame?: string}) {
  const [game, setGame] = React.useState(initialGame);
  const [board, setBoard] = React.useState<string[]>(Array(9).fill(""));
  const [turn, setTurn] = React.useState("X");
  const [cards, setCards] = React.useState(["🍒", "🥝", "🍉", "🍋", "🍒", "🍉", "🍋", "🥝"]);
  const [open, setOpen] = React.useState<number[]>([]);
  const [matched, setMatched] = React.useState<number[]>([]);
  const [moves, setMoves] = React.useState(0);
  const winner = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].map(line => line.map(index => board[index])).find(line => line[0] && line.every(value => value === line[0]))?.[0];
  React.useEffect(() => { if (open.length !== 2) return; const timer = setTimeout(() => { if (cards[open[0]] === cards[open[1]]) setMatched(previous => [...previous, ...open]); setOpen([]); }, 650); return () => clearTimeout(timer); }, [open, cards]);
  const reset = () => { setBoard(Array(9).fill("")); setTurn("X"); setOpen([]); setMatched([]); setMoves(0); setCards(previous => { const next = [...previous]; for (let i = next.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [next[i], next[j]] = [next[j], next[i]]; } return next; }); };
  return <section className="space-y-5"><div><p className="text-sm font-medium text-primary">Chơi một chút, vui cả ngày</p><h1 className="mt-2 text-3xl font-bold">Game nhanh</h1><p className="mt-2 text-sm text-muted-foreground">Chơi ngay, không tải về. Hai trò chơi độc lập dành cho những phút nghỉ.</p></div>
    <div className="grid grid-cols-2 gap-3">{[["xo", "Cờ X / O", "Hai người, cùng thiết bị"], ["memory", "Lật thẻ", "Thử trí nhớ của bạn"]].map(([id,title,description]) => <button key={id} onClick={() => {setGame(id);reset();}} aria-pressed={game === id} className={`rounded-2xl border p-5 text-left ${game === id ? "border-primary bg-primary/10" : "bg-card"}`}><Gamepad2 className="mb-4 h-7 w-7 text-primary" /><span className="block font-bold">{title}</span><span className="mt-1 block text-xs text-muted-foreground">{description}</span></button>)}</div>
    <Card className="p-5"><div className="mb-5 flex items-center justify-between gap-2"><h2 className="font-semibold" role="status">{game === "xo" ? winner ? `${winner} thắng rồi!` : board.every(Boolean) ? "Hòa rồi!" : `Lượt của ${turn}` : matched.length === 8 ? `Hoàn thành trong ${moves} lượt!` : `${moves} lượt · ${matched.length / 2}/4 cặp`}</h2><Button variant="outline" size="sm" onClick={reset}><RotateCcw className="h-4 w-4" />Chơi lại</Button></div>
      {game === "xo" ? <div className="mx-auto grid max-w-xs grid-cols-3 gap-2">{board.map((value,index) => <button key={index} aria-label={`Ô ${index + 1}${value ? `: ${value}` : " trống"}`} disabled={Boolean(value || winner)} className={`aspect-square rounded-xl border bg-muted text-4xl font-bold ${value === "X" ? "text-primary" : "text-teal-500"}`} onClick={() => {setBoard(previous => previous.map((cell,i) => i === index ? turn : cell));setTurn(turn === "X" ? "O" : "X");}}>{value}</button>)}</div> : <div className="grid grid-cols-4 gap-3">{cards.map((value,index) => <button key={index} aria-label={`Thẻ ${index + 1}${matched.includes(index) || open.includes(index) ? `: ${value}` : " úp"}`} disabled={matched.includes(index) || open.includes(index) || open.length === 2} className={`aspect-square rounded-xl text-3xl ${matched.includes(index) ? "bg-teal-500/15" : "bg-primary/10"}`} onClick={() => {setOpen(previous => [...previous,index]); if (open.length === 0) setMoves(previous => previous + 1);}}>{matched.includes(index) || open.includes(index) ? value : "?"}</button>)}</div>}
    </Card></section>;
}

