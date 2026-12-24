"use client";
import * as React from "react";
import Link from "next/link";
import {useTheme} from "next-themes";
import {Search,ShieldCheck,UserRound,UsersRound,Newspaper,Clapperboard,BookOpen,Tag,Ban,ListChecks,Boxes,LockKeyhole,FileText,Cookie,Moon,ChevronRight,ArrowLeft,Lightbulb} from "lucide-react";
import {Button} from "@/components/ui/button";
import {blockUserAction,unblockUserAction} from "@/app/actions/friends";

import {AccountSecurity} from "@/components/account-security";

const sections=[
 {title:"Tài khoản và truy cập",description:"Đăng nhập, khôi phục và kiểm soát phiên.",items:[{id:"security",label:"Mật khẩu và bảo mật",icon:ShieldCheck}]},
 {title:"Đối tượng và chế độ hiển thị",description:"Kiểm soát ai nhìn thấy nội dung bạn chia sẻ.",items:[{id:"lock",label:"Khóa bảo vệ trang cá nhân",icon:ShieldCheck},{id:"profile",label:"Thông tin trên trang cá nhân",icon:UserRound},{id:"privacy",label:"Cách tìm và liên hệ với bạn",icon:UsersRound},{id:"posts",label:"Bài viết",icon:Newspaper},{id:"stories",label:"Tin và thước phim",icon:Clapperboard},{id:"tags",label:"Trang cá nhân và gắn thẻ",icon:Tag},{id:"blocks",label:"Chặn",icon:Ban}]},
 {title:"Hoạt động của bạn",description:"Xem lại hoạt động và thông tin của bạn.",items:[{id:"activity",label:"Nhật ký hoạt động",icon:ListChecks},{id:"apps",label:"Ứng dụng và trang web",icon:Boxes},{id:"appearance",label:"Màn hình và giao diện",icon:Moon}]},
 {title:"Tiêu chuẩn cộng đồng và chính sách",description:"Tìm hiểu quy tắc và cách quản lý thông tin.",items:[{id:"terms",label:"Điều khoản dịch vụ",icon:FileText},{id:"policy",label:"Chính sách quyền riêng tư",icon:LockKeyhole},{id:"cookies",label:"Chính sách cookie",icon:Cookie},{id:"community",label:"Tiêu chuẩn cộng đồng",icon:BookOpen}]},
];
type BlockedPerson={id:string;name:string};
export function SettingsCenter({children,demo=false,username="bro_vibe",initialBlocked=[]}:{children:React.ReactNode;demo?:boolean;username?:string;initialBlocked?:BlockedPerson[]}){
 const [panel,setPanel]=React.useState("home");
 const [query,setQuery]=React.useState("");
 const [blocked,setBlocked]=React.useState<BlockedPerson[]>(initialBlocked);
 const [pending,setPending]=React.useState(false);
 const [status,setStatus]=React.useState("");
 const [name,setName]=React.useState("");
 const {theme,setTheme}=useTheme();
 const href=(path:string)=>demo?`/demo${path}`:path;
 React.useEffect(()=>{if(!demo)return;try{const raw=JSON.parse(localStorage.getItem("saigondualuoi-demo-blocked")??"[]");if(Array.isArray(raw))setBlocked(raw.filter(item=>item&&typeof item.id==="string"&&typeof item.name==="string"));}catch{}},[demo]);
 const changeBlocked=async(person:BlockedPerson,remove=false)=>{
  setPending(true);setStatus("");
  try{
   if(!demo){const result=remove?await unblockUserAction(person.id):await blockUserAction(person.id);if(!result.ok){setStatus(result.error);return;}}
   const next=remove?blocked.filter(item=>item.id!==person.id):blocked.some(item=>item.id===person.id)?blocked:[...blocked,person];
   setBlocked(next);if(demo)localStorage.setItem("saigondualuoi-demo-blocked",JSON.stringify(next));setStatus(remove?"Đã bỏ chặn.":"Đã thêm vào danh sách chặn demo.");setName("");
  }catch{setStatus("Chưa thực hiện được. Vui lòng thử lại.");}finally{setPending(false);}
 };
 const navigate=(id:string)=>{setPanel(id);setQuery("");setStatus("");window.scrollTo({top:0});};
 const allItems=sections.flatMap(section=>section.items);
 const selected=allItems.find(item=>item.id===panel);
 const matches=allItems.filter(item=>item.label.toLocaleLowerCase("vi").includes(query.toLocaleLowerCase("vi")));
 const privacyPanels=["privacy","posts","stories"];
 const policyMap:Record<string,string>={terms:"terms",policy:"privacy",cookies:"cookies",community:"community"};
 return <div className="settings-center">
  <aside className="settings-sidebar"><button className="mb-5 text-left text-2xl font-bold leading-tight" onClick={()=>navigate("home")}>Cài đặt và quyền riêng tư</button><label className="settings-search"><Search className="h-5 w-5 shrink-0"/><input aria-label="Tìm kiếm cài đặt bên trái" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Tìm kiếm cài đặt"/></label><nav aria-label="Danh mục cài đặt">{sections.map(section=><div key={section.title} className="settings-group"><h2>{section.title}</h2><p>{section.description}</p>{section.items.filter(item=>!query||matches.includes(item)).map(item=><button key={item.id} aria-current={panel===item.id?"page":undefined} onClick={()=>navigate(item.id)}><item.icon className="h-5 w-5 shrink-0"/>{item.label}</button>)}</div>)}</nav></aside>
  <div className="settings-body"><div className="settings-search-panel"><h1>{panel==="home"?"Tìm cài đặt bạn cần":selected?.label??"Cài đặt"}</h1><label className="settings-search"><Search className="h-6 w-6 shrink-0"/><input aria-label="Tìm kiếm cài đặt" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Tìm kiếm cài đặt"/></label></div>
   {demo&&<p className="my-4 text-xs text-muted-foreground">Bản xem thử · Lựa chọn và danh sách chặn lưu trên trình duyệt này.</p>}
   {query?<div className="settings-panel"><h2>Kết quả tìm kiếm</h2>{matches.length?matches.map(item=><button key={item.id} className="settings-result" onClick={()=>navigate(item.id)}><item.icon className="h-5 w-5"/>{item.label}<ChevronRight className="ml-auto h-5 w-5"/></button>):<p className="text-sm text-muted-foreground">Không có cài đặt phù hợp.</p>}</div>:panel==="home"?<>
    <div className="settings-panel"><h2>Cài đặt được truy cập nhiều nhất</h2><div className="settings-shortcuts"><button onClick={()=>navigate("blocks")}><span className="settings-illustration block-art"><UserRound/><Ban/></span><strong>Chặn</strong><p>Xem lại hoặc thêm người vào danh sách chặn của bạn.</p></button><button onClick={()=>navigate("activity")}><span className="settings-illustration activity-art"><FileText/></span><strong>Nhật ký hoạt động</strong><p>Xem và quản lý những hoạt động của bạn trên saigondualuoi.</p></button><button onClick={()=>navigate("appearance")}><span className="settings-illustration dark-art"><Lightbulb/></span><strong>Chế độ tối</strong><p>Chọn giao diện phù hợp với bạn.</p></button></div><h2 className="mt-8">Bạn đang tìm gì khác ư?</h2><button className="settings-center-link" onClick={()=>navigate("privacy")}><LockKeyhole className="h-12 w-12 shrink-0 text-muted-foreground"/><div><strong>Trung tâm quyền riêng tư</strong><p>Quản lý đối tượng của bài viết và người có thể liên hệ với bạn.</p></div><ChevronRight className="ml-auto shrink-0"/></button></div>
   </>:<div className="settings-panel"><Button variant="ghost" size="sm" className="mb-5" onClick={()=>navigate("home")}><ArrowLeft className="h-4 w-4"/>Tất cả cài đặt</Button>
    {panel==="security"&&<AccountSecurity demo={demo}/>}
    {privacyPanels.includes(panel)&&<>{panel==="stories"&&<p className="mb-5 text-sm text-muted-foreground">Thước phim dùng quyền hiển thị của bài đăng. Tin tự hết hạn chưa được mở.</p>}{children}</>}
    {panel==="blocks"&&<><h2>Danh sách chặn</h2><p className="mb-5 text-sm text-muted-foreground">{demo?"Thử chặn một người mẫu. Hệ thống sẽ ngăn gửi tin thử trong cuộc trò chuyện cá nhân với người đó.":"Người bị chặn không thể tương tác trực tiếp theo quyền của ứng dụng. Chặn không xóa các tin nhắn đã có."}</p>{blocked.length?blocked.map(person=><div key={person.id} className="flex items-center justify-between gap-3 border-b py-4"><strong className="text-sm">{person.name}</strong><Button disabled={pending} variant="outline" size="sm" onClick={()=>void changeBlocked(person,true)}>Bỏ chặn</Button></div>):<p className="rounded-xl bg-muted p-4 text-sm">Bạn chưa chặn ai.</p>}{demo?<form className="mt-5 flex flex-wrap gap-2" onSubmit={event=>{event.preventDefault();if(name)void changeBlocked({id:name,name});}}><select aria-label="Người dùng mẫu để chặn" value={name} onChange={event=>setName(event.target.value)} className="rounded-lg border bg-background p-2 text-sm"><option value="">Chọn người dùng mẫu</option>{["Minh Anh","Hoàng Nam","Linh Chi"].map(value=><option key={value}>{value}</option>)}</select><Button disabled={pending||!name} type="submit">Thêm vào danh sách chặn</Button></form>:<Link href={href("/friends?tab=search")} className="mt-5 inline-block text-sm text-primary">Tìm người dùng để mở hồ sơ và chặn</Link>}<p role="status" className="mt-3 text-sm">{status}</p></>}
    {panel==="appearance"&&<><h2>Chế độ tối</h2><p className="mb-6 text-sm text-muted-foreground">Lựa chọn được lưu trên trình duyệt này.</p><div className="space-y-3">{[["light","Tắt · Giao diện sáng"],["dark","Bật · Giao diện tối"],["system","Theo thiết bị"]].map(([value,label])=><label key={value} className="flex items-center gap-3 rounded-xl border p-4"><input type="radio" name="theme" checked={theme===value} onChange={()=>setTheme(value)}/>{label}</label>)}</div></>}
    {panel==="profile"&&<><h2>Thông tin trên trang cá nhân</h2><p className="mb-5 text-sm text-muted-foreground">Quản lý tên hiển thị, giới thiệu, ảnh đại diện và ảnh bìa.</p><Link className="text-primary" href={href("/settings/profile")}>Chỉnh sửa hồ sơ<ChevronRight className="ml-1 inline h-4 w-4"/></Link></>}
    {panel==="activity"&&<><h2>Nhật ký hoạt động</h2><p className="mb-5 text-sm text-muted-foreground">Xem lại bài viết, lượt thích và nội dung bạn đã lưu.</p><Link className="text-primary" href={href(demo?"/activity":`/profile/${username}`)}>Xem hoạt động của bạn<ChevronRight className="ml-1 inline h-4 w-4"/></Link></>}
    {panel==="apps"&&<><h2>Ứng dụng và trang web</h2><p className="text-sm leading-relaxed text-muted-foreground">Bạn chưa cấp quyền liên kết tài khoản nhạc trong ứng dụng. Khu âm nhạc mở Spotify, YouTube hoặc SoundCloud bằng liên kết/trình phát nhúng khi bạn chủ động chọn. Không đăng nhập thay bạn và không đọc thư viện cá nhân.</p><Link className="mt-5 inline-block text-primary" href={href("/music")}>Mở khu âm nhạc</Link></>}
    {panel==="lock"&&<><h2>Khóa bảo vệ trang cá nhân</h2><p className="mb-5 text-sm leading-relaxed text-muted-foreground">Khóa toàn bộ trang cá nhân chưa được hỗ trợ. Hiện bạn có thể đặt bài mới thành “Chỉ mình tôi” hoặc “Bạn bè”, giới hạn tin nhắn riêng và chặn người dùng. Đổi quyền mặc định không thay đổi bài cũ.</p><Button onClick={()=>navigate("privacy")}>Kiểm tra quyền hiển thị bài viết</Button></>}
    {panel==="tags"&&<><h2>Trang cá nhân và gắn thẻ</h2><p className="mb-5 text-sm text-muted-foreground">Gắn thẻ và duyệt thẻ chưa được mở. Bạn có thể quản lý nội dung hồ sơ hiện có.</p><Link className="text-primary" href={href("/settings/profile")}>Quản lý thông tin hồ sơ</Link></>}
    {policyMap[panel]&&<><h2>{selected?.label}</h2><p className="mb-5 text-sm text-muted-foreground">Đọc bản chính sách dành cho sản phẩm thử nghiệm. Các nội dung này cần được hoàn thiện trước khi phát hành công khai.</p><Link className="text-primary" href={`/policies/${policyMap[panel]}`}>Đọc {selected?.label?.toLocaleLowerCase("vi")}<ChevronRight className="ml-1 inline h-4 w-4"/></Link></>}
   </div>}
  </div>
 </div>;
}
