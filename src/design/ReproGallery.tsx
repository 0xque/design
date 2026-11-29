"use client";
import {useEffect,useRef,useState} from "react";
import {ReadingRuler,SpringMarker,FileDisclosure} from "../library";
import "./repro-gallery.css";

function useReduce(){const [reduce,setReduce]=useState(false);useEffect(()=>{const q=matchMedia("(prefers-reduced-motion: reduce)");const change=()=>setReduce(q.matches);change();q.addEventListener("change",change);return()=>q.removeEventListener("change",change)},[]);return reduce}

const entries=[{path:"scenario/",detail:"Recorded actions"},{path:"fixtures/",detail:"Starting data"},{path:"report/",detail:"Saved result"}];
const changes=[{kind:"before" as const,text:"2 orders",detail:"Recorded"},{kind:"after" as const,text:"1 order",detail:"Fixed"}];
export function FileDemo(){
 const [open,setOpen]=useState(false);
 return <div className="repro-file-stage"><div className="repro-file-display"><FileDisclosure filename="checkout.trace" subtitle="Trace file · 5 recorded actions" entries={entries} changes={changes} command="trace compare checkout.trace before.json after.json" open={open} onOpenChange={setOpen}><small className="repro-fixture-note">Saved synthetic results · 5 matched actions</small></FileDisclosure></div><div className="repro-file-footer"><span>File disclosure</span><div className="repro-file-controls" role="group" aria-label="Disclosure state"><button type="button" aria-pressed={!open} onClick={()=>setOpen(false)}>Collapsed</button><button type="button" aria-pressed={open} onClick={()=>setOpen(true)}>Expanded</button></div><span>5 actions</span></div></div>
}
export function ReadingDemo(){
 const scroll=useRef<HTMLDivElement>(null),[progress,setProgress]=useState(0),reduce=useReduce(),[layout,setLayout]=useState({x:0,ys:[36,180,330,480],viewport:245,distance:450});
 useEffect(()=>{const el=scroll.current;if(!el)return;const measure=()=>{const box=el.getBoundingClientRect(),ys=Array.from(el.querySelectorAll<HTMLElement>("[data-reading-anchor]")).map(n=>{const r=n.getBoundingClientRect();return r.top-box.top+el.scrollTop+r.height/2});setLayout({x:17,ys,viewport:el.clientHeight,distance:Math.max(1,el.scrollHeight-el.clientHeight)})};const ro=new ResizeObserver(measure);ro.observe(el);if(el.firstElementChild)ro.observe(el.firstElementChild);measure();return()=>ro.disconnect()},[]);
 const t=progress*layout.distance,ys=layout.ys;const anchor=ys.map(y=>y-Math.min(90,layout.viewport*.36));
 let idx=0;while(idx+1<anchor.length&&t>=anchor[idx+1])idx++;
 const to=Math.min(ys.length-1,idx+1),start=Math.max(anchor[idx]??0,(anchor[to]??0)-72),part=idx===to?1:Math.max(0,Math.min(1,(t-start)/Math.max(1,(anchor[to]??0)-start)));
 const y=(n:number)=>ys[n]===undefined?26:ys[n]-t;
 const handoff=reduce?(progress>=.999?1:0):Math.max(0,(progress-.82)/.18);const smooth=handoff*handoff*(3-2*handoff);
 return <div className="repro-reading-stage"><div className="repro-reader"><div className="repro-rail"><ReadingRuler scrollRef={scroll} onProgress={setProgress}/></div><div className="repro-reading-content"><div className="repro-reader-scroll" ref={scroll} tabIndex={0} aria-label="Scrollable reading specimen"><div className="repro-reading-document">{[0,1,2,3].map((n)=><section key={n}><h3 data-reading-anchor>{String(n+1).padStart(2,"0")}</h3><div className="repro-reader-lines" aria-hidden="true">{[1,.92,.76,.96,.54].map((w,i)=><i key={i} style={{width:w*100+"%"}}/>)}</div>{n===1&&<FileDisclosure filename="checkout.trace" changes={changes} theme="light"/>}</section>)}<div className="repro-reader-end"><span className="repro-reader-end-label">END</span></div></div></div><div className="repro-reading-overlay" aria-hidden="true"><SpringMarker from={{x:layout.x,y:y(idx)}} to={{x:layout.x,y:y(to)}} progress={part} reduced={reduce} size={9}/><div className="repro-docking-line" style={{top:(1-smooth)*(16+progress*(layout.viewport-35))+smooth*(layout.viewport-37),width:(28+smooth*72)+"%"}}><i>↗</i></div></div></div></div></div>
}
export function MarkerDemo(){
 const [progress,setProgress]=useState(0),[playing,setPlaying]=useState(false),frame=useRef(0),reduce=useReduce();
 useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
 function play(){cancelAnimationFrame(frame.current);if(reduce){setProgress(1);return}setPlaying(true);const start=performance.now();const tick=(now:number)=>{const next=Math.min(1,(now-start)/620);setProgress(next);if(next<1)frame.current=requestAnimationFrame(tick);else setPlaying(false)};frame.current=requestAnimationFrame(tick)}
 return <div className="repro-marker-stage"><div className="repro-marker-track"><div className="repro-marker-target" style={{top:35}}><i/><span>01</span></div><div className="repro-marker-target" style={{top:138}}><i/><span>02</span></div><SpringMarker from={{x:24,y:35}} to={{x:24,y:138}} progress={progress} size={12} reduced={reduce}/></div><div className="repro-marker-controls"><button type="button" aria-label="Replay marker" title="Replay marker" onClick={play} disabled={playing}>↻</button><input aria-label="Marker animation progress" type="range" min={0} max={100} value={Math.round(progress*100)} onChange={e=>{cancelAnimationFrame(frame.current);setPlaying(false);setProgress(e.currentTarget.valueAsNumber/100)}}/></div></div>
}
