"use client";
import {useEffect,useId,useLayoutEffect,useMemo,useRef,useState} from "react";
import type {CSSProperties,PointerEvent} from "react";
import "./morph-timeline.css";

export type TimelineLane={id:string;label:string;color:string;shape?:"square"|"diamond"|"round"};
export type TimelineInterval={id:string;lane:string;start:number;end:number;label:string};
export type MarkBlock={
  target:string|"guide"|"rail"; x:number;y:number;width:number;height:number;
  color?:string; endRadius?:"round"|number; phase?:readonly [number,number];
};
export type MorphTimelineProps={
  title:string; description?:string; lanes:readonly TimelineLane[];
  intervals:readonly TimelineInterval[]; duration:number; initialValue?:number;
  blocks:readonly MarkBlock[]; markSize?:readonly [number,number];
  formatValue?:(value:number)=>string; ticks?:readonly number[];
  trigger?:"scroll"|"click"; transitionMs?:number; scrollDistance?:number;
  openLabel?:string; closeLabel?:string; onValueChange?:(value:number)=>void;
  className?:string; style?:CSSProperties;
};
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t)};
const cssVar=(name:string,value:string|number)=>({[name]:value} as CSSProperties);

/**
 * The shared-element geometry and phased interpolation come from Parallax PR #9.
 * Coordinates are expressed in caller-defined mark units, and a block can target
 * any interval by id, the time guide, or the ruler. No tracker-specific data.
 */
export function MorphTimeline({
 title,description,lanes,intervals,duration,initialValue=0,blocks,
 markSize=[52,32],formatValue=String,ticks,trigger="scroll",transitionMs=420,
 scrollDistance=220,openLabel="Explore timeline",closeLabel="Back to mark",
 onValueChange,className="",style
}:MorphTimelineProps){
 const id=useId(), host=useRef<HTMLDivElement>(null), panel=useRef<HTMLElement>(null);
 const opener=useRef<HTMLButtonElement>(null), slider=useRef<HTMLInputElement>(null);
 const move=useRef<(to:0|1)=>void>(null), redraw=useRef<()=>void>(null), drag=useRef<number|null>(null);
 const max=Number.isFinite(duration)&&duration>0?duration:1;
 const first=Math.max(0,Math.min(max,initialValue));
 const [value,setValue]=useState(first), [preview,setPreview]=useState<number|null>(null);
 const [opened,setOpened]=useState(false);
 const onChangeRef=useRef(onValueChange);onChangeRef.current=onValueChange;
 const selected=Math.max(0,Math.min(max,value));
 const valid=useMemo(()=>intervals.filter(s=>lanes.some(l=>l.id===s.lane)&&Number.isFinite(s.start)&&Number.isFinite(s.end)&&s.start>=0&&s.end<=max&&s.end>s.start),[intervals,lanes,max]);
 const active=valid.filter(s=>s.start<=selected&&selected<s.end);
 const laneMap=new Map(lanes.map(l=>[l.id,l]));
 const targets=new Set([...valid.map(s=>s.id),"guide","rail"]);
 const validBlocks=blocks.filter(b=>targets.has(b.target)&&b.width>0&&b.height>0&&[b.x,b.y,b.width,b.height].every(Number.isFinite));
 // A unique target is rendered by at most one moving block. Unmatched intervals stay visible.
 const seen=new Set<string>();
 const parts=validBlocks.filter(b=>{if(seen.has(b.target))return false;seen.add(b.target);return true});
 const signature=JSON.stringify({parts,lanes,valid,markSize,max});
 const tickValues=(ticks??[0,max/4,max/2,max*3/4,max]).filter(t=>Number.isFinite(t)&&t>=0&&t<=max);
 const pct=(n:number)=>100*n/max+"%";
 const commit=(n:number)=>{const v=Math.max(0,Math.min(max,n));setValue(v);onChangeRef.current?.(v)};
 const pointer=(e:PointerEvent<HTMLInputElement>)=>{const rect=e.currentTarget.getBoundingClientRect();return Math.round(clamp((e.clientX-rect.left)/Math.max(1,rect.width))*max)};
 useEffect(()=>{setValue(first)},[first]);
 useEffect(()=>{
  const h=host.current,p=panel.current,b=opener.current,s=slider.current;
  if(!h||!p||!b||!s)return;
  p.inert=true;b.inert=false;setOpened(false);
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  let progress=0,ready=false,frame=0,manual:0|1=0;
  let override:{to:0|1;scroll:number}|undefined;
  let animation:{from:number;to:0|1;start:number}|undefined;
  const pieces=parts.flatMap((part,i)=>{
   const block=h.querySelector<HTMLElement>('[data-piece="'+i+'"]');
   const target=Array.from(p.querySelectorAll<HTMLElement>("[data-destination]")).find(e=>e.dataset.destination===part.target);
   return block&&target?[{part,block,target}]:[];
  });
  const place=({part,block,target}:typeof pieces[number])=>{
   const [a,z]=part.phase??[0,1];const f=smooth((progress-a)/Math.max(.001,z-a));
   const origin=block.parentElement!.getBoundingClientRect(), t=target.getBoundingClientRect();
   const mark=getComputedStyle(block);const width=parseFloat(mark.width),height=parseFloat(mark.height);
   if(!width||!height)return;
   const x=t.left-origin.left-parseFloat(mark.left),y=t.top-origin.top-parseFloat(mark.top);
   const sx=1+(t.width/width-1)*f,sy=1+(t.height/height-1)*f;
   block.style.transform=f?"translate("+x*f+"px,"+y*f+"px) scale("+sx+","+sy+")":"";
   const r=part.endRadius==="round"?t.height/2:part.endRadius??0;
   block.style.borderRadius=f?r*f/Math.max(.001,sx)+"px / "+r*f/Math.max(.001,sy)+"px":"";
  };
  const render=(v:number)=>{
   const next=clamp(v),opacity=smooth((next-.42)/.45),detail=smooth((next-.56)/.34),reveal=smooth((next-.38)/.48);
   if(progress>0&&next===0)setValue(first);
   progress=next;h.style.setProperty("--q-mark-opacity",String(1-smooth(next/.3)));
   h.style.setProperty("--q-panel-opacity",String(opacity));h.style.setProperty("--q-panel-detail",String(detail));
   h.style.setProperty("--q-panel-clip",reveal===1?"none":"inset("+((1-reveal)*50)+"% 0)");
   h.toggleAttribute("data-revealing",opacity>0);pieces.forEach(place);
   if(ready===(next===1))return;
   ready=next===1;setOpened(ready);
   if(ready){p.inert=false;if(document.activeElement===b)s.focus({preventScroll:true});b.inert=true}
   else{drag.current=null;setPreview(null);b.inert=false;if(p.contains(document.activeElement))b.focus({preventScroll:true});p.inert=true}
  };
  const queue=()=>{if(!frame)frame=requestAnimationFrame(update)};
  function update(now:number){
   frame=0;const viewport=document.documentElement.clientHeight,rect=h.getBoundingClientRect();
   const start=Math.max(viewport*.55,viewport-rect.height-20);
   const distance=Math.max(1,Math.min(scrollDistance,start*.65));
   const scrolled=clamp((start-rect.top)/distance);
   if(animation){
    const t=media.matches?1:clamp((now-animation.start)/Math.max(1,transitionMs));
    render(animation.from+(animation.to-animation.from)*smooth(t));if(t<1){queue();return}animation=undefined;
   }
   if(rect.bottom<=0||rect.top>=viewport)override=undefined;
   const next=trigger==="click"?manual:override?clamp(override.to+(scrollY-override.scroll)/distance):scrolled;
   if(next===scrolled&&(next===0||next===1))override=undefined;
   render(media.matches?Number(next>=.6):next>=.995?1:next);
  }
  move.current=to=>{manual=to;override={to,scroll:scrollY};animation={from:progress,to,start:performance.now()};queue()};
  redraw.current=()=>pieces.filter(x=>x.part.target==="guide").forEach(place);
  const resize=new ResizeObserver(queue);resize.observe(h);resize.observe(p);
  const observer=new IntersectionObserver(([e])=>{if(trigger==="scroll"&&e.isIntersecting)addEventListener("scroll",queue,{passive:true});else removeEventListener("scroll",queue);queue()});observer.observe(h);
  media.addEventListener("change",queue);queue();
  return()=>{observer.disconnect();resize.disconnect();removeEventListener("scroll",queue);media.removeEventListener("change",queue);cancelAnimationFrame(frame);move.current=null;redraw.current=null};
 },[signature,trigger,transitionMs,scrollDistance,first]);
 useLayoutEffect(()=>{redraw.current?.()},[selected]);
 const reading=active.map(s=>laneMap.get(s.lane)?.label+": "+s.label).join(". ")||"No activity at this position";
 return <div ref={host} className={"q-morph "+className} style={{...style,...cssVar("--q-lanes",lanes.length),...cssVar("--q-mark-aspect",markSize.join(" / "))}} onKeyDown={e=>{if(e.key==="Escape"&&panel.current?.contains(e.target as Node)){e.preventDefault();move.current?.(0)}}}>
  <button className="q-morph-open" type="button" ref={opener} aria-expanded={opened} aria-controls={id+"-panel"} onClick={()=>move.current?.(1)}><span>{openLabel} <i aria-hidden="true">↓</i></span></button>
  <section className="q-morph-panel" ref={panel} id={id+"-panel"} aria-labelledby={id+"-title"} inert={!opened}>
   <header><h3 id={id+"-title"}>{title}</h3><div>{description&&<p>{description}</p>}<button type="button" onClick={()=>move.current?.(0)}>↖ {closeLabel}</button></div></header>
   <div className="q-morph-plot">
    <div aria-hidden="true">{lanes.map(l=><div className="q-morph-row" key={l.id} data-shape={l.shape??"square"} style={cssVar("--q-lane-color",l.color)}><span className="q-morph-label"><i/>{l.label}</span><div className="q-morph-track">{valid.filter(s=>s.lane===l.id).map(s=><span key={s.id} className="q-morph-segment" data-destination={s.id} data-covered={seen.has(s.id)||undefined} data-active={active.includes(s)||undefined} style={{left:pct(s.start),width:pct(s.end-s.start)}}/>)}</div></div>)}
    <div className="q-morph-grid">{tickValues.map((t,i)=><i key={i} style={{left:pct(t)}}/>)}</div></div>
    <div className="q-morph-axis"><label htmlFor={id+"-slider"}>Scrub timeline</label><div className="q-morph-ruler" aria-hidden="true"><span className="q-morph-baseline" data-destination="rail" data-covered={seen.has("rail")||undefined}/>{tickValues.map((t,i)=><span key={i} style={{left:pct(t)}}>{formatValue(t)}</span>)}</div></div>
    <div className="q-morph-scrub">
     <input type="range" min={0} max={max} step={1} id={id+"-slider"} ref={slider} value={selected} aria-valuetext={formatValue(selected)+". "+reading} aria-describedby={id+"-help"} onChange={e=>commit(e.currentTarget.valueAsNumber)} onPointerDown={e=>{if(!e.isPrimary||e.button!==0)return;e.preventDefault();drag.current=e.pointerId;e.currentTarget.focus({preventScroll:true});e.currentTarget.setPointerCapture(e.pointerId);setPreview(null);commit(pointer(e))}} onPointerMove={e=>{if(drag.current===e.pointerId)commit(pointer(e));else if(e.pointerType==="mouse"&&drag.current===null)setPreview(pointer(e))}} onPointerUp={e=>{if(drag.current===e.pointerId)commit(pointer(e))}} onLostPointerCapture={()=>{drag.current=null}} onPointerLeave={()=>setPreview(null)}/>
     <span className="q-morph-guide" data-destination="guide" data-covered={seen.has("guide")||undefined} style={{left:pct(selected)}} aria-hidden="true"/>
     <span className="q-morph-handle" style={{left:pct(selected)}} aria-hidden="true"/>
     {preview!==null&&preview!==selected&&<span className="q-morph-preview" style={{left:pct(preview)}} aria-hidden="true"><span>{formatValue(preview)}</span></span>}
    </div>
   </div>
   <p className="q-sr" id={id+"-help"}>Use the arrow keys, Home and End to inspect the timeline. Escape returns to the mark.</p>
   <div className="q-morph-reading"><output>{formatValue(selected)}</output><ul aria-label="Activity at selected position">{active.length?active.map(s=><li key={s.id}><strong>{laneMap.get(s.lane)?.label}</strong> · {s.label}</li>):<li>No activity at this position</li>}</ul></div>
  </section>
  <div className="q-morph-blocks" aria-hidden="true">{parts.map((b,i)=>{const span=valid.find(s=>s.id===b.target);const color=b.color??(span?laneMap.get(span.lane)?.color:undefined)??(b.target==="rail"?"var(--color-text-tertiary)":"var(--color-text-primary)");return <span key={b.target} data-piece={i} style={{left:b.x/markSize[0]*100+"%",top:b.y/markSize[1]*100+"%",width:b.width/markSize[0]*100+"%",height:b.height/markSize[1]*100+"%",background:color}}/>})}</div>
 </div>
}
