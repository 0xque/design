"use client";
import {useLayoutEffect,useRef,useState} from "react";
import type {CSSProperties,ReactNode} from "react";
import {motion,useReducedMotion} from "motion/react";
import "./data-readout.css";

export type DataReadoutRow={id:string;label:string;value:ReactNode;color?:string};
export type DataReadoutProps={title:ReactNode;rows:readonly DataReadoutRow[];anchor:{x:number;y:number};children?:ReactNode;className?:string;style?:CSSProperties};
/** A noninteractive, chart-local popover. Anchor is normalized within the positioning host.
 * Measure actual CSS pixels, flip at edges, never scale the contents or the border.
 */
export function DataReadout({title,rows,anchor,children,className="",style}:DataReadoutProps){
 const panel=useRef<HTMLDivElement>(null),[sizes,setSizes]=useState({w:0,h:0,pw:0,ph:0}),still=useReducedMotion();
 useLayoutEffect(()=>{
  const p=panel.current,host=p?.offsetParent;if(!p||!(host instanceof HTMLElement))return;
  const measure=()=>{const next={w:host.clientWidth,h:host.clientHeight,pw:p.offsetWidth,ph:p.offsetHeight};setSizes(old=>Object.keys(next).every(k=>old[k as keyof typeof next]===next[k as keyof typeof next])?old:next)};
  const ro=new ResizeObserver(measure);ro.observe(host);ro.observe(p);measure();return()=>ro.disconnect()
 },[]);
 const gap=9,edge=5,x=anchor.x*sizes.w,y=anchor.y*sizes.h,clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
 const left=clamp(x+gap+sizes.pw<=sizes.w-edge?x+gap:x-gap-sizes.pw,edge,Math.max(edge,sizes.w-sizes.pw-edge));
 const top=clamp(y-sizes.ph/2,edge,Math.max(edge,sizes.h-sizes.ph-edge));
 return <motion.div ref={panel} role="tooltip" className={"q-data-readout "+className} data-ready={sizes.w>0} initial={false} animate={{left,top}} transition={still||sizes.w===0?{duration:0}:{type:"spring",stiffness:440,damping:38,mass:.65}} style={style}>
  <div className="q-data-readout-title">{title}</div><div className="q-data-readout-rows">{rows.map(row=><div key={row.id} className="q-data-readout-row"><span className="q-data-readout-key">{row.color&&<i style={{background:row.color}}/>}<span>{row.label}</span></span><b>{row.value}</b></div>)}{children}</div>
 </motion.div>
}
