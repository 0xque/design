"use client";
import {useLayoutEffect,useRef,useState} from "react";
import type {ReactNode} from "react";
import {ContextualToolbar,ElasticRangeSlider,VariableTypography,ZoomableTimeline,DirectionalNavigation,type TextSelection,type TimelineView,type TimelineLane,type NavigationPage} from "../library/AdvancedInteractions";
import GallerySettings from "./GallerySettings";
import "./interaction-gallery.css";
import "./advanced-gallery.css";
import "@fontsource-variable/plus-jakarta-sans/wght.css";

function Stage({children,footer,className=""}:{children:ReactNode;footer:ReactNode;className?:string}){return <div className={"study-stage advanced-stage "+className}><div className="study-display">{children}</div><div className="study-footer">{footer}</div></div>}
function Button({children,onClick,disabled=false,label}:{children:ReactNode;onClick:()=>void;disabled?:boolean;label?:string}){return <button type="button" className="study-button" aria-label={label} disabled={disabled} onClick={onClick}>{children}</button>}
function Glyph({name}:{name:"folder"|"file"|"link"|"copy"|"chevron"|"layers"|"check"}){
 const paths={folder:"M3 7V5h7l2 3h9v12H3z",file:"M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6",link:"M10 14l4-4M8 16l-1 1a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m0 12a4 4 0 0 0 6 0l5-5a4 4 0 0 0-6-6l-1 1",copy:"M8 7h12v14H8zM4 17V3h12",chevron:"m9 6 6 6-6 6",layers:"m12 4 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5",check:"m5 12 4 4 10-10"};
 return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>
}
const note="Good interfaces make the next action clear. Motion should explain what changed, not compete with what matters.";
type Mark="bold"|"italic"|"underline";
type NoteMark={start:number;end:number;kind:Mark};
export function ContextualToolbarDemo(){
 const paragraph=useRef<HTMLParagraphElement>(null),[marks,setMarks]=useState<NoteMark[]>([]),[selected,setSelected]=useState<[number,number]|null>(null),[message,setMessage]=useState("No selection");
 const restore=useRef<[number,number]|null>(null);
 function select(a:number,b:number){
  const p=paragraph.current;if(!p)return;const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let offset=0,n:Node|null,begin:{n:Node;at:number}|undefined,finish:{n:Node;at:number}|undefined;
  while((n=walker.nextNode())){const length=n.textContent?.length??0;if(!begin&&offset+length>=a)begin={n,at:a-offset};if(offset+length>=b){finish={n,at:b-offset};break}offset+=length}
  if(!begin||!finish)return;const range=document.createRange();range.setStart(begin.n,begin.at);range.setEnd(finish.n,finish.at);const s=window.getSelection();s?.removeAllRanges();s?.addRange(range);setSelected([a,b]);setMessage((b-a)+" characters");
 }
 useLayoutEffect(()=>{if(restore.current){const [a,b]=restore.current;restore.current=null;select(a,b)}},[marks]);
 useLayoutEffect(()=>{
  function sync(){const s=window.getSelection(),p=paragraph.current;if(!p||!s||s.isCollapsed||!s.rangeCount||!p.contains(s.anchorNode)||!p.contains(s.focusNode)){setSelected(null);return}const r=s.getRangeAt(0),prefix=document.createRange();prefix.selectNodeContents(p);prefix.setEnd(r.startContainer,r.startOffset);const a=prefix.toString().length,b=a+r.toString().length;setSelected([a,b]);setMessage((b-a)+" characters")}
  document.addEventListener("selectionchange",sync);return()=>document.removeEventListener("selectionchange",sync);
 },[]);
 function format(kind:Mark,a:number,b:number){if(a===b)return;restore.current=[a,b];setMarks(old=>{const exists=old.some(m=>m.kind===kind&&m.start<=a&&m.end>=b);if(exists)return old.flatMap(m=>m.kind!==kind||m.end<=a||m.start>=b?[m]:[...(m.start<a?[{...m,end:a}]:[]),...(m.end>b?[{...m,start:b}]:[])]);return [...old,{start:a,end:b,kind}]})}
 async function action(id:string,selection:TextSelection){
  if(id==="copy"){try{await navigator.clipboard.writeText(selection.text);setMessage("Copied")}catch{setMessage("Copy unavailable")}return}
  const p=paragraph.current;if(!p||!p.contains(selection.range.startContainer)||!p.contains(selection.range.endContainer))return;
  const range=document.createRange();range.selectNodeContents(p);range.setEnd(selection.range.startContainer,selection.range.startOffset);
  const a=range.toString().length;format(id as Mark,a,a+selection.text.length);
 }
 const segments=[...new Set([0,note.length,...marks.flatMap(m=>[m.start,m.end])])].sort((a,b)=>a-b);
 const actions=[{id:"bold",label:"Bold",icon:<b>B</b>},{id:"italic",label:"Italic",icon:<i>I</i>},{id:"underline",label:"Underline",icon:<span style={{textDecoration:"underline"}}>U</span>},{id:"copy",label:"Copy selection",icon:<Glyph name="copy"/>}].map(a=>({...a,pressed:a.id==="copy"?undefined:!!selected&&marks.some(m=>m.kind===a.id&&m.start<=selected[0]&&m.end>=selected[1])}));
 return <Stage className="advanced-context-stage" footer={<><span>Text selection</span><div className="study-choices"><Button onClick={()=>select(16,42)}>Select</Button><Button onClick={()=>select(0,79)}>Extend</Button><Button disabled={!selected} onClick={()=>{if(selected)format("bold",...selected)}}>Format</Button></div><span>{selected?message:"No selection"}</span></>}>
 <ContextualToolbar actions={actions} onAction={action}><div className="advanced-note"><header><span>Notes</span><small>Draft</small></header><h3>A small detail.</h3><p ref={paragraph}>{segments.slice(0,-1).map((a,i)=>{const b=segments[i+1],active=marks.filter(m=>m.start<=a&&m.end>=b);return <span key={a} style={{fontWeight:active.some(m=>m.kind==="bold")?700:undefined,fontStyle:active.some(m=>m.kind==="italic")?"italic":undefined,textDecoration:active.some(m=>m.kind==="underline")?"underline":undefined}}>{note.slice(a,b)}</span>})}</p><small>Updated just now</small></div></ContextualToolbar></Stage>
}
export function ElasticRangeDemo(){
 const [range,setRange]=useState<[number,number]>([24,66]),[gap,setGap]=useState(0),[step,setStep]=useState(1);
 return <><GallerySettings><div className="study-options"><label>Minimum gap <input type="range" min="0" max="20" value={gap} onChange={e=>{const n=+e.target.value;setGap(n);setRange(([a,b])=>[Math.min(a,100-n),Math.max(b,Math.min(100,a+n))])}}/><output>{gap}</output></label><label>Step <select value={step} onChange={e=>setStep(+e.target.value)}><option value="1">1</option><option value="5">5</option><option value="10">10</option></select></label></div></GallerySettings><Stage footer={<><span>Elastic range</span><Button onClick={()=>{setRange([24,66]);setGap(0);setStep(1)}}>Reset range</Button><span>{range[0]} – {range[1]}</span></>}><ElasticRangeSlider value={range} onChange={setRange} minGap={gap} step={step}/></Stage></>
}
export function VariableTypographyDemo(){
 const [text,setText]=useState("Variable"),[radius,setRadius]=useState(90),[weights,setWeights]=useState(true);
 return <><GallerySettings><div className="study-options"><label>Text <input className="advanced-type-input" value={text} maxLength={12} onChange={e=>setText(e.target.value)}/></label><label>Radius <input type="range" min="35" max="160" value={radius} onChange={e=>setRadius(+e.target.value)}/></label></div></GallerySettings><Stage className="advanced-type-stage" footer={<><span>Pointer proximity</span><button className="study-button" type="button" aria-pressed={weights} onClick={()=>setWeights(v=>!v)}>Weight axis</button><span>200–800 wght</span></>}><div className="advanced-type-layout"><div className="advanced-type-caption">Variable weight</div><VariableTypography text={text||"Variable"} radius={radius} fontFamily='"Plus Jakarta Sans Variable", sans-serif' fontSize={"clamp(18px, "+Math.min(11,72/Math.max(1,text.length))+"cqi, 60px)"} minWeight={200} maxWeight={800} letterGap={4} showWeights={weights}/></div></Stage></>
}
const lanes:TimelineLane[]=[{id:"design",label:"Design",clips:[{id:"draft",label:"Draft",start:4,end:21},{id:"review",label:"Review",start:28,end:47},{id:"publish",label:"Publish",start:60,end:83}]},{id:"media",label:"Media",clips:[{id:"capture",label:"Capture",start:10,end:35},{id:"edit",label:"Edit",start:43,end:68},{id:"export",label:"Export",start:75,end:103}]},{id:"data",label:"Data",clips:[{id:"collect",label:"Collect",start:17,end:44},{id:"process",label:"Process",start:54,end:74},{id:"archive",label:"Archive",start:88,end:116}]}];
export function ZoomableTimelineDemo(){
 const [viewport,setView]=useState<TimelineView>({start:0,end:120}),[playhead,setPlayhead]=useState(48);
 const zoom=120/(viewport.end-viewport.start);
 return <Stage className="advanced-timeline-stage" footer={<><span>Timeline zoom</span><Button label="Reset timeline" onClick={()=>{setView({start:0,end:120});setPlayhead(48)}}>Reset</Button><span>{zoom.toFixed(2)}×</span></>}><ZoomableTimeline duration={120} lanes={lanes} viewport={viewport} onViewportChange={setView} playhead={playhead} onPlayheadChange={setPlayhead} minSpan={10} formatTime={n=>Math.round(n)+"s"}/></Stage>
}
const collections:Record<string,{label:string;detail:string;children:{id:string;label:string;detail:string}[]}>={
 collection:{label:"Collection",detail:"3 folders",children:[{id:"notes",label:"Notes",detail:"4 items"},{id:"images",label:"Images",detail:"6 items"},{id:"favorites",label:"Favorites",detail:"2 items"}]},
 archive:{label:"Archive",detail:"2 folders",children:[{id:"drafts",label:"Drafts",detail:"3 items"},{id:"exports",label:"Exports",detail:"8 items"}]},
 resources:{label:"Resources",detail:"2 folders",children:[{id:"assets",label:"Assets",detail:"12 items"},{id:"references",label:"References",detail:"5 items"}]}
};
const initial:NavigationPage[]=[{id:"library",label:"Library"}];
export function DirectionalNavigationDemo(){
 const [pages,setPages]=useState<NavigationPage[]>(initial);
 const active=pages.at(-1)!,parent=collections[pages[1]?.id??""],isRoot=pages.length===1,isLeaf=pages.length>2;
 const back=()=>setPages(p=>p.length>1?p.slice(0,-1):p);
 const push=(page:NavigationPage)=>setPages(p=>[...p,page]);
 const list=isRoot?Object.entries(collections).map(([id,c])=>({id,label:c.label,detail:c.detail})):isLeaf?[]:parent.children;
 return <Stage footer={<><span>Spatial navigation</span><div className="study-choices"><Button disabled={isRoot} onClick={back}>Back</Button><Button disabled={isLeaf} onClick={()=>push(list[0])}>Open</Button></div><span>{active.label}</span></>}><DirectionalNavigation pages={pages} onBack={back} onNavigate={depth=>setPages(p=>p.slice(0,depth+1))}>
 <div className="advanced-nav-content">{isRoot?<small>Folders</small>:<div className="advanced-nav-summary"><div><b>{active.label}</b><small>{isLeaf?"Folder":parent.detail}</small></div><Glyph name="layers"/></div>}
 {list.map(item=><button className="advanced-nav-row" type="button" key={item.id} onClick={()=>push(item)}><span className="advanced-nav-icon"><Glyph name="folder"/></span><span><b>{item.label}</b><small>{item.detail}</small></span><Glyph name="chevron"/></button>)}
 {isLeaf&&["Overview","Details","Activity"].map((s,i)=><div className="advanced-nav-row" key={s}><span className="advanced-nav-icon"><Glyph name="file"/></span><span><b>{s}</b><small>{i===0?"Summary":i===1?"Document":"Recent changes"}</small></span></div>)}</div>
 </DirectionalNavigation></Stage>
}
