"use client";

import {useEffect,useRef,useState} from "react";
import type {CSSProperties,KeyboardEvent,PointerEvent,RefObject} from "react";
import "./reading-ruler.css";

export interface ReadingRulerProps {
  /** Optional vertical reading container controlled by this horizontal rail. */
  scrollRef?:RefObject<HTMLElement|null>;
  /** Controlled fraction (overrides the standalone or measured position). */
  progress?:number;
  /** Initial fraction for standalone use (no scrollRef). */
  defaultProgress?:number;
  ticks?:number;
  majorEvery?:number;
  accent?:string;
  theme?:"dark"|"light";
  className?:string;
  label?:string;
  onProgress?:(progress:number)=>void;
  onSeek?:(top:number,immediate:boolean)=>void;
}

const clamp=(n:number)=>Number.isNaN(n)?0:Math.min(1,Math.max(0,n));
const boundedInt=(n:number,min:number,max:number,fallback:number)=>Number.isFinite(n)?Math.min(max,Math.max(min,Math.round(n))):fallback;

/** Sideways reading guide: an x-axis scrubber, optionally linked to the reading container's scroll position. */
export function ReadingRuler({
  scrollRef,progress:controlled,defaultProgress=0,ticks=49,majorEvery=8,accent,
  theme="dark",className="",label="Reading progress",onProgress,onSeek,
}:ReadingRulerProps){
  const [local,setLocal]=useState(()=>clamp(defaultProgress));
  const [hover,setHover]=useState<number|null>(null),[flare,setFlare]=useState(0);
  const track=useRef<HTMLDivElement>(null),drag=useRef<number|null>(null);
  const [isDragging,setDragging]=useState(false);
  const callback=useRef(onProgress),seekCallback=useRef(onSeek);
  callback.current=onProgress;
  seekCallback.current=onSeek;
  const count=boundedInt(ticks,2,120,49),interval=boundedInt(majorEvery,1,120,8);
  const progress=controlled===undefined?local:clamp(controlled);

  useEffect(()=>{
    const el=scrollRef?.current;
    if(!el)return;
    let frame=0,settle=0,lastTop=el.scrollTop,lastTime=performance.now();
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion=()=>{if(motion.matches)setFlare(0)};
    function paint(){
      frame=0;
      const dist=Math.max(0,el!.scrollHeight-el!.clientHeight);
      const next=dist?clamp(el!.scrollTop/dist):0;
      setLocal(next);
      callback.current?.(next);
    }
    function scroll(){
      const now=performance.now(),dt=Math.max(16,now-lastTime);
      const speed=Math.abs(el!.scrollTop-lastTop)/dt;
      lastTop=el!.scrollTop;lastTime=now;
      if(!motion.matches&&drag.current===null){
        setFlare(clamp((speed-.8)/2.5));
        clearTimeout(settle);
        settle=window.setTimeout(()=>setFlare(0),120);
      }
      if(!frame)frame=requestAnimationFrame(paint);
    }
    const ro=new ResizeObserver(paint);
    ro.observe(el);
    if(el.firstElementChild)ro.observe(el.firstElementChild);
    el.addEventListener("scroll",scroll,{passive:true});
    motion.addEventListener("change",syncMotion);
    paint();
    return()=>{
      el.removeEventListener("scroll",scroll);
      motion.removeEventListener("change",syncMotion);
      ro.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(settle);
    };
  },[scrollRef]);

  function seek(value:number){
    const next=clamp(value);
    const el=scrollRef?.current;
    if(el){
      const top=next*Math.max(0,el.scrollHeight-el.clientHeight);
      if(seekCallback.current)seekCallback.current(top,true);
      else el.scrollTo({top,behavior:"instant"});
    }else{
      if(controlled===undefined)setLocal(next);
      if(next!==progress)callback.current?.(next);
    }
  }

  function position(e:PointerEvent<HTMLInputElement>){
    const b=track.current?.getBoundingClientRect();
    return b?clamp((e.clientX-b.left)/Math.max(1,b.width)):progress;
  }

  function keys(e:KeyboardEvent<HTMLInputElement>){
    let next=progress;
    switch(e.key){
      case "ArrowDown":case "ArrowLeft":next-=.025;break;
      case "ArrowUp":case "ArrowRight":next+=.025;break;
      case "PageDown":next-=.15;break;
      case "PageUp":next+=.15;break;
      case "Home":next=0;break;
      case "End":next=1;break;
      default:return;
    }
    e.preventDefault();
    seek(next);
  }

  function finish(e:PointerEvent<HTMLInputElement>,commit:boolean){
    if(drag.current!==e.pointerId)return;
    if(commit)seek(position(e));
    drag.current=null;
    setDragging(false);
    const hit=e.currentTarget.getBoundingClientRect();
    if(!commit||e.pointerType!=="mouse"||e.clientX<hit.left||e.clientX>hit.right||e.clientY<hit.top||e.clientY>hit.bottom)setHover(null);
  }

  const active=Math.round(progress*(count-1));
  const center=(hover??progress)*(count-1);
  return (
    <div className={"q-reading-ruler "+className} data-theme={theme} data-dragging={isDragging||undefined}
      style={{"--ruler-progress":progress*100+"%",...(accent?{"--ruler-accent":accent}:{})} as CSSProperties}>
      <div ref={track} className="q-ruler-track">
        <div className="q-ruler-ticks" aria-hidden="true">
          {Array.from({length:count},(_,i)=>{
            const distance=Math.abs(center-i);
            const gain=Math.max(0,1-distance/5)**2*(hover!==null?(isDragging ? .9 : 1.05):flare*.92);
            return <i key={i}
              data-major={i%interval===0||i===count-1||undefined}
              data-mid={interval%2===0&&i%interval===interval/2||undefined}
              data-passed={i<active||undefined}
              data-active={i===active||undefined}
              style={{"--ruler-tick":i/(count-1)*100+"%","--ruler-scale":1+gain} as CSSProperties}/>;
          })}
        </div>
        <div className="q-ruler-baseline" aria-hidden="true"/>
        <div className="q-ruler-indicator" aria-hidden="true"/>
        <input type="range" aria-label={label} aria-orientation="horizontal" aria-valuetext={Math.round(progress*100)+" percent"}
          min={0} max={1000} value={Math.round(progress*1000)}
          onChange={e=>seek(e.currentTarget.valueAsNumber/1000)}
          onKeyDown={keys}
          onPointerDown={e=>{
            if(e.button!==0||!e.isPrimary)return;
            e.preventDefault();
            e.currentTarget.focus({preventScroll:true});
            drag.current=e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            const p=position(e);
            setDragging(true);setHover(p);seek(p);
          }}
          onPointerMove={e=>{
            if(drag.current===e.pointerId){const p=position(e);setHover(p);seek(p);}
            else if(drag.current===null&&e.pointerType==="mouse")setHover(position(e));
          }}
          onPointerUp={e=>finish(e,true)}
          onPointerCancel={e=>finish(e,false)}
          onLostPointerCapture={e=>finish(e,false)}
          onPointerLeave={()=>{if(drag.current===null)setHover(null)}}
        />
      </div>
    </div>
  );
}
