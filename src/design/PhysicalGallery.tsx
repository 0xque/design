"use client";
import {useGalleryColor} from "./useGalleryTheme";
import {useEffect,useRef,useState} from "react";
import {useReducedMotion} from "motion/react";
import type {ReactNode} from "react";
import {CollectiveDrag,CrossSurfaceHandoff,SemanticZoom,LinkedDataBrushing,ElasticContourSurface,DitherDissolve,KineticTextReflow,IntelligentSnapping,brushedRecords,type CollectiveItem,type HandoffAsset,type SemanticView,type SemanticCollection,type BrushDatum,type BrushExtent,type SnapItem} from "../library/PhysicalStudies";
import GallerySettings from "./GallerySettings";
import "./interaction-gallery.css";
import "./physical-gallery.css";

function Stage({children,footer,className=""}:{children:ReactNode;footer:ReactNode;className?:string}){return <div className={"study-stage physical-stage "+className}><div className="study-display">{children}</div><div className="study-footer">{footer}</div></div>}
function Button({children,onClick,disabled=false,label,pressed}:{children:ReactNode;onClick:()=>void;disabled?:boolean;label?:string;pressed?:boolean}){return <button className="study-button" type="button" aria-label={label} aria-pressed={pressed} disabled={disabled} onClick={onClick}>{children}</button>}
const lanes=[{id:"backlog",label:"Backlog"},{id:"progress",label:"In progress"}];
const initialTasks:CollectiveItem[]=["Navigation","Typography","Motion audit","Data model","Settings","Documentation","Release notes"].map((label,i)=>({id:"task-"+i,label,lane:i<5?"backlog":"progress"}));
export function CollectiveDragDemo(){
 const [items,setItems]=useState(initialTasks),[selected,setSelected]=useState<string[]>([]);
 function move(ids:string[],lane:string){setItems(old=>old.map(item=>ids.includes(item.id)?{...item,lane}:item))}
 return <Stage footer={<><span>Multi-selection</span><div className="study-choices"><Button onClick={()=>setSelected(items.filter(i=>i.lane==="backlog").slice(0,3).map(i=>i.id))}>Select 3</Button><Button disabled={!selected.length} onClick={()=>{const lane=items.find(i=>selected.includes(i.id))?.lane;move(selected,lane==="backlog"?"progress":"backlog");setSelected([])}}>Move</Button><Button onClick={()=>{setItems(initialTasks);setSelected([])}}>Reset</Button></div><span>{selected.length?selected.length+" selected":items.length+" items"}</span></>}><CollectiveDrag items={items} lanes={lanes} selected={selected} onSelectionChange={setSelected} onMove={move}/></Stage>
}
const initialAssets:HandoffAsset[]=Array.from({length:7},(_,i)=>({id:"asset-"+i,label:"Study "+String(i+1).padStart(2,"0"),detail:"Vector",surface:i<4?"list":"grid"}));
export function CrossSurfaceDemo(){const [items,setItems]=useState(initialAssets);function move(id:string,surface:"list"|"grid"){setItems(old=>old.map(i=>i.id===id?{...i,surface}:i))}const sample=items.find(i=>i.id==="asset-1")!;return <Stage footer={<><span>Shared identity</span><div className="study-choices"><Button pressed={sample.surface==="list"} onClick={()=>move(sample.id,"list")}>List</Button><Button pressed={sample.surface==="grid"} onClick={()=>move(sample.id,"grid")}>Grid</Button><Button onClick={()=>setItems(initialAssets)}>Reset</Button></div><span>{items.length} assets</span></>}><CrossSurfaceHandoff items={items} onMove={move}/></Stage>}
const groups=[["archive","Archive",["Drafts","Exports","Notes","Assets"]],["design","Design",["Navigation","Controls","Typography","Materials"]],["research","Research",["Interviews","Metrics","Studies","Sources"]]] as const;
const collections:SemanticCollection[]=groups.map(([id,label,names])=>({id,label,records:names.map((name,i)=>({id:name.toLowerCase(),label:name,subtitle:id==="design"?["12 variants","8 patterns","2 axes","5 surfaces"][i]:"Record "+String(i+1).padStart(2,"0"),details:<div className="physical-record-details"><b>{name==="Typography"?"Variable type":name+" details"}</b><div><span>Collection</span><span>{label}</span></div><div><span>Record</span><span>{String(i+1).padStart(2,"0")}</span></div>{name==="Typography"?<><div><span>Weight axis</span><span>200–800</span></div><div><span>Optical size</span><span>14–32</span></div><p>Aa &nbsp; Design in motion</p></>:<p>{name} · Study record</p>}</div>}))}));
export function SemanticZoomDemo(){const [view,setView]=useState<SemanticView>({});return <Stage footer={<><span>Semantic zoom</span><div className="study-choices"><Button pressed={!view.collection} onClick={()=>setView({})}>Overview</Button><Button pressed={!!view.collection&&!view.record} onClick={()=>setView({collection:"design"})}>Records</Button><Button pressed={!!view.record} onClick={()=>setView({collection:"design",record:"typography"})}>Detail</Button></div><span>{view.record?"1 record":view.collection?"4 records":"12 records"}</span></>}><SemanticZoom collections={collections} view={view} onViewChange={setView}/></Stage>}
let seed=32;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const data:BrushDatum[]=Array.from({length:58},(_,i)=>{const x=55+rand()*895,y=Math.max(30,Math.min(490,.43*x+(rand()+rand()+rand()-1.5)*180+25));return {id:"request-"+i,x:Math.round(x),y:Math.round(y),category:["Assets","API","Pages","Other"][Math.floor(rand()*4)]}});
const brushColors={Assets:"#3ecbf5",API:"#ff6ba9",Pages:"#f6c768",Other:"#76d4ad"};
export function LinkedBrushingDemo(){const [selection,setSelection]=useState<BrushExtent|null>(null);return <Stage footer={<><span>Linked data</span><div className="study-choices"><Button onClick={()=>setSelection({x0:470,x1:880,y0:190,y1:440})}>Brush</Button><Button onClick={()=>setSelection({x0:270,x1:680,y0:90,y1:340})}>Move</Button><Button onClick={()=>setSelection(null)}>Clear</Button></div><span>{brushedRecords(data,selection).length} / 58 records</span></>}><LinkedDataBrushing categoryColors={brushColors} data={data} selection={selection} onSelectionChange={setSelection} label="Request distribution"/></Stage>}
export function ContourSurfaceDemo(){const color=useGalleryColor("--color-text-primary","#c3c3c8");const [strength,setStrength]=useState(8200),[damping,setDamping]=useState(4.5),[lines,setLines]=useState(25),[radius,setRadius]=useState(.075);return <><GallerySettings><div className="study-options"><label>Strength <input type="range" min="2000" max="12000" step="500" value={strength} onChange={e=>setStrength(+e.target.value)}/></label><label>Damping <input type="range" min="2" max="12" step=".5" value={damping} onChange={e=>setDamping(+e.target.value)}/></label><label>Lines <input type="range" min="12" max="40" value={lines} onChange={e=>setLines(+e.target.value)}/></label><label>Radius <input type="range" min=".03" max=".16" step=".005" value={radius} onChange={e=>setRadius(+e.target.value)}/></label></div></GallerySettings><Stage footer={<><span>Elastic membrane</span><Button onClick={()=>{setStrength(8200);setDamping(4.5);setLines(25);setRadius(.075)}}>Reset</Button><span>Move pointer</span></>}><ElasticContourSurface color={color} strength={strength} damping={damping} lines={lines} radius={radius}/></Stage></>}
export function DitherDissolveDemo(){
 const [amount,setAmount]=useState(1),[playing,setPlaying]=useState(false),[cell,setCell]=useState(5),[direction,setDirection]=useState<"left"|"right"|"radial">("right");
 const frame=useRef(0),reduce=useReducedMotion();
 useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
 useEffect(()=>{if(reduce&&playing)show(0)},[reduce,playing]);
 function show(next:number){cancelAnimationFrame(frame.current);setPlaying(false);setAmount(next)}
 function play(){
  cancelAnimationFrame(frame.current);
  if(reduce){show(0);return}
  setAmount(1);setPlaying(true);
  let start:number|undefined;
  const tick=(now:number)=>{
   start??=now;
   const progress=Math.min(1,(now-start)/1100);
   setAmount(1-progress);
   if(progress<1)frame.current=requestAnimationFrame(tick);
   else setPlaying(false);
  };
  frame.current=requestAnimationFrame(tick);
 }
 return <><GallerySettings><div className="study-options"><label>Pixel size <input type="range" min="2" max="12" value={cell} onChange={e=>setCell(+e.target.value)}/><output>{cell}px</output></label><label>Direction <select value={direction} onChange={e=>setDirection(e.target.value as typeof direction)}><option value="right">Right to left</option><option value="left">Left to right</option><option value="radial">Radial</option></select></label></div></GallerySettings>
 <Stage footer={<><span>Ordered dither</span><div className="study-choices"><Button pressed={!playing&&amount===1} onClick={()=>show(1)}>Visible</Button><Button onClick={play}>Dissolve</Button><Button pressed={!playing&&amount===0} onClick={()=>show(0)}>Hidden</Button></div><span>{Math.round(amount*100)}%</span></>}>
  <DitherDissolve visible={amount} cellSize={cell} direction={direction} immediate><div className="physical-dither-card"><svg viewBox="0 0 260 154" aria-hidden="true">{Array.from({length:19},(_,j)=><path key={j} d={Array.from({length:100},(_,k)=>{const u=k/99,y=28+j*5.5+(Math.sin(u*Math.PI*2.5+j*.13)*18+Math.sin(u*Math.PI*1.2-.8)*19)*(.58+j*.018);return (k?"L":"M")+(6+u*248)+" "+y}).join(" ")} stroke="var(--color-text-secondary,#bbb)" opacity={.34+j*.025} strokeWidth="1.1" fill="none"/>)}</svg><b>Contour study</b><small>Material / 01</small></div></DitherDissolve>
 </Stage></>;
}
export function KineticReflowDemo(){const [width,setWidth]=useState(420),[text,setText]=useState("Make every detail count.");return <><GallerySettings><div className="study-options"><label>Text <input value={text} maxLength={90} onChange={e=>setText(e.target.value)}/></label></div></GallerySettings><Stage className="physical-reflow-stage" footer={<><span>Word-level reflow</span><div className="study-choices"><Button pressed={width>=400} onClick={()=>setWidth(420)}>Wide</Button><Button pressed={width<=204} onClick={()=>setWidth(204)}>Narrow</Button></div><span>Resize handle</span></>}><KineticTextReflow alignment="center" text={text} width={width} onWidthChange={setWidth} minWidth={190} maxWidth={420} fontSize="clamp(20px, 6.2cqi, 32px)"/></Stage></>}
const initialSnap:SnapItem[]=[{id:"study-a",label:"Study A",x:68,y:64,width:128,height:90},{id:"study-b",label:"Study B",x:102,y:188,width:128,height:90},{id:"study-c",label:"Study C",x:372,y:64,width:128,height:90}];
export function IntelligentSnappingDemo(){const [items,setItems]=useState(initialSnap),[enabled,setEnabled]=useState(true),[tolerance,setTolerance]=useState(14);return <><GallerySettings><div className="study-options"><label>Snap threshold <input type="range" min="5" max="25" value={tolerance} onChange={e=>setTolerance(+e.target.value)}/><output>{tolerance}px</output></label></div></GallerySettings><Stage footer={<><span>Alignment guides</span><div className="study-choices"><Button pressed={enabled} onClick={()=>setEnabled(v=>!v)}>Snap</Button><Button onClick={()=>setItems(initialSnap)}>Reset</Button></div><span>Drag to align</span></>}><IntelligentSnapping items={items} onMove={(id,p)=>setItems(old=>old.map(i=>i.id===id?{...i,...p}:i))} enabled={enabled} tolerance={tolerance}/></Stage></>}
