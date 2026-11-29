"use client";
import {useGalleryColor} from "./useGalleryTheme";
import {useState} from "react";
import type {ReactNode} from "react";
import {InterruptibleCard,MorphToolbar,ProximityDock,ReactiveField,SpringPlayground,DEFAULT_SPRING,SPRING_PRESETS,type SpringConfig,type ToolbarMode} from "../library/PhysicsMotion";
import GallerySettings from "./GallerySettings";
import "./physics-gallery.css";

type GlyphName="cursor"|"square"|"pen"|"type"|"grid"|"folder"|"layers"|"image"|"audio"|"sliders";
function Glyph({name}:{name:GlyphName}){
 const paths:Record<GlyphName,string>={cursor:"M5 3l13 10-6 .6-3 6-4-16.6Z",square:"M5 5h14v14H5z",pen:"M4 16 16 4l4 4L8 20H4v-4Zm10-10 4 4",type:"M5 5h14M12 5v14M9 19h6",grid:"M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",folder:"M3 7V5h7l2 3h9v12H3z",layers:"m12 4 9 5-9 5-9-5 9-5ZM3 13l9 5 9-5M3 17l9 5 9-5",image:"M3 4h18v16H3zM3 17l6-7 5 5 3-3 4 5M16 8h.01",audio:"M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4",sliders:"M4 6h16M8 3v6M4 12h16M15 9v6M4 18h16M10 15v6"};
 return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>
}
function Choices<T extends string>({items,value,onChange,label}:{items:readonly T[];value:T|"";onChange:(value:T)=>void;label:string}){
 return <div className="physics-choices" role="group" aria-label={label}>{items.map(item=><button type="button" key={item} aria-pressed={value===item} onClick={()=>onChange(item)}>{item.charAt(0).toUpperCase()+item.slice(1)}</button>)}</div>
}
function Stage({children,footer,className=""}:{children:ReactNode;footer:ReactNode;className?:string}){
 return <div className={"physics-specimen "+className}><div className="physics-display">{children}</div><div className="physics-footer">{footer}</div></div>
}
function Knob({label,min,max,step=1,value,onChange,suffix=""}:{label:string;min:number;max:number;step?:number;value:number;onChange:(v:number)=>void;suffix?:string}){
 return <label className="physics-knob"><span>{label}<output>{value}{suffix}</output></span><input type="range" aria-label={label} min={min} max={max} step={step} value={value} onChange={e=>onChange(e.currentTarget.valueAsNumber)}/></label>
}
function MotionSettings({config,onChange}:{config:SpringConfig;onChange:(v:SpringConfig)=>void}){
 return <GallerySettings><div className="physics-options"><Knob label="Stiffness" min={60} max={420} value={config.stiffness} onChange={stiffness=>onChange({...config,stiffness})}/><Knob label="Damping" min={6} max={50} value={config.damping} onChange={damping=>onChange({...config,damping})}/><Knob label="Mass" min={.4} max={2} step={.1} value={config.mass} onChange={mass=>onChange({...config,mass})}/><button type="button" className="physics-small-button" onClick={()=>onChange(DEFAULT_SPRING)}>Reset</button></div></GallerySettings>
}
function Artwork(){return <svg viewBox="0 0 220 130" preserveAspectRatio="none" aria-hidden="true"><rect width="220" height="130" fill="light-dark(var(--color-surface-section),#39393d)"/>{Array.from({length:19},(_,i)=><ellipse key={i} cx="142" cy="78" rx={18+i*10.5} ry={11+i*7.2} stroke="var(--color-text-secondary,#b0b0b5)" strokeOpacity=".68" strokeWidth=".85" fill="none" vectorEffect="non-scaling-stroke"/>)}</svg>}
export function InterruptibleCardDemo(){
 const [expanded,setExpanded]=useState(false),[spring,setSpring]=useState(DEFAULT_SPRING),[selected,setSelected]=useState(false);
 return <><MotionSettings config={spring} onChange={setSpring}/><Stage className="physics-card-specimen" footer={<Choices items={["collapse","expand"] as const} value={expanded?"expand":"collapse"} onChange={v=>setExpanded(v==="expand")} label="Card size"/>}><InterruptibleCard expanded={expanded} onExpandedChange={setExpanded} spring={spring} title="Collection" subtitle="6 items" artwork={<Artwork/>} actions={<button className="physics-view" type="button" aria-pressed={selected} onClick={()=>setSelected(v=>!v)}>{selected?"Selected":"View"}</button>}><div className="physics-detail-lines" aria-hidden="true"><i/><i/></div></InterruptibleCard></Stage></>
}
const toolbarTools=[{id:"cursor",label:"Select",icon:<Glyph name="cursor"/>},{id:"square",label:"Rectangle",icon:<Glyph name="square"/>},{id:"pen",label:"Pen",icon:<Glyph name="pen"/>},{id:"type",label:"Text",icon:<Glyph name="type"/>}];
export function MorphToolbarDemo(){
 const [mode,setMode]=useState<ToolbarMode>("compact"),[selected,setSelected]=useState("cursor"),[size,setSize]=useState(24),[opacity,setOpacity]=useState(100),[spring,setSpring]=useState(DEFAULT_SPRING);
 return <><MotionSettings config={spring} onChange={setSpring}/><Stage footer={<Choices items={["compact","toolbar","panel"] as const} value={mode} onChange={setMode} label="Toolbar mode"/>}><MorphToolbar mode={mode} onModeChange={setMode} tools={toolbarTools} selected={selected} onSelect={setSelected} spring={spring} compactWidth={100} toolbarWidth={218} panelWidth={278} panelHeight={148}><Knob label="Size" min={8} max={40} value={size} onChange={setSize} suffix=" px"/><Knob label="Opacity" min={0} max={100} value={opacity} onChange={setOpacity} suffix="%"/></MorphToolbar></Stage></>
}
const dockItems:[GlyphName,string][]=[["grid","Overview"],["folder","Files"],["layers","Layers"],["pen","Draw"],["image","Images"],["audio","Audio"],["sliders","Settings"]];
const dock=dockItems.map(([id,label])=>({id,label,icon:<Glyph name={id}/>}));
export function ProximityDockDemo(){
 const [radius,setRadius]=useState(106),[magnification,setMagnification]=useState(1.8),[selected,setSelected]=useState<string>();
 return <><GallerySettings><div className="physics-options"><Knob label="Radius" min={40} max={180} value={radius} suffix=" px" onChange={setRadius}/><Knob label="Magnification" min={1} max={2.2} step={.1} value={magnification} suffix="×" onChange={setMagnification}/><button className="physics-small-button" type="button" onClick={()=>{setRadius(106);setMagnification(1.8);setSelected(undefined)}}>Reset</button></div></GallerySettings><Stage className="physics-dock-specimen" footer={<><span>Proximity</span><span className="physics-footer-spacer"/><span>{radius} px radius</span></>}><ProximityDock items={dock} selected={selected} onSelect={setSelected} radius={radius} magnification={magnification}/></Stage></>
}
export function ReactiveFieldDemo(){
 const color=useGalleryColor("--color-text-primary","#eeeeef");
 const background=useGalleryColor("--color-surface-card","#19191c");
 const [mode,setMode]=useState<"repel"|"attract">("repel"),[radius,setRadius]=useState(126),[strength,setStrength]=useState(38),[spacing,setSpacing]=useState(16);
 return <><GallerySettings><div className="physics-options"><Knob label="Radius" min={40} max={200} value={radius} suffix=" px" onChange={setRadius}/><Knob label="Strength" min={0} max={70} value={strength} onChange={setStrength}/><Knob label="Spacing" min={10} max={26} value={spacing} suffix=" px" onChange={setSpacing}/></div></GallerySettings><Stage className="physics-field-specimen" footer={<><span className="physics-extra-label">Field</span><Choices items={["repel","attract"] as const} value={mode} onChange={setMode} label="Field mode"/><span>{radius} px radius</span></>}><ReactiveField color={color} background={background} mode={mode} radius={radius} strength={strength} spacing={spacing}/></Stage></>
}
const profiles=["Soft","Bouncy","Snappy"] as const;
export function SpringPlaygroundDemo(){
 const [config,setConfig]=useState<SpringConfig>(SPRING_PRESETS.Soft),[velocity,setVelocity]=useState(0),[duration,setDuration]=useState(1.65),[replay,setReplay]=useState(0);
 const chosen=profiles.find(p=>Object.keys(config).every(k=>config[k as keyof SpringConfig]===SPRING_PRESETS[p][k as keyof SpringConfig]))??"";
 return <><GallerySettings><div className="physics-options"><Knob label="Initial velocity" min={-5} max={5} step={.25} value={velocity} onChange={setVelocity}/><Knob label="Duration" min={.5} max={4} step={.05} value={duration} suffix=" s" onChange={setDuration}/><button type="button" className="physics-small-button" onClick={()=>{setConfig(SPRING_PRESETS.Soft);setVelocity(0);setDuration(1.65);setReplay(v=>v+1)}}>Reset</button></div></GallerySettings><Stage className="physics-spring-specimen" footer={<Choices items={profiles} value={chosen} onChange={p=>{setConfig(SPRING_PRESETS[p]);setReplay(v=>v+1)}} label="Spring preset"/>}><SpringPlayground config={config} onConfigChange={setConfig} initialVelocity={velocity} duration={duration} replay={replay}/></Stage></>
}
