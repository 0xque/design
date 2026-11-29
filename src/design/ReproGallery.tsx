"use client";
import {useEffect,useRef,useState} from "react";
import {ReadingRuler,SpringMarker,FileDisclosure} from "../library";
import type {SpringMarkerProps} from "../library/SpringMarker";
import "./repro-gallery.css";

function useReduce(){const [reduce,setReduce]=useState(false);useEffect(()=>{const q=matchMedia("(prefers-reduced-motion: reduce)");const change=()=>setReduce(q.matches);change();q.addEventListener("change",change);return()=>q.removeEventListener("change",change)},[]);return reduce}

const entries=[{path:"scenario/",detail:"Recorded actions"},{path:"fixtures/",detail:"Starting data"},{path:"report/",detail:"Saved result"}];
const changes=[{kind:"before" as const,text:"2 orders",detail:"Recorded"},{kind:"after" as const,text:"1 order",detail:"Fixed"}];
export function FileDemo(){
 const [open,setOpen]=useState(false);
 return <div className="repro-file-stage"><div className="repro-file-display"><FileDisclosure filename="checkout.trace" subtitle="Trace file · 5 recorded actions" entries={entries} changes={changes} command="trace compare checkout.trace before.json after.json" open={open} onOpenChange={setOpen}><small className="repro-fixture-note">Saved synthetic results · 5 matched actions</small></FileDisclosure></div><div className="repro-file-footer"><span>File disclosure</span><div className="repro-file-controls" role="group" aria-label="Disclosure state"><button type="button" aria-pressed={!open} onClick={()=>setOpen(false)}>Collapsed</button><button type="button" aria-pressed={open} onClick={()=>setOpen(true)}>Expanded</button></div><span>5 actions</span></div></div>
}
type Theme = "dark" | "light";
type Shape = NonNullable<SpringMarkerProps["shape"]>;
const choices: {id: Shape; label: string}[] = [
 {id:"bloom",label:"Bloom"}, {id:"diamond",label:"Diamond"},
 {id:"pill",label:"Pill"}, {id:"flag",label:"Flag"},
];

function ThemeControls({theme,onChange,label}:{theme:Theme;onChange:(theme:Theme)=>void;label:string}){
 return <div className="repro-theme-switch" role="group" aria-label={label}>
  {(["dark","light"] as const).map(value=><button type="button" key={value} aria-pressed={theme===value} onClick={()=>onChange(value)}>{value==="dark"?"Dark":"Light"}</button>)}
 </div>;
}

export function ReadingDemo(){
 const [theme,setTheme]=useState<Theme>("dark");
 return <div className="repro-study" data-theme={theme}>
  <div className="repro-ruler-stage"><ReadingRuler theme={theme} defaultProgress={.36}/></div>
  <div className="repro-study-footer repro-ruler-footer"><ThemeControls theme={theme} onChange={setTheme} label="Reading ruler theme"/></div>
 </div>;
}

export function MarkerDemo(){
 const [theme,setTheme]=useState<Theme>("dark"),[shape,setShape]=useState<Shape>("bloom"),[progress,setProgress]=useState(0);
 const track=useRef<HTMLDivElement>(null),frame=useRef(0),[width,setWidth]=useState(310),reduce=useReduce();
 useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
 useEffect(()=>{
  const el=track.current;if(!el)return;
  const update=()=>setWidth(el.clientWidth);
  update();const ro=new ResizeObserver(update);ro.observe(el);return()=>ro.disconnect();
 },[]);
 useEffect(()=>{if(reduce)cancelAnimationFrame(frame.current)},[reduce]);
 const y=54,left=width*.16,right=width*.84;
 function play(){
  cancelAnimationFrame(frame.current);
  if(reduce){setProgress(1);return}
  setProgress(0);const start=performance.now();
  const tick=(now:number)=>{const next=Math.min(1,(now-start)/760);setProgress(next);if(next<1)frame.current=requestAnimationFrame(tick)};
  frame.current=requestAnimationFrame(tick);
 }
 return <div className="repro-study" data-theme={theme}>
  <div className="repro-marker-stage">
   <div className="repro-marker-track" ref={track}>
    <span className="repro-marker-rail" aria-hidden="true"/>
    <span className="repro-marker-dock" aria-hidden="true" style={{left:left,top:y}}/>
    <span className="repro-marker-dock" aria-hidden="true" style={{left:right,top:y}}/>
    <SpringMarker from={{x:left,y}} to={{x:right,y}} progress={progress} size={53} reduced={reduce} theme={theme} shape={shape}/>
   </div>
   <div className="repro-marker-scrub">
    <button type="button" className="repro-replay" aria-label="Replay marker" title="Replay marker" onClick={play}><svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7a5 5 0 1 1 1 4M3 7V3m0 4h4"/></svg></button>
    <input aria-label="Marker animation progress" type="range" min={0} max={100} value={Math.round(progress*100)} onChange={e=>{cancelAnimationFrame(frame.current);setProgress(e.currentTarget.valueAsNumber/100)}}/>
   </div>
  </div>
  <div className="repro-study-footer">
   <div className="repro-shape-switch" role="group" aria-label="Marker destination shape">
    {choices.map(entry=><button type="button" key={entry.id} aria-pressed={shape===entry.id} onClick={()=>{setShape(entry.id);play()}}>{entry.label}</button>)}
   </div>
   <ThemeControls theme={theme} onChange={setTheme} label="Spring marker theme"/>
  </div>
 </div>;
}
