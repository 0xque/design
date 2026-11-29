"use client";
import {useEffect,useId,useRef,useState} from "react";
import type {CSSProperties} from "react";
import "./marquee.css";
export type MarqueeProps={rows:readonly (readonly string[])[];duration?:number;gap?:number;reverseFirst?:boolean;label?:string;className?:string;style?:CSSProperties};
function Track({items,reverse,duration,gap}:{items:readonly string[];reverse:boolean;duration:number;gap:number}){
 const viewport=useRef<HTMLDivElement>(null),original=useRef<HTMLUListElement>(null);
 const [copies,setCopies]=useState(3),[distance,setDistance]=useState(0);
 useEffect(()=>{const v=viewport.current,o=original.current;if(!v||!o)return;const measure=()=>{const w=o.getBoundingClientRect().width;if(w>0){setDistance(w);setCopies(Math.max(2,Math.ceil(v.clientWidth/w)+2))}};const r=new ResizeObserver(measure);r.observe(v);r.observe(o);measure();return()=>r.disconnect()},[items,gap]);
 if(!items.length)return null;
 return <div className="q-marquee-window" ref={viewport} style={{"--q-marquee-gap":gap+"px","--q-marquee-distance":distance+"px","--q-marquee-duration":duration+"s"} as CSSProperties}><div className="q-marquee-track" data-reverse={reverse||undefined}>{Array.from({length:copies},(_,i)=><ul ref={i===0?original:undefined} key={i} aria-hidden={i>0||undefined}>{items.map((item,j)=><li key={j}>{item}</li>)}</ul>)}</div></div>
}
export function Marquee({rows,duration=48,gap=14,reverseFirst=false,label="Scrolling items",className="",style}:MarqueeProps){
 const [paused,setPaused]=useState(false),id=useId();
 return <section className={"q-marquee "+className} aria-label={label} style={style} data-paused={paused||undefined}><label className="q-marquee-pause" htmlFor={id}><input id={id} type="checkbox" checked={paused} onChange={e=>setPaused(e.currentTarget.checked)}/> Pause carousel</label>{rows.map((items,i)=><Track key={i} items={items} reverse={i%2===0?reverseFirst:!reverseFirst} duration={Math.max(1,duration)} gap={Math.max(0,gap)}/>)}</section>
}
