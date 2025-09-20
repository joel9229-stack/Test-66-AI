import React, { useEffect, useMemo, useRef, useState } from "react";

const KPI = {
  sessionId: (() => {
    try {
      const existing = typeof sessionStorage !== "undefined" && sessionStorage.getItem("kpi_session_id");
      if (existing) return existing;
      const id = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem("kpi_session_id", id);
      return id;
    } catch {
      return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    }
  })(),
  start: Date.now(),
  events: [],
  log(type, data = {}) {
    const evt = {
      t: Date.now(),
      type,
      ...data,
      sessionId: this.sessionId,
      path: (typeof window !== "undefined" && (window.location.hash || "#catalogo")) || "#catalogo",
    };
    this.events.push(evt);
    try {
      const stored = JSON.parse(localStorage.getItem("kpi_events") || "[]");
      stored.push(evt);
      localStorage.setItem("kpi_events", JSON.stringify(stored));
    } catch {}
  },
};

function csvEscape(val) { return String(val).replace(/"/g, '""'); }
function buildCSV(rows) { return rows.map(r => r.map(c => '"' + csvEscape(c) + '"').join(",")).join("\n"); }
function exportKPItoCSV() {
  const rows = [
    ["timestamp_ms","iso_time","sessionId","type","path","productId","productName","gender","category","price","qty","cartValue","gridIndex","extra"],
    ...KPI.events.map(e => [
      e.t, new Date(e.t).toISOString(), e.sessionId, e.type, e.path,
      e.productId ?? "", e.productName ?? "", e.gender ?? "", e.category ?? "",
      e.price ?? "", e.qty ?? "", e.cartValue ?? "", e.gridIndex ?? "",
      JSON.stringify(e.extra ?? {})
    ])
  ];
  const csv = buildCSV(rows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `kpis_${KPI.sessionId}.csv`; a.click();
  URL.revokeObjectURL(url);
}

const lf = (tags, lock) => `https://loremflickr.com/800/600/${tags}?lock=${lock}`;
const PRODUCTS = [
  { id:"m-u-1", name:"Zapatilla Urbana Boreal", gender:"masculino", category:"urbano", price:159.9, rating:4.4, reviews:84, img: lf("shoes,sneakers,men,urban",101) },
  { id:"m-u-2", name:"Sneaker Calle Nova", gender:"masculino", category:"urbano", price:189.9, rating:4.6, reviews:123, img: lf("shoes,sneakers,men,street",102) },
  { id:"m-u-3", name:"Skate Vulcan Rogue", gender:"masculino", category:"urbano", price:139.9, rating:4.2, reviews:71, img: lf("shoes,skate,men",103) },
  { id:"m-r-1", name:"Runner Aero X1", gender:"masculino", category:"running", price:249.0, rating:4.7, reviews:264, img: lf("shoes,running,men",104) },
  { id:"m-r-2", name:"Volta Sprint Pro", gender:"masculino", category:"running", price:279.0, rating:4.8, reviews:312, img: lf("shoes,runner,men",105) },
  { id:"m-r-3", name:"Trail Grip Terra", gender:"masculino", category:"running", price:299.0, rating:4.5, reviews:155, img: lf("shoes,trail,running,men",106) },
  { id:"m-f-1", name:"Oxford Cuero Clásico", gender:"masculino", category:"formal", price:329.0, rating:4.6, reviews:98, img: lf("shoes,oxford,leather,men",107) },
  { id:"m-f-2", name:"Mocasín Urbano Premium", gender:"masculino", category:"formal", price:309.0, rating:4.4, reviews:65, img: lf("shoes,loafer,men",108) },
  { id:"w-u-1", name:"Zapatilla Urbana Luma", gender:"femenino", category:"urbano", price:159.9, rating:4.5, reviews:143, img: lf("shoes,sneakers,women,urban",201) },
  { id:"w-u-2", name:"Sneaker Core Vibe", gender:"femenino", category:"urbano", price:179.9, rating:4.6, reviews:201, img: lf("shoes,sneakers,women,street",202) },
  { id:"w-u-3", name:"Plataforma City Rise", gender:"femenino", category:"urbano", price:199.9, rating:4.3, reviews:77, img: lf("shoes,platform,women",203) },
  { id:"w-r-1", name:"Runner Breeze W", gender:"femenino", category:"running", price:239.0, rating:4.7, reviews:188, img: lf("shoes,running,women",204) },
  { id:"w-r-2", name:"Sprint Helix W", gender:"femenino", category:"running", price:269.0, rating:4.8, reviews:254, img: lf("shoes,runner,women",205) },
  { id:"w-r-3", name:"Trail Ridge W", gender:"femenino", category:"running", price:289.0, rating:4.5, reviews:130, img: lf("shoes,trail,running,women",206) },
  { id:"w-f-1", name:"Tacón Clásico Aura", gender:"femenino", category:"formal", price:319.0, rating:4.4, reviews:91, img: lf("shoes,heels,women",207) },
  { id:"w-f-2", name:"Stiletto Minimal Noir", gender:"femenino", category:"formal", price:339.0, rating:4.6, reviews:73, img: lf("shoes,stiletto,black,women",208) },
];

const categoryBadge = {
  urbano:"bg-indigo-50 text-indigo-700 ring-indigo-200",
  running:"bg-emerald-50 text-emerald-700 ring-emerald-200",
  formal:"bg-amber-50 text-amber-700 ring-amber-200",
};

function ExternalOrSvgImage({ p, className = "w-full h-44 sm:h-52 md:h-56" }) {
  const [broken, setBroken] = React.useState(false);
  const seed = Array.from(p.id).reduce((a,c)=>a+c.charCodeAt(0),0);
  const hue = (seed*37)%360; const hue2 = (hue+35)%360;
  const bg = `hsl(${hue} 70% 92%)`; const fg = `hsl(${hue} 65% 35%)`; const fg2 = `hsl(${hue2} 65% 45%)`;
  const isFormal = p.category==="formal"; const isRunning = p.category==="running";
  if (p.img && !broken) return <img src={p.img} alt={p.name} className={`${className} object-cover rounded-xl`} loading="lazy" onError={()=>setBroken(true)} />;
  return (<svg className={`${className} object-cover rounded-xl`} viewBox="0 0 200 140" role="img" aria-label={`${p.name} (${p.category})`}>
    <defs><linearGradient id={`g-${p.id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={bg}/><stop offset="100%" stopColor={`hsl(${hue} 70% 86%)`}/></linearGradient></defs>
    <rect x="0" y="0" width="200" height="140" rx="16" fill={`url(#g-${p.id})`}/>
    <ellipse cx="110" cy="110" rx="60" ry="10" fill={`hsl(${hue} 20% 80%)`}/>
    {isFormal? <g><path d="M30 85 C60 60, 120 55, 170 80 L170 95 L30 95 Z" fill={fg}/><rect x="55" y="70" width="45" height="10" rx="4" fill={fg2}/><circle cx="70" cy="75" r="2" fill="white"/><circle cx="80" cy="75" r="2" fill="white"/><circle cx="90" cy="75" r="2" fill="white"/></g>
      : isRunning? <g><path d="M25 90 C50 60, 130 60, 165 85 L165 98 L25 98 Z" fill={fg}/><path d="M40 70 L70 70" stroke={fg2} strokeWidth="4" strokeLinecap="round"/><path d="M45 78 L78 78" stroke={fg2} strokeWidth="3" strokeLinecap="round"/><path d="M50 86 L84 86" stroke={fg2} strokeWidth="2" strokeLinecap="round"/></g>
      : <g><path d="M28 88 C60 68, 120 65, 170 86 L170 100 L28 100 Z" fill={fg}/><rect x="60" y="72" width="55" height="12" rx="6" fill={fg2}/><circle cx="70" cy="78" r="2" fill="white"/><circle cx="82" cy="78" r="2" fill="white"/><circle cx="94" cy="78" r="2" fill="white"/><circle cx="106" cy="78" r="2" fill="white"/></g>}
    <text x="16" y="30" fill={`hsl(${hue} 25% 35%)`} fontSize="14" opacity="0.25">{p.category}</text>
  </svg>);
}

function StarRating({ value }) {
  const full = Math.round(value);
  return <div className="flex items-center gap-1 text-yellow-500" aria-label={`Calificación ${value}`}>{Array.from({length:5}).map((_,i)=><span key={i}>{i<full?"★":"☆"}</span>)}</div>;
}

function Header({ cartCount, onSearchChange }) {
  return (
    <header className="bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60 border-b">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
        <div className="font-bold text-xl">DemoShop</div>
        <input placeholder="Buscar..." className="flex-1 border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring" onChange={(e)=>onSearchChange(e.target.value)}/>
        <a href="#carrito" className="relative px-3 py-2 rounded-lg hover:bg-gray-100">🛒
          <span className="sr-only">Carrito</span>
          {cartCount>0 && <span className="absolute -top-1 -right-1 bg-black text-white text-xs rounded-full px-1">{cartCount}</span>}
        </a>
      </div>
    </header>
  );
}

function Filters({ gender, setGender, category, setCategory }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-gray-500">Filtrar:</span>
      <div className="flex gap-2">
        {[{key:"",label:"Todos"},{key:"masculino",label:"Hombre"},{key:"femenino",label:"Mujer"}].map(g=>(
          <button key={g.key} onClick={()=>setGender(g.key)} className={`px-3 py-1.5 rounded-full text-sm border ${gender===g.key?"bg-black text-white":"bg-white hover:bg-gray-50"}`}>{g.label}</button>
        ))}
      </div>
      <div className="flex gap-2">
        {[{key:"",label:"Todo estilo"},{key:"urbano",label:"Urbano"},{key:"running",label:"Running"},{key:"formal",label:"Formal"}].map(c=>(
          <button key={c.key} onClick={()=>setCategory(c.key)} className={`px-3 py-1.5 rounded-full text-sm border ${category===c.key?"bg-gray-900 text-white":"bg-white hover:bg-gray-50"}`}>{c.label}</button>
        ))}
      </div>
    </div>
  );
}

function GridCard({ p, index, onOpen }) {
  const ref = useRef(null);
  const hasLogged = useRef(false);
  useEffect(()=>{
    if(!ref.current || typeof IntersectionObserver==="undefined") return;
    const obs=new IntersectionObserver((entries)=>{
      entries.forEach(en=>{
        if(!hasLogged.current && en.isIntersecting && en.intersectionRatio>0){
          hasLogged.current=true;
          KPI.log("impression",{productId:p.id,productName:p.name,gender:p.gender,category:p.category,price:p.price,gridIndex:index});
        }
      });
    },{threshold:0.25});
    obs.observe(ref.current); return ()=>obs.disconnect();
  },[p,index]);
  return (
    <article ref={ref} className="group border rounded-2xl p-3 hover:shadow-sm transition bg-white">
      <button className="text-left w-full" onClick={()=>{ onOpen(p,index); KPI.log("view_product",{productId:p.id,productName:p.name,gender:p.gender,category:p.category,price:p.price,gridIndex:index}); }}>
        <div className="relative">
          <ExternalOrSvgImage p={p} />
          <span className={`absolute top-2 left-2 text-xs px-2 py-1 rounded-full ring ${categoryBadge[p.category]}`}>{p.category}</span>
        </div>
        <h3 className="mt-3 font-semibold leading-tight group-hover:underline">{p.name}</h3>
        <div className="flex items-center justify_between mt-1">
          <span className="sr-only">rating</span>
        </div>
        <div className="mt-2 font-bold">S/ {p.price.toFixed(2)}</div>
      </button>
    </article>
  );
}

function ProductModal({ p, onClose, onAdd }) {
  const isMobile = typeof window!=="undefined" && window.matchMedia && window.matchMedia("(max-width: 640px)").matches;
  useEffect(()=>{ const onKey=(e)=>{ if(e.key==="Escape") onClose(); }; window.addEventListener("keydown",onKey); return ()=>window.removeEventListener("keydown",onKey); },[onClose]);
  if(!p) return null;
  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-black/50" onClick={onClose}/>
      <div className={`absolute ${isMobile?"inset-0":"inset-6"} bg-white rounded-none sm:rounded-3xl overflow-auto flex flex-col`} role="dialog" aria-modal="true">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold">{p.name}</h3>
          <button className="px-3 py-1.5 rounded-lg hover:bg-gray-100" onClick={onClose}>✕</button>
        </div>
        <div className="p-4 grid gap-4 sm:grid-cols-2">
          <ExternalOrSvgImage p={p} className="w-full h-56 sm:h-full" />
          <div>
            <div className="flex items-center gap-2"><span className="text-sm text-gray-500">{p.reviews} reviews</span></div>
            <div className="mt-3 text-2xl font-bold">S/ {p.price.toFixed(2)}</div>
            <p className="mt-2 text-sm text-gray-600">Calzado {p.category}. Diseñado para comodidad y durabilidad. Envío a todo el país.</p>
            <div className="mt-4 flex gap-2">{[35,36,37,38,39,40,41,42,43,44].map(s=> <button key={s} className="px-3 py-2 border rounded-lg text-sm hover:bg-gray-50">{s}</button>)}</div>
            <button className="mt-4 w-full bg-black text-white rounded-xl px-4 py-3 font-medium" onClick={()=>{ onAdd(p); KPI.log("add_to_cart",{productId:p.id,productName:p.name,gender:p.gender,category:p.category,price:p.price,qty:1}); }}>Agregar al carrito</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Cart({ items, onChangeQty, onRemove }) {
  const total = items.reduce((s,it)=>s+it.price*it.qty,0);
  return (
    <div className="max-w-4xl mx-auto p-4">
      <h2 className="text-xl font-semibold mb-3">Carrito</h2>
      {items.length===0? <p className="text-gray-600">Tu carrito está vacío.</p> :
      <div className="space-y-3">
        {items.map(it=>(
          <div key={it.id} className="flex items-center gap-3 border rounded-xl p-3 bg-white">
            <div className="w-20"><ExternalOrSvgImage p={it} className="w-full h-16" /></div>
            <div className="flex-1">
              <div className="font-medium">{it.name}</div>
              <div className="text-sm text-gray-500 capitalize">{it.gender} · {it.category}</div>
              <div className="mt-1 font-semibold">S/ {(it.price*it.qty).toFixed(2)}</div>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-2 py-1 border rounded" onClick={()=>onChangeQty(it.id, Math.max(1,it.qty-1))}>-</button>
              <span>{it.qty}</span>
              <button className="px-2 py-1 border rounded" onClick={()=>onChangeQty(it.id, it.qty+1)}>+</button>
            </div>
            <button className="px-3 py-2 rounded-lg hover:bg-gray-100" onClick={()=>onRemove(it.id)}>✕</button>
          </div>
        ))}
        <div className="flex items-center justify-between pt-2 border-t">
          <div className="text-lg font-bold">Total: S/ {total.toFixed(2)}</div>
          <a href="#pago" className="bg-black text-white rounded-xl px-4 py-3">Ir a pagar</a>
        </div>
      </div>}
    </div>
  );
}

function Checkout({ items, onPaid }) {
  const total = items.reduce((s,it)=>s+it.price*it.qty,0);
  const [form, setForm] = useState({ nombre:"", email:"", direccion:"", tarjeta:"" });
  const valid = form.nombre && form.email && form.direccion && form.tarjeta.length>=12;
  return (
    <div className="max-w-3xl mx-auto p-4">
      <h2 className="text-xl font-semibold mb-3">Pago</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm">Nombre completo</label>
          <input className="w-full border rounded-lg px-3 py-2" value={form.nombre} onChange={(e)=>setForm({...form,nombre:e.target.value})}/>
          <label className="text-sm">Email</label>
          <input className="w-full border rounded-lg px-3 py-2" value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})}/>
          <label className="text-sm">Dirección</label>
          <input className="w-full border rounded-lg px-3 py-2" value={form.direccion} onChange={(e)=>setForm({...form,direccion:e.target.value})}/>
          <label className="text-sm">Tarjeta</label>
          <input className="w-full border rounded-lg px-3 py-2" placeholder="1111 2222 3333 4444" value={form.tarjeta} onChange={(e)=>setForm({...form,tarjeta:e.target.value})}/>
        </div>
        <div className="border rounded-xl p-3 bg-white h-fit">
          <h3 className="font-medium mb-2">Resumen</h3>
          <ul className="space-y-1 text-sm">
            {items.map(it=>(<li key={it.id} className="flex justify-between"><span>{it.name} × {it.qty}</span><span>S/ {(it.price*it.qty).toFixed(2)}</span></li>))}
          </ul>
          <div className="mt-2 pt-2 border-t flex justify-between font-semibold"><span>Total</span><span>S/ {total.toFixed(2)}</span></div>
          <button className={`mt-3 w-full rounded-xl px-4 py-3 ${valid?"bg-black text-white":"bg-gray-200 text-gray-500"}`} disabled={!valid} onClick={()=>onPaid()}>Pagar ahora</button>
        </div>
      </div>
    </div>
  );
}

function Success() {
  return (<div className="max-w-xl mx-auto p-6 text-center"><div className="text-5xl">✅</div><h2 className="mt-3 text-2xl font-bold">¡Pago realizado!</h2><p className="mt-2 text-gray-600">Gracias por tu compra. Esto es una simulación.</p><a href="#catalogo" className="inline-block mt-4 px-4 py-2 rounded-xl border">Volver al catálogo</a></div>);
}

export default function App() {
  const [query,setQuery]=useState("");
  const [gender,setGender]=useState("");
  const [category,setCategory]=useState("");
  const [active,setActive]=useState("catalogo");
  const [modal,setModal]=useState(null);
  const [cart,setCart]=useState([]);
  const [paid,setPaid]=useState(false);

  useEffect(()=>{
    const sync=()=>{ const h=(window.location.hash||"#catalogo").replace("#",""); setActive(h); };
    window.addEventListener("hashchange",sync); sync();
    KPI.log("session_start",{extra:{ua:navigator.userAgent}});
    const beforeUnload=()=>KPI.log("session_end",{extra:{timeOnSite_ms:Date.now()-KPI.start}});
    window.addEventListener("beforeunload",beforeUnload);
    return ()=>window.removeEventListener("beforeunload",beforeUnload);
  },[]);

  useEffect(()=>{
    function assert(c,m){ if(!c){ console.error("❌ Test:",m); return false;} console.log("✅ Test:",m); return true; }
    try{
      const total=PRODUCTS.length;
      assert(total===16,`Hay 16 productos (actual: ${total})`);
      const men=PRODUCTS.filter(p=>p.gender==="masculino"); const women=PRODUCTS.filter(p=>p.gender==="femenino");
      assert(men.length===8,`8 productos masculinos (actual: ${men.length})`);
      assert(women.length===8,`8 productos femeninos (actual: ${women.length})`);
      const countBy=(arr,cat)=>arr.filter(p=>p.category===cat).length;
      assert(countBy(men,"urbano")===3,"Hombre: 3 urbano");
      assert(countBy(men,"running")===3,"Hombre: 3 running");
      assert(countBy(men,"formal")===2,"Hombre: 2 formal");
      assert(countBy(women,"urbano")===3,"Mujer: 3 urbano");
      assert(countBy(women,"running")===3,"Mujer: 3 running");
      assert(countBy(women,"formal")===2,"Mujer: 2 formal");
      assert(PRODUCTS.every(p=>typeof p.img==="string"&&p.img.startsWith("http")),"Cada producto tiene URL de imagen válida");
      const sample='a"b'; const escaped = '"' + csvEscape(sample) + '"'; assert(escaped === '"a""b"',"CSV escape correcto");
      const testRows=[["a","b,c"],['d"e',"f"]]; const out=buildCSV(testRows); assert(out.split("\n").length===testRows.length,"buildCSV genera líneas correctas");
    }catch(e){ console.error("❌ Self tests error:",e); }
  },[]);

  const filtered = useMemo(()=>{
    const q=query.trim().toLowerCase();
    return PRODUCTS.filter(p=>(!gender||p.gender===gender)&&(!category||p.category===category)&&(!q||p.name.toLowerCase().includes(q)));
  },[query,gender,category]);

  const addToCart=(p)=>{ setCart(prev=>{ const ex=prev.find(i=>i.id===p.id); return ex? prev.map(i=>i.id===p.id?{...i,qty:i.qty+1}:i):[...prev,{...p,qty:1}]; }); };
  const changeQty=(id,qty)=>setCart(prev=>prev.map(i=>i.id===id?{...i,qty}:i));
  const removeFromCart=(id)=>setCart(prev=>prev.filter(i=>i.id!==id));

  const Route=()=>{
    if(active==="carrito") return <Cart items={cart} onChangeQty={changeQty} onRemove={removeFromCart}/>;
    if(active==="pago") return paid? <Success/> : <Checkout items={cart} onPaid={()=>{ setPaid(true); setCart([]); }}/>;
    return (<div className="max-w-6xl mx-auto p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h2 className="text-xl font-semibold">Catálogo</h2>
        <Filters gender={gender} setGender={setGender} category={category} setCategory={setCategory}/>
      </div>
      <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {filtered.map((p,idx)=>(<GridCard key={p.id} p={p} index={idx} onOpen={(prod)=>setModal(prod)} />))}
      </div>
      {filtered.length===0 && <p className="text-gray-600 mt-6">No se encontraron productos con esos filtros.</p>}
      <div className="mt-6 text-xs text-gray-500">Tip: exporta el CSV y calcula CTR por posición con los eventos <code>impression</code> y <code>view_product</code>.</div>
    </div>);
  };

  return (<div className="min-h-screen bg-gray-50">
    <Header cartCount={cart.length} onSearchChange={(v)=>{ setQuery(v); KPI.log("search",{extra:{q:v}}); }}/>
    <main className="pb-10"><Route/></main>
    <footer className="border-t bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="text-sm text-gray-600">© DemoShop — Web de prueba para tesis.</div>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 rounded-lg border text-sm" onClick={exportKPItoCSV}>Exportar KPIs (CSV)</button>
          <button className="px-3 py-1.5 rounded-lg border text-sm" onClick={()=>{ localStorage.removeItem("kpi_events"); location.reload(); }}>Reiniciar sesión</button>
          <a href="#carrito" className="px-3 py-1.5 rounded-lg border text-sm">Ver carrito</a>
          <a href="#pago" className="px-3 py-1.5 rounded-lg border text-sm">Ir a pago</a>
        </div>
      </div>
    </footer>
    {modal && <ProductModal p={modal} onClose={()=>setModal(null)} onAdd={(p)=>{ addToCart(p); setModal(null); }}/>}</div>);
}
