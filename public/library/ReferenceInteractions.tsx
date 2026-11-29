"use client";

import {useEffect,useId,useLayoutEffect,useRef,useState} from "react";
import type {CSSProperties,ReactNode,FormEvent} from "react";
import {AnimatePresence,motion,useReducedMotion} from "motion/react";
import "./reference-interactions.css";

type Styled={className?:string;style?:CSSProperties};

export type SpatialAction={id:string;label:string;icon:ReactNode;notification?:boolean;disabled?:boolean;shortcut?:string};
export type SpatialTooltipProps=Styled&{items:readonly SpatialAction[];onAction?:(id:string)=>void;label?:string;selected?:string};
/** One moving tooltip, not a row of independently animated popovers. */
export function SpatialTooltip({items,onAction,label="Actions",selected,className="",style}:SpatialTooltipProps){
 const root=useRef<HTMLDivElement>(null),buttons=useRef<Map<string,HTMLButtonElement>>(new Map()),uid=useId(),still=useReducedMotion();
 const [hover,setHover]=useState<string|null>(null),[focus,setFocus]=useState<string|null>(null),[dismissed,setDismissed]=useState(false),[x,setX]=useState(0);
 const active=items.find(i=>i.id===(hover??focus)&&!i.disabled),visible=!!active&&!dismissed;
 useLayoutEffect(()=>{
  if(!active)return;const host=root.current,button=buttons.current.get(active.id);if(!host||!button)return;
  const measure=()=>{const a=host.getBoundingClientRect(),b=button.getBoundingClientRect();setX(b.left+b.width/2-a.left)};
  measure();const ro=new ResizeObserver(measure);ro.observe(host);ro.observe(button);return()=>ro.disconnect()
 },[active?.id,items.length]);
 return <div ref={root} className={"ref-spatial "+className} style={style} onPointerLeave={()=>setHover(null)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocus(null)}} data-active={visible?active?.id:""}>
  <div role="toolbar" aria-label={label} className="ref-spatial-track">
   {items.map((item,index)=><button type="button" ref={el=>{if(el)buttons.current.set(item.id,el);else buttons.current.delete(item.id)}} key={item.id} disabled={item.disabled} aria-label={item.label} aria-pressed={selected===undefined?undefined:selected===item.id} aria-describedby={visible&&active?.id===item.id?uid:undefined}
     data-hot={visible&&active?.id===item.id} onPointerEnter={e=>{if(e.pointerType!=="touch"){setHover(item.id);setDismissed(false)}}}
     onFocus={()=>{setFocus(item.id);setDismissed(false)}} onClick={()=>{onAction?.(item.id)}} onKeyDown={e=>{
      if(e.key==="Escape"){setDismissed(true);return}
      if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;e.preventDefault();
      const enabled=items.filter(i=>!i.disabled),at=enabled.findIndex(i=>i.id===item.id),next=e.key==="Home"?enabled[0]:e.key==="End"?enabled.at(-1):enabled[(at+(e.key==="ArrowRight"?1:-1)+enabled.length)%enabled.length];if(next)buttons.current.get(next.id)?.focus()
     }}>{item.icon}{item.notification&&<i className="ref-notification" aria-hidden="true"/>}</button>)}
  </div>
  <AnimatePresence initial={false}>{visible&&<motion.div id={uid} role="tooltip" className="ref-spatial-anchor" initial={{opacity:0,y:3,x}} animate={{opacity:1,y:0,x}} exit={{opacity:0,y:3}} transition={still?{duration:0}:{type:"spring",stiffness:500,damping:37,mass:.7}}>
   <motion.div layout="size" transition={still?{duration:0}:{type:"spring",stiffness:500,damping:37,mass:.7}} className="ref-spatial-tip"><span>{active!.label}</span>{active!.shortcut&&<kbd>{active!.shortcut}</kbd>}</motion.div>
  </motion.div>}</AnimatePresence>
 </div>
}

type Particle={x:number;y:number;dx:number;dy:number;size:number;alpha:number;delay:number};
export type VanishInputProps=Styled&{value:string;onValueChange:(value:string)=>void;onSubmit?:(value:string)=>void;placeholder?:string;label?:string;disabled?:boolean;maxLength?:number};
/** Render the actual entered glyphs into particles; animation never blocks new typing. */
export function VanishInput({value,onValueChange,onSubmit,placeholder="What do you need?",label="Search",disabled=false,maxLength=160,className="",style}:VanishInputProps){
 const field=useRef<HTMLInputElement>(null),canvas=useRef<HTMLCanvasElement>(null),frame=useRef(0),still=useReducedMotion(),[vanishing,setVanishing]=useState(false);
 function clear(){cancelAnimationFrame(frame.current);frame.current=0;const c=canvas.current;c?.getContext("2d")?.clearRect(0,0,c.width,c.height);setVanishing(false)}
 useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
 useEffect(()=>{if(still&&vanishing)clear()},[still]);
 function submit(e:FormEvent){e.preventDefault();if(disabled||!value.trim())return;clear();
  const text=value,input=field.current,c=canvas.current;onSubmit?.(text);onValueChange("");
  if(still||window.matchMedia("(prefers-reduced-motion: reduce)").matches||!input||!c)return;
  const box=input.getBoundingClientRect(),css=getComputedStyle(input),w=Math.max(1,Math.round(box.width)),h=Math.max(1,Math.round(box.height)),ctx=c.getContext("2d",{willReadFrequently:true});if(!ctx)return;
  const size=parseFloat(css.fontSize)||16,pad=parseFloat(css.paddingLeft)||35,scroll=input.scrollLeft;
  c.width=w*2;c.height=h*2;ctx.scale(2,2);ctx.font=css.fontWeight+" "+size+"px "+css.fontFamily;ctx.textBaseline="middle";ctx.fillStyle=css.color;ctx.fillText(text,pad-scroll,h/2+.5);
  const pixels=ctx.getImageData(0,0,c.width,c.height),p:Particle[]=[];let right=pad;
  for(let y=0;y<c.height;y+=2)for(let x=Math.max(0,Math.floor(pad*2));x<c.width-8;x+=2){const alpha=pixels.data[(y*c.width+x)*4+3];if(alpha>65){right=Math.max(right,x/2);p.push({x:x/2,y:y/2,dx:4+Math.random()*25,dy:(Math.random()-.5)*23,size:.35+Math.random()*.7,alpha:alpha/255,delay:0})}}
  ctx.clearRect(0,0,w,h);if(!p.length)return;
  for(const a of p)a.delay=(right-a.x)*2.2;
  setVanishing(true);const start=performance.now(),duration=380+Math.max(0,right-pad)*2.2;
  function tick(now:number){const elapsed=now-start;ctx!.clearRect(0,0,w,h);ctx!.fillStyle=css.color;for(const a of p){const t=Math.max(0,Math.min(1,(elapsed-a.delay)/380));if(t>=1)continue;ctx!.globalAlpha=a.alpha*(1-t);ctx!.fillRect(a.x+a.dx*t,a.y+a.dy*t,a.size*(1-t*.45),a.size*(1-t*.45))}ctx!.globalAlpha=1;if(elapsed<duration)frame.current=requestAnimationFrame(tick);else{frame.current=0;setVanishing(false);ctx!.clearRect(0,0,w,h)}}
  frame.current=requestAnimationFrame(tick)
 }
 return <form className={"ref-vanish "+className} style={style} onSubmit={submit} data-vanishing={vanishing}>
  <div className="ref-vanish-shell"><svg className="ref-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.2"/><path d="m15 15 4.5 4.5"/></svg>
   <input ref={field} type="text" aria-label={label} disabled={disabled} maxLength={maxLength} value={value} placeholder={vanishing?"":placeholder} autoComplete="off" onChange={e=>{if(vanishing)clear();onValueChange(e.target.value)}} onKeyDown={e=>{if(e.key==="Escape"){clear()}if(e.nativeEvent.isComposing&&e.key==="Enter")e.preventDefault()}}/>
   <canvas ref={canvas} aria-hidden="true" className="ref-vanish-particles"/>
  </div>
 </form>
}
