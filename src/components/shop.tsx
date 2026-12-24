"use client";
import * as React from "react";
import {Search,ShoppingCart,ShoppingBag,Plus,Minus,Trash2,ArrowUpDown} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Dialog,DialogContent,DialogTitle,DialogDescription} from "@/components/ui/dialog";

const products=[
 {id:"headphones",title:"Tai nghe chụp tai · mẫu trưng bày",category:"Điện tử",price:349000,photo:"headphones",description:"Ảnh sản phẩm minh họa. Thử xem chi tiết và thêm vào giỏ hàng; chưa có người bán hoặc giao dịch thật."},
 {id:"shirt",title:"Áo thun trắng basic",category:"Thời trang",price:129000,photo:"shirt",description:"Mẫu áo thun cho giao diện mua sắm. Size và chất liệu là nội dung mẫu, chưa có hàng hóa được rao bán."},
 {id:"shoes",title:"Giày thể thao đỏ",category:"Thời trang",price:459000,photo:"shoes",description:"Ảnh chụp có sẵn dùng để minh họa danh mục. Giá hiển thị là giá demo, không phải báo giá của thương hiệu trong ảnh."},
 {id:"watch",title:"Đồng hồ tối giản",category:"Phụ kiện",price:299000,photo:"watch",description:"Sản phẩm demo cho luồng duyệt và giỏ hàng. Không nhận thanh toán hoặc tạo đơn mua thật."},
 {id:"bag",title:"Túi tote vải tiện dụng",category:"Phụ kiện",price:219000,photo:"bag",description:"Ảnh minh họa từ Unsplash. Giỏ hàng lưu trên trình duyệt, chưa kết nối kho hàng hoặc đơn vị vận chuyển."},
];
type Product=typeof products[number];
const money=(value:number)=>new Intl.NumberFormat("vi-VN",{style:"currency",currency:"VND"}).format(value);
export function Shop(){
 const [query,setQuery]=React.useState("");
 const [category,setCategory]=React.useState("Tất cả");
 const [sort,setSort]=React.useState("default");
 const [cart,setCart]=React.useState<Record<string,number>>({});
 const [ready,setReady]=React.useState(false);
 const [selected,setSelected]=React.useState<Product|null>(null);
 const [cartOpen,setCartOpen]=React.useState(false);
 const [notice,setNotice]=React.useState("");
 React.useEffect(()=>{try{const raw=JSON.parse(localStorage.getItem("saigondualuoi-demo-cart")??"{}");if(raw&&typeof raw==="object"&&!Array.isArray(raw))setCart(Object.fromEntries(Object.entries(raw).filter(([id,count])=>products.some(product=>product.id===id)&&Number.isInteger(count)&&Number(count)>0&&Number(count)<=10) as [string,number][]));}catch{}setReady(true);},[]);
 React.useEffect(()=>{if(ready)try{localStorage.setItem("saigondualuoi-demo-cart",JSON.stringify(cart));}catch{}},[cart,ready]);
 const quantity=Object.values(cart).reduce((sum,count)=>sum+count,0);
 const total=products.reduce((sum,product)=>sum+product.price*(cart[product.id]??0),0);
 const change=(id:string,delta:number)=>setCart(previous=>{const next={...previous};next[id]=Math.min(10,Math.max(0,(next[id]??0)+delta));if(!next[id])delete next[id];return next;});
 const add=(product:Product)=>{change(product.id,1);setNotice(`Đã thêm ${product.title} vào giỏ demo.`);};
 const filtered=products.filter(product=>(category==="Tất cả"||product.category===category)&&product.title.toLocaleLowerCase("vi").includes(query.toLocaleLowerCase("vi"))).sort((a,b)=>sort==="asc"?a.price-b.price:sort==="desc"?b.price-a.price:0);
 return <section className="shop-page"><div className="shop-banner"><div><p className="text-sm font-medium">Chợ nhỏ saigondualuoi</p><h1>Góc mua sắm của tụi mình.</h1><p>Khám phá đồ dùng, phụ kiện và những món bạn thích.</p></div><ShoppingBag className="hidden h-24 w-24 shrink-0 opacity-70 sm:block"/></div><div className="shop-notice">Sản phẩm, giá và giỏ hàng là demo. Chưa có thanh toán, người bán hoặc đơn hàng thật.</div>
 <div className="shop-toolbar"><label className="shop-search"><Search className="h-5 w-5"/><input aria-label="Tìm kiếm sản phẩm" placeholder="Bạn muốn tìm món gì?" value={query} onChange={event=>setQuery(event.target.value)}/></label><Button variant="outline" onClick={()=>setCartOpen(true)}><ShoppingCart className="h-4 w-4"/>Giỏ hàng ({quantity})</Button></div>
 <div className="shop-categories">{["Tất cả","Thời trang","Điện tử","Phụ kiện"].map(name=><button key={name} aria-pressed={category===name} onClick={()=>setCategory(name)}>{name}</button>)}<label className="ml-auto flex items-center gap-2 text-xs text-muted-foreground"><ArrowUpDown className="h-4 w-4"/><select aria-label="Sắp xếp sản phẩm" className="rounded-lg border bg-card p-2 text-foreground" value={sort} onChange={event=>setSort(event.target.value)}><option value="default">Gợi ý hôm nay</option><option value="asc">Giá thấp đến cao</option><option value="desc">Giá cao đến thấp</option></select></label></div>
 <p role="status" className="mb-4 text-sm text-primary">{notice}</p><div className="product-grid">{filtered.map(product=><article className="product-card" key={product.id}><button className="block w-full text-left" aria-label={`Xem ${product.title}`} onClick={()=>setSelected(product)}><img src={`/photos/${product.photo}.jpg`} alt={product.title} loading="lazy"/><div className="p-4 pb-2"><span className="text-[10px] text-muted-foreground">Mẫu minh họa · {product.category}</span><h2 className="mt-1 line-clamp-2 min-h-10 text-sm font-medium">{product.title}</h2><strong className="mt-3 block text-lg text-orange-600 dark:text-orange-400">{money(product.price)}</strong></div></button><div className="px-4 pb-4"><Button className="w-full" variant="outline" size="sm" onClick={()=>add(product)}><Plus className="h-4 w-4"/>Thêm vào giỏ</Button></div></article>)}</div>{!filtered.length&&<p className="p-10 text-center text-sm text-muted-foreground">Không có sản phẩm mẫu phù hợp.</p>}
 <p className="mt-6 text-xs text-muted-foreground">Ảnh chụp mẫu: Unsplash. Hình ảnh không thể hiện quan hệ hợp tác hoặc cửa hàng chính thức của thương hiệu trong ảnh.</p>
 <Dialog open={Boolean(selected)} onOpenChange={open=>{if(!open)setSelected(null);}}><DialogContent>{selected&&<><DialogTitle>{selected.title}</DialogTitle><DialogDescription>Chi tiết sản phẩm mẫu, không phải tin rao bán thật.</DialogDescription><img src={`/photos/${selected.photo}.jpg`} alt={selected.title} className="max-h-64 w-full rounded-xl object-cover"/><strong className="text-2xl text-orange-600">{money(selected.price)}</strong><p className="text-sm text-muted-foreground">{selected.description}</p><Button onClick={()=>{add(selected);setSelected(null);setCartOpen(true);}}>Thêm vào giỏ demo</Button></>}</DialogContent></Dialog>
 <Dialog open={cartOpen} onOpenChange={setCartOpen}><DialogContent><DialogTitle>Giỏ hàng demo ({quantity})</DialogTitle><DialogDescription>Dữ liệu chỉ lưu trên thiết bị này. Không phát sinh đơn hàng hay thanh toán.</DialogDescription>{products.filter(product=>cart[product.id]).map(product=><div key={product.id} className="flex items-center gap-3 border-b py-3"><img src={`/photos/${product.photo}.jpg`} alt="" className="h-16 w-16 rounded-lg object-cover"/><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{product.title}</p><p className="text-xs text-muted-foreground">{money(product.price)}</p><div className="mt-2 flex items-center gap-3"><button aria-label={`Giảm ${product.title}`} onClick={()=>change(product.id,-1)}><Minus className="h-4 w-4"/></button><span className="text-sm">{cart[product.id]}</span><button aria-label={`Tăng ${product.title}`} disabled={cart[product.id]>=10} onClick={()=>change(product.id,1)}><Plus className="h-4 w-4"/></button></div></div><button aria-label={`Xóa ${product.title}`} onClick={()=>setCart(previous=>{const next={...previous};delete next[product.id];return next;})}><Trash2 className="h-4 w-4 text-muted-foreground"/></button></div>)}{!quantity&&<p className="py-8 text-center text-sm text-muted-foreground">Giỏ hàng chưa có sản phẩm.</p>}<div className="flex items-center justify-between py-3 font-bold"><span>Tổng giá minh họa</span><span>{money(total)}</span></div><p className="rounded-xl bg-muted p-3 text-xs text-muted-foreground">Thanh toán chưa mở. Chưa thu thập địa chỉ, thông tin thẻ hoặc tạo đơn mua hàng.</p></DialogContent></Dialog>
 </section>;
}
