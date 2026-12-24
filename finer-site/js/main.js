/* FINER — site scripts (no libraries needed) */
// fine-line sculpture: thin rings that twist, and lean toward the pointer
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll(".fine").forEach((c,n)=>{
 const g=c.getContext("2d");let mx=0,my=0,x=0,y=0;
 c.onpointermove=e=>{const r=c.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5};
 c.onpointerleave=()=>{mx=my=0};
 let on=false,last=0;
 const draw=ms=>{
  if(on&&!calm)requestAnimationFrame(draw);
  if(ms-last<33&&ms)return;last=ms;
  const t=calm?0:ms/1400+n*2;x+=(mx-x)*.06;y+=(my-y)*.06;
  g.setTransform(440/680,0,0,440/680,0,0);g.clearRect(0,0,680,680);g.strokeStyle=n%2?"#d65f38":"#173b32";g.lineWidth=1.6;
  g.globalAlpha=.8;
  if(n===1){ // services: ripple lines that lift around the pointer
   for(let i=0;i<26;i++){g.beginPath();for(let px=40;px<=640;px+=10){const y0=90+i*20,d=(px-340-x*680)**2+(y0-340-y*680)**2,yy=y0+Math.sin(px*.012+t*1.6+i*.35)*18-Math.exp(-d/9000)*60;px===40?g.moveTo(px,yy):g.lineTo(px,yy)}g.stroke()}
  }else if(n===2){ // contacts: threads with dots that bend toward the pointer
   g.fillStyle="#173b32";for(let i=0;i<72;i++){const a=i/72*6.283+t*.15,r=210+Math.sin(t*2+i*.5)*60,ex=340+Math.cos(a)*r+x*90,ey=340+Math.sin(a)*r+y*90;g.beginPath();g.moveTo(340,340);g.quadraticCurveTo(340+Math.cos(a+.8)*r*.5+x*300,340+Math.sin(a+.8)*r*.5+y*300,ex,ey);g.stroke();g.beginPath();g.arc(ex,ey,5,0,7);g.fill()}
  }else for(let i=0;i<28;i++){const k=i/28;g.beginPath();
   g.ellipse(340+x*260*k+Math.sin(t+k*5)*26,340+y*260*k+Math.cos(t*.8+k*4)*26,40+k*260,(40+k*260)*(.3+.65*Math.abs(Math.sin(t*.5+k*3))),t*.3+k*3.6,0,7);
   g.globalAlpha=.25+.6*(1-k);g.stroke()}
  };
 draw(0);
 new IntersectionObserver(([e])=>{const was=on;on=e.isIntersecting;if(on&&!was&&!calm)requestAnimationFrame(draw)}).observe(c);
});

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
document.documentElement.classList.add("js");
$$(".image-trigger img,.website-preview img").forEach(i=>{i.loading="eager";i.decoding="sync"});
// ---- scroll reveal -------------------------------------------------------
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");seen.unobserve(e.target)}}),{threshold:.08});
$$(".up,.section-title,.site,.logo-item,.poster-item,.thumb-card").forEach(el=>{
 const i=[...el.parentNode.children].indexOf(el);
 el.style.setProperty("--d",(i%4)*.07+"s");el.classList.add("reveal");seen.observe(el)});

// ---- images that are missing show a labelled placeholder -----------------
$$(".image-trigger img").forEach(img=>{
 const fail=()=>{const b=img.closest(".image-trigger");b.classList.add("missing");b.dataset.ph=decodeURI(img.getAttribute("src")).split("/").pop();img.remove()};
 img.addEventListener("error",fail,{once:true});
 if(img.complete&&!img.naturalWidth&&img.getAttribute("src"))fail()});

// ---- logos: rows are balanced so each one fills the full width -----------
{const g=$(".logo-gallery");
 if(g){const items=$$(".logo-item",g),ar=it=>{const im=$("img",it);return im&&im.naturalWidth?im.naturalWidth/im.naturalHeight:1.5};
  const ready=items.map(it=>{const im=$("img",it);return new Promise(r=>{if(!im||im.complete)r();else{im.addEventListener("load",r,{once:true});im.addEventListener("error",r,{once:true})}})});
  const layout=()=>{
   const W=g.clientWidth,H=parseFloat(getComputedStyle(g).getPropertyValue("--h"))||220,a=items.map(ar),n=a.length;
   const sum=(i,j)=>a.slice(i,j).reduce((s,x)=>s+x,0);
   const k=Math.max(1,Math.min(n,Math.round(sum(0,n)*H/W)));
   const cost=(i,j)=>((W-(j-i-1))/sum(i,j)-H)**2,memo=new Map();
   // best way to cut the logos into k rows, so every row is close to the target height
   const best=(i,r)=>{const key=i+","+r;if(memo.has(key))return memo.get(key);let res;
    if(r===1)res={c:cost(i,n),cut:[n]};
    else{res={c:Infinity};for(let j=i+1;j<=n-r+1;j++){const b=best(j,r-1),c=cost(i,j)+b.c;if(c<res.c)res={c,cut:[j,...b.cut]}}}
    memo.set(key,res);return res};
   g.classList.add("justified");g.textContent="";
   let s=0;best(0,k).cut.forEach(e=>{const row=document.createElement("div");row.className="logo-row";
    items.slice(s,e).forEach(it=>{it.style.setProperty("--ar",ar(it).toFixed(4));row.append(it)});
    row.style.height=(W-(e-s-1))/sum(s,e)+"px";g.append(row);s=e})};
  Promise.all(ready).then(()=>{layout();let w=g.clientWidth;addEventListener("resize",()=>{if(g.clientWidth!==w){w=g.clientWidth;layout()}})})}}

// ---- lightbox: opens any design and steps through its own section --------
const lb=$("#lightbox"),lbi=$("#lightbox-image"),lbCount=$("#lb-count"),lbTitle=$("#lb-title");
let group=[],at=0;
const show=i=>{at=(i+group.length)%group.length;const im=$("img",group[at]);
 lbi.src=im.currentSrc||im.src;lbi.alt=im.alt;
 lbCount.textContent=`${String(at+1).padStart(2,"0")} / ${String(group.length).padStart(2,"0")}`;lbTitle.textContent=im.alt;
 $$(".lb-nav",lb).forEach(b=>b.hidden=group.length<2)};
document.addEventListener("click",e=>{
 const t=e.target.closest(".image-trigger");
 if(t&&!t.classList.contains("missing")){
  const box=t.closest("[data-gallery]")||t.parentNode;
  group=$$(".image-trigger",box).filter(b=>!b.classList.contains("missing")&&$("img",b));
  show(group.indexOf(t));lb.showModal()}
 else if(e.target===lb)lb.close();
 const o=e.target.closest("[data-open]");if(o)$(".image-trigger",o.closest(".brand-panel")).click()});
$("#close-lightbox").onclick=()=>lb.close();
$(".lb-prev").onclick=()=>show(at-1);$(".lb-next").onclick=()=>show(at+1);
lb.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")show(at-1);if(e.key==="ArrowRight")show(at+1)});
let sx=null;lb.addEventListener("pointerdown",e=>sx=e.clientX);
lb.addEventListener("pointerup",e=>{if(sx!==null&&Math.abs(e.clientX-sx)>60&&e.target===lbi)show(at+(e.clientX<sx?1:-1));sx=null});
lb.addEventListener("close",()=>lbi.removeAttribute("src"));

// ---- branding: earlier boards shrink and dim as the next one covers them -
{const panels=$$(".brand-panel"),box=$(".brand-stack");let busy=false,on=false;
 const update=()=>{busy=false;panels.forEach((p,i)=>{const nx=panels[i+1];if(!nx)return;
  const top=parseFloat(getComputedStyle(p).top)||0,t=Math.min(1,Math.max(0,1-(nx.getBoundingClientRect().top-top)/p.offsetHeight));
  p.style.transform=`scale(${1-t*.05})`;p.style.setProperty("--dim",(t*.35).toFixed(3))})};
  if(!calm&&box){new IntersectionObserver(([e])=>{on=e.isIntersecting}).observe(box);
  addEventListener("scroll",()=>{if(on&&!busy){busy=true;requestAnimationFrame(update)}},{passive:true})}}

// ---- thumbnails: gentle 3D tilt that follows the pointer -----------------
if(!calm&&matchMedia("(hover:hover)").matches)$$(".thumb-card .image-trigger").forEach(b=>{
 b.addEventListener("pointermove",e=>{const r=b.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  b.style.transform=`perspective(800px) rotateY(${x*9}deg) rotateX(${-y*9}deg) scale(1.02)`});
 b.addEventListener("pointerleave",()=>b.style.transform="")});

// ---- contact form: FormSubmit, with an email-app fallback ----------------
$("#form").addEventListener("submit",async e=>{e.preventDefault();
 const f=e.target,note=$("#note"),btn=$("button",f),to="nofilhafeez1@gmail.com";
 const g=n=>f.elements.namedItem(n).value.trim(),name=g("name"),email=g("email"),message=g("message");
 btn.disabled=true;note.textContent="Sending…";
 try{const r=await fetch("https://formsubmit.co/ajax/"+to,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({name,email,message,_subject:"New FINER enquiry from "+name})});
  const d=await r.json();if(!r.ok||String(d.success)!=="true")throw 0;
  f.reset();note.textContent="Thanks, your message has been sent."}
 catch{const a=document.createElement("a");
  a.href=`mailto:${to}?subject=${encodeURIComponent("FINER enquiry from "+name)}&body=${encodeURIComponent(message+"\n\n"+name+" ("+email+")")}`;
  a.textContent="Send it from your email app ↗";a.style.textDecoration="underline";
  note.textContent="The form couldn’t send it. ";note.append(a)}
 btn.disabled=false});