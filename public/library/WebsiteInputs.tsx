"use client";

import {useEffect,useId,useLayoutEffect,useRef,useState} from "react";
import type {CSSProperties,MouseEvent,ReactNode} from "react";
import {LayoutGroup,motion,useReducedMotion} from "motion/react";
import "./website-inputs.css";

type Styled={className?:string;style?:CSSProperties};
function Glyph({name}:{name:"check"|"close"|"edit"|"search"|"chevron"}){
 const paths={check:"m4 8 3 3 5-6",close:"m4 4 8 8m0-8-8 8",edit:"m3 11 7-7 2 2-7 7H3zM9 5l2 2",search:"M10.5 10.5 14 14M12 7a5 5 0 1 1-10 0 5 5 0 0 1 10 0",chevron:"m6 4 4 4-4 4"};
 return <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>
}

export type SectionNavigatorItem={id:string;label:string;depth?:number};
export type SectionNavigatorProps=Styled&{sections:readonly SectionNavigatorItem[];scrollRoot?:HTMLElement|null;offset?:number;title?:ReactNode;label?:string;onNavigate?:(id:string,event:MouseEvent<HTMLAnchorElement>)=>void};
/** A standalone table-of-contents rail. The caller supplies existing section IDs. */
export function SectionNavigator({sections,scrollRoot=null,offset=88,title="On this page",label="Page sections",onNavigate,className="",style}:SectionNavigatorProps){
 const [active,setActive]=useState(sections[0]?.id??""),uid=useId(),still=useReducedMotion();
 useEffect(()=>{
  let frame=0;
  const read=()=>{
   frame=0;const rootTop=scrollRoot?.getBoundingClientRect().top??0;
   const existing=sections.map(s=>({id:s.id,el:document.getElementById(s.id)})).filter(s=>s.el&&(!scrollRoot||scrollRoot.contains(s.el)));
   let next=existing[0]?.id??"";
   for(const s of existing)if(s.el!.getBoundingClientRect().top<=rootTop+offset+1)next=s.id;
   const scroll=scrollRoot?.scrollTop??window.scrollY,height=scrollRoot?.clientHeight??window.innerHeight,full=scrollRoot?.scrollHeight??document.documentElement.scrollHeight;
   if(full>height&&scroll+height>=full-3)next=existing.at(-1)?.id??next;
   setActive(next)
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(read)};
  const source=scrollRoot??window;
  source.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule);window.addEventListener("hashchange",schedule);
  const observer=new ResizeObserver(schedule);
  observer.observe(scrollRoot??document.body);
  for(const item of sections){const el=document.getElementById(item.id);if(el)observer.observe(el)}
  read();
  return()=>{source.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);window.removeEventListener("hashchange",schedule);observer.disconnect();cancelAnimationFrame(frame)}
 },[sections,scrollRoot,offset]);
 function navigate(item:SectionNavigatorItem,e:MouseEvent<HTMLAnchorElement>){
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  if(onNavigate){onNavigate(item.id,e);return}
  const el=document.getElementById(item.id);if(!el)return;
  if(scrollRoot&&scrollRoot.contains(el)){
   e.preventDefault();const top=el.getBoundingClientRect().top-scrollRoot.getBoundingClientRect().top+scrollRoot.scrollTop-offset;
   scrollRoot.scrollTo({top,behavior:still?"instant":"smooth"})
  }
 }
 return <nav aria-label={label} className={"wi-root wi-section-nav "+className} style={style} data-active={active}>
  {title&&<div className="wi-nav-title">{title}</div>}
  <LayoutGroup id={uid}><div className="wi-nav-track">
   {sections.map(item=><a key={item.id} href={"#"+encodeURIComponent(item.id)} aria-current={active===item.id?"location":undefined} onClick={e=>navigate(item,e)} style={{paddingInlineStart:14+Math.max(0,Math.min(4,item.depth??0))*10}}>
    {active===item.id&&<motion.span aria-hidden="true" className="wi-nav-marker" layoutId="section-marker" initial={false} transition={still?{duration:0}:{type:"spring",stiffness:430,damping:38,mass:.7}}/>}
    <span>{item.label}</span>
   </a>)}
  </div></LayoutGroup>
 </nav>
}

export type InputSuggestion={id:string;label:string;value:string;description?:string};
export type IntelligentInputFieldProps=Styled&{label:string;value:string;onValueChange:(value:string)=>void;suggestions:readonly InputSuggestion[];onSelect?:(suggestion:InputSuggestion)=>void;validate?:(value:string)=>string|null;validMessage?:string;placeholder?:string;disabled?:boolean;maxSuggestions?:number;filter?:(suggestion:InputSuggestion,value:string)=>boolean};
/** Controlled text input with a real combobox, no typing delay or synthetic results. */
export function IntelligentInputField({label,value,onValueChange,suggestions,onSelect,validate,validMessage="Looks good",placeholder,disabled=false,maxSuggestions=4,filter,className="",style}:IntelligentInputFieldProps){
 const uid=useId(),input=useRef<HTMLInputElement>(null),still=useReducedMotion(),[open,setOpen]=useState(false),[highlight,setHighlight]=useState<string|null>(null),[checked,setChecked]=useState(false);
 const query=value.trim().toLocaleLowerCase();
 const results=suggestions.filter(s=>filter?filter(s,value):!query||[s.label,s.value,s.description??""].some(v=>v.toLocaleLowerCase().includes(query))).slice(0,Math.max(1,maxSuggestions));
 const expanded=open&&!disabled&&results.length>0;
 const selected=expanded?results.find(s=>s.id===highlight):undefined;
 const error=checked&&validate?validate(value):null,valid=checked&&!!validate&&!error;
 function choose(item:InputSuggestion){onValueChange(item.value);onSelect?.(item);setOpen(false);setHighlight(null);setChecked(true);input.current?.focus()}
 function move(direction:number){if(!results.length)return;setOpen(true);const i=results.findIndex(s=>s.id===highlight);const next=i<0?(direction>0?0:results.length-1):(i+direction+results.length)%results.length;setHighlight(results[next].id)}
 useEffect(()=>{
  if(!selected)return;
  const list=document.getElementById(uid+"-list"),row=document.getElementById(uid+"-option-"+selected.id);
  if(!list||!row)return;
  const a=list.getBoundingClientRect(),b=row.getBoundingClientRect();
  if(b.bottom>a.bottom)list.scrollTop+=b.bottom-a.bottom;
  else if(b.top<a.top)list.scrollTop-=a.top-b.top
 },[selected?.id,uid]);
 return <div className={"wi-root wi-intelligent "+className} style={style} data-expanded={expanded} data-valid={valid}>
  <label className="wi-field-label" htmlFor={uid+"-input"}>{label}</label>
  <div className="wi-field-anchor">
   <div className="wi-field-shell" data-invalid={!!error}>
    <Glyph name="search"/>
    <input ref={input} id={uid+"-input"} role="combobox" aria-autocomplete="list" aria-expanded={expanded} aria-controls={uid+"-list"} aria-activedescendant={selected?uid+"-option-"+selected.id:undefined} aria-invalid={!!error} aria-describedby={uid+"-status"} autoComplete="off" disabled={disabled} value={value} placeholder={placeholder} onFocus={()=>{setOpen(true);setHighlight(null)}} onChange={e=>{onValueChange(e.target.value);setChecked(false);setOpen(true);setHighlight(null)}} onBlur={()=>{setOpen(false);setHighlight(null);setChecked(true)}} onKeyDown={e=>{
     if(e.nativeEvent.isComposing)return;
     if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();move(e.key==="ArrowDown"?1:-1)}
     else if(e.key==="Escape"&&open){e.preventDefault();e.stopPropagation();setOpen(false);setHighlight(null)}
     else if(e.key==="Enter"&&expanded&&selected){e.preventDefault();choose(selected)}
     else if(e.key==="Enter"){e.preventDefault();setChecked(true);setOpen(false);setHighlight(null)}
    }}/>
    {validate&&<span className="wi-confirm" aria-hidden="true" style={{visibility:valid?"visible":"hidden"}}><Glyph name="check"/></span>}
   </div>
   <motion.div id={uid+"-list"} role="listbox" aria-label={label+" suggestions"} hidden={!expanded} className="wi-suggestions" initial={false} animate={{opacity:expanded?1:0,y:expanded?0:-3}} transition={{duration:still?0:.13,ease:"easeOut"}}>
    {results.map(s=><div id={uid+"-option-"+s.id} key={s.id} role="option" aria-selected={selected?.id===s.id} className="wi-option" onPointerMove={e=>{if(e.pointerType==="mouse")setHighlight(s.id)}} onPointerDown={e=>e.preventDefault()} onClick={()=>choose(s)}><span><b>{s.label}</b>{s.description&&<small>{s.description}</small>}</span><Glyph name="chevron"/></div>)}
   </motion.div>
  </div>
  <div id={uid+"-status"} role="status" className="wi-status" data-invalid={!!error} style={{visibility:expanded?"hidden":undefined}}>{error??(valid?validMessage:"")}</div>
 </div>
}

export type InlineEditProps=Styled&{value:string;onSave:(value:string)=>void;label?:string;placeholder?:string;validate?:(value:string)=>string|null;disabled?:boolean;maxLength?:number};
/** Fixed-height edit-in-place control with explicit save/cancel and focus restoration. */
export function InlineEdit({value,onSave,label="Name",placeholder="Untitled",validate,disabled=false,maxLength,className="",style}:InlineEditProps){
 const uid=useId(),[editing,setEditing]=useState(false),[draft,setDraft]=useState(value),[error,setError]=useState<string|null>(null),field=useRef<HTMLInputElement>(null),button=useRef<HTMLButtonElement>(null),restore=useRef(false);
 useLayoutEffect(()=>{if(editing){field.current?.focus();field.current?.select()}else if(restore.current){restore.current=false;button.current?.focus({preventScroll:true})}},[editing]);
 function begin(){if(disabled)return;setDraft(value);setError(null);setEditing(true)}
 function finish(){restore.current=true;setEditing(false);setError(null)}
 function save(){const message=validate?.(draft)??null;if(message){setError(message);field.current?.focus();return}if(draft!==value)onSave(draft);finish()}
 return <div className={"wi-root wi-inline "+className} style={style} data-editing={editing}>
  <div className="wi-field-label" id={uid+"-label"}>{label}</div>
  <div className="wi-edit-shell" data-invalid={!!error}>
   {editing?<><input ref={field} aria-labelledby={uid+"-label"} aria-invalid={!!error} aria-describedby={uid+"-message"} maxLength={maxLength} value={draft} placeholder={placeholder} disabled={disabled} onChange={e=>{setDraft(e.target.value);setError(null)}} onKeyDown={e=>{if(e.nativeEvent.isComposing)return;if(e.key==="Enter"){e.preventDefault();save()}else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();finish()}}}/><div className="wi-edit-actions"><button type="button" aria-label="Save changes" onClick={save} disabled={disabled}><Glyph name="check"/></button><button type="button" aria-label="Cancel editing" onClick={finish}><Glyph name="close"/></button></div></>:<button ref={button} type="button" className="wi-edit-trigger" aria-label={"Edit "+label} disabled={disabled} onClick={begin}><span>{value||placeholder}</span><span className="wi-edit-actions"><Glyph name="edit"/></span></button>}
  </div>
  <div className="wi-status" id={uid+"-message"} role="status" data-invalid={!!error}>{error??""}</div>
 </div>
}
