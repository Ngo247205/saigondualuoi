export type BattleInput={x:number;y:number;attacking:boolean;aim:{x:number;y:number}|null};
export type Unit={id:number;x:number;y:number;hp:number;max:number;team:number;kind:"hero"|"minion"|"tower"|"core";attack:number;speed:number;range:number;cd:number;dead:number;facingX?:number;facingY?:number};
export type Match={units:Unit[];elapsed:number;spawn:number;wave:number;score:number;gold:number;nextId:number;effects:{x:number;y:number;r:number;color:string;life:number}[];target:{x:number;y:number}|null;skills:number[];shield:number;result:string;hero:number};
export const heroes=[{name:"Lâm Phong",role:"Kiếm sĩ",color:"#65e6da",hp:1100,speed:155,attack:68,range:105,detail:"Áp sát linh hoạt, sát thương cận chiến."},{name:"Hải Vân",role:"Pháp sư",color:"#c9a6ff",hp:850,speed:135,attack:46,range:210,detail:"Tấn công tầm xa, kỹ năng diện rộng."},{name:"Thiết Sơn",role:"Đấu sĩ",color:"#ffc878",hp:1550,speed:110,attack:58,range:120,detail:"Nhiều sinh lực, giữ đường bền bỉ."}];
export const distance=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y);
export function createMatch(hero:number):Match{
 let id=0;const units:Unit[]=[];
 const add=(x:number,y:number,team:number,kind:Unit["kind"],hp:number,attack:number,range:number,speed=0)=>units.push({id:id++,x,y,team,kind,hp,max:hp,attack,range,speed,cd:0,dead:0});
 add(140,300,0,"hero",heroes[hero].hp,heroes[hero].attack,heroes[hero].range,heroes[hero].speed);
 add(850,300,1,"hero",1050,48,145,100);
 add(60,300,0,"core",2600,0,0);add(940,300,1,"core",2600,0,0);
 add(275,300,0,"tower",1700,105,185);add(725,300,1,"tower",1700,105,185);
 return{units,elapsed:0,spawn:1,wave:0,score:0,gold:0,nextId:id,effects:[],target:null,skills:[0,0,0],shield:0,result:"",hero};
}
export function damage(match:Match,target:Unit,amount:number){
 if(target.hp<=0)return;
 if(target.kind==="core"&&match.units.some(unit=>unit.team===target.team&&unit.kind==="tower"&&unit.hp>0))return;
 if(target.id===0&&match.shield>0)amount*=.35;
 target.hp=Math.max(0,target.hp-amount);
 match.effects.push({x:target.x,y:target.y,r:target.kind==="tower"?35:19,color:target.team===1?"#ff9d72":"#67efe1",life:.22});
 if(target.hp===0){if(target.team===1){match.gold+=target.kind==="minion"?25:target.kind==="hero"?200:150;match.score++;}if(target.kind==="hero")target.dead=8;if(target.kind==="core")match.result=target.team===1?"Chiến thắng! Nhà chính đối phương đã bị phá hủy.":"Thất bại. Nhà chính của bạn đã bị phá hủy.";}
}
export function tick(match:Match,dt:number,keys:Set<string>,input:BattleInput){
 match.elapsed+=dt;match.spawn-=dt;match.shield=Math.max(0,match.shield-dt);match.skills=match.skills.map(value=>Math.max(0,value-dt));match.effects=match.effects.map(effect=>({...effect,life:effect.life-dt})).filter(effect=>effect.life>0);
 const player=match.units[0];
 if(match.spawn<=0){match.spawn=14;match.wave++;for(const team of [0,1])for(let i=0;i<3;i++)match.units.push({id:match.nextId++,x:team?890+i*16:110-i*16,y:270+i*30,hp:260,max:260,team,kind:"minion",attack:24,speed:48,range:68,cd:0,dead:0});}
 for(const unit of match.units){
  if(unit.hp<=0){if(unit.kind==="hero"){unit.dead-=dt;if(unit.dead<=0){unit.hp=unit.max;unit.x=unit.team?850:140;unit.y=300;if(unit.id===0)match.target=null;}}continue;}
  unit.cd=Math.max(0,unit.cd-dt);
  const enemies=match.units.filter(other=>other.team!==unit.team&&other.hp>0);
  const nearest=enemies.sort((a,b)=>distance(a,unit)-distance(b,unit))[0];
  if(!nearest)continue;
  if(unit.id===0){
   let dx=input.x+(keys.has("d")||keys.has("arrowright")?1:0)-(keys.has("a")||keys.has("arrowleft")?1:0);
   let dy=input.y+(keys.has("s")||keys.has("arrowdown")?1:0)-(keys.has("w")||keys.has("arrowup")?1:0);
   if(dx||dy)match.target=null;
   else if(match.target){const d=distance(unit,match.target);if(d>5){dx=(match.target.x-unit.x)/d;dy=(match.target.y-unit.y)/d;}else match.target=null;}
   const length=Math.hypot(dx,dy);if(length){unit.x=Math.max(25,Math.min(975,unit.x+dx/length*unit.speed*dt));unit.y=Math.max(30,Math.min(570,unit.y+dy/length*unit.speed*dt));}
   if(distance(unit,match.units[2])<100)unit.hp=Math.min(unit.max,unit.hp+100*dt);
  }else if(unit.speed&&distance(unit,nearest)>unit.range*.85){const d=distance(unit,nearest);unit.x+=(nearest.x-unit.x)/d*unit.speed*dt;unit.y+=(nearest.y-unit.y)/d*unit.speed*dt;}
  if((unit.id!==0||input.attacking)&&unit.attack&&unit.cd===0&&distance(unit,nearest)<=unit.range){unit.facingX=nearest.x;unit.facingY=nearest.y;damage(match,nearest,unit.attack);unit.cd=unit.kind==="tower"?1.1:unit.kind==="hero"?.7:1;}
 }
 match.units=match.units.filter(unit=>unit.kind!=="minion"||unit.hp>0);
 if(player.hp<=0)match.target=null;
}

export function cast(match:Match,index:number,aim:{x:number;y:number}|null){
 const player=match.units[0];if(player.hp<=0||match.skills[index]>0||match.result)return false;
 match.skills[index]=[5,9,16][index];
 const destination=aim??{x:player.x+160,y:player.y};
 if(index===0){
   const d=distance(player,destination)||1;player.x=Math.max(25,Math.min(975,player.x+(destination.x-player.x)/d*115));player.y=Math.max(30,Math.min(570,player.y+(destination.y-player.y)/d*115));
   for(const enemy of match.units.filter(unit=>unit.team===1&&distance(unit,player)<150))damage(match,enemy,140);
   match.effects.push({x:player.x,y:player.y,r:150,color:"#64e8ea",life:.4});
 }else if(index===1){
   match.shield=3;
   for(const enemy of match.units.filter(unit=>unit.team===1&&distance(unit,player)<210))damage(match,enemy,190);
   match.effects.push({x:player.x,y:player.y,r:210,color:"#c9a4ff",life:.5});
 }else{
   const d=distance(player,destination);const point=d>280?{x:player.x+(destination.x-player.x)/d*280,y:player.y+(destination.y-player.y)/d*280}:destination;
   for(const enemy of match.units.filter(unit=>unit.team===1&&distance(unit,point)<180))damage(match,enemy,350);
   match.effects.push({x:point.x,y:point.y,r:180,color:"#ffc675",life:.7});
 }
 return true;
}
