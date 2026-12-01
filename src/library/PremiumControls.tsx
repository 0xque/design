"use client";
import {useEffect,useId,useLayoutEffect,useRef,useState} from "react";
import type {CSSProperties,ReactNode,RefObject,KeyboardEvent as KeyEvent,PointerEvent as PointerEventReact} from "react";
import {createPortal} from "react-dom";
import {AnimatePresence,motion,useReducedMotion} from "motion/react";
import "./premium-controls.css";

type Styled={className?:string;style?:CSSProperties};
const settle={type:"spring" as const,stiffness:440,damping:38,mass:.7};
function Mark({name}:{name:"check"|"eye"|"eye-off"|"chevron"|"back"|"arrow"|"lock"}){
 const paths={check:"m4 8.5 2.5 2.5L12 5",eye:"M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8ZM10 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z","eye-off":"m2 2 12 12M6 3.8A7 7 0 0 1 8 3.5c4 0 6.5 4.5 6.5 4.5a12 12 0 0 1-2 2.5M10 12.1a7 7 0 0 1-2 .4C4 12.5 1.5 8 1.5 8a12 12 0 0 1 2.2-2.7",chevron:"m6 4 4 4-4 4",back:"m10 4-4 4 4 4",arrow:"M5 11 11 5M6 5h5v5",lock:"M5 7V5a3 3 0 0 1 6 0v2M4 7h8a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"};
 return <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>
}
export type PasswordRule={id:string;label:string;test:(value:string)=>boolean};
export type PasswordRequirementsProps=Styled&{value:string;onValueChange:(value:string)=>void;rules:readonly PasswordRule[];label?:string;placeholder?:string;disabled?:boolean;name?:string;autoComplete?:"new-password"|"current-password"};
/** A configurable requirements checklist, not a password-strength estimator. */
export function PasswordRequirements({value,onValueChange,rules,label="Password",placeholder="Enter a password",disabled=false,name,autoComplete="new-password",className="",style}:PasswordRequirementsProps){
 const id=useId(),input=useRef<HTMLInputElement>(null),[revealed,setRevealed]=useState(false),still=useReducedMotion();
 const checks=rules.map(rule=>({rule,met:rule.test(value)})),count=checks.filter(c=>c.met).length,complete=rules.length>0&&count===rules.length;
 function toggle(){const field=input.current,a=field?.selectionStart,b=field?.selectionEnd;setRevealed(v=>!v);if(field===document.activeElement&&a!=null&&b!=null)requestAnimationFrame(()=>{field?.setSelectionRange(a,b)})}
 return <div className={"pc-root pc-password "+className} style={style} data-complete={complete}>
  <label className="pc-field-label" htmlFor={id}>{label}</label>
  <div className="pc-password-field"><span className="pc-field-icon"><Mark name="lock"/></span><input id={id} ref={input} name={name} type={revealed?"text":"password"} value={value} placeholder={placeholder} autoComplete={autoComplete} autoCapitalize="none" spellCheck={false} disabled={disabled} aria-describedby={id+"-requirements "+id+"-status"} onChange={e=>onValueChange(e.target.value)}/><button type="button" className="pc-reveal" aria-label={revealed?"Hide password":"Show password"} aria-pressed={revealed} disabled={disabled} onPointerDown={e=>{if(e.pointerType==="mouse")e.preventDefault()}} onClick={toggle}><Mark name={revealed?"eye-off":"eye"}/></button></div>
  <div className="pc-password-heading"><span>Password requirements</span><span id={id+"-status"} role="status" aria-live="polite" className="pc-password-count">{count} of {rules.length} met</span></div>
  <div className="pc-rule-meter" aria-hidden="true">{checks.map(({rule},i)=><span key={rule.id}><motion.i initial={false} animate={{scaleX:i<count?1:0}} transition={still?{duration:0}:{duration:.22,ease:[.2,.8,.2,1]}}/></span>)}</div>
  <ul className="pc-rules" id={id+"-requirements"}>{checks.map(({rule,met})=><li key={rule.id} data-rule={rule.id} data-met={met}><span className="pc-rule-mark"><motion.svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" initial={false} animate={{scale:met?1:.78}} transition={still?{duration:0}:settle}><circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.1" fill={met?"currentColor":"none"}/><motion.path d="m4.8 8 2.1 2.1 4.3-4.3" fill="none" stroke="var(--pc-check)" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{pathLength:met?1:0,opacity:met?1:0}} transition={still?{duration:0}:{duration:.18}}/></motion.svg></span><span>{rule.label}</span><span className="pc-sr">{met?", met":", not met"}</span></li>)}</ul>
 </div>
}

export type IntentMenuItem={id:string;label:string;icon?:ReactNode;shortcut?:string;disabled?:boolean;separatorBefore?:boolean;children?:readonly IntentMenuItem[]};
type Point={x:number;y:number};
/** Check the actual pointer trajectory against the near edge of the child menu. */
export function headingToSubmenu(origin:Point|null,point:Point,rect:Pick<DOMRect,"left"|"right"|"top"|"bottom">,side:"right"|"left"="right"){
 if(!origin)return false;
 const direction=side==="right"?1:-1,edge=side==="right"?rect.left:rect.right,span=(edge-origin.x)*direction,travel=(point.x-origin.x)*direction;
 if(span<3||travel<=.5||travel>span+10)return false;
 const t=Math.min(1,travel/span),top=origin.y+(rect.top-18-origin.y)*t-5,bottom=origin.y+(rect.bottom+18-origin.y)*t+5;
 return point.y>=top&&point.y<=bottom;
}
export type IntentAwareSubmenuProps=Styled&{items:readonly IntentMenuItem[];onAction:(id:string)=>void;label?:string;initialSubmenu?:string;intentDelay?:number};
/** Two-level menu with diagonal pointer protection, keyboard navigation and compact fallback. */
export function IntentAwareSubmenu({items,onAction,label="Actions",initialSubmenu,intentDelay=260,className="",style}:IntentAwareSubmenuProps){
 const uid=useId(),root=useRef<HTMLDivElement>(null),primary=useRef<HTMLDivElement>(null),sub=useRef<HTMLDivElement>(null),rows=useRef(new Map<string,HTMLButtonElement>()),childRows=useRef(new Map<string,HTMLButtonElement>()),origin=useRef<Point|null>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null),focusRequest=useRef<"child"|"parent"|null>(null),compactRef=useRef(false),still=useReducedMotion();
 const [compact,setCompact]=useState(false),[active,setActive]=useState<string|null>(initialSubmenu??null),[focused,setFocused]=useState(items.find(i=>!i.disabled)?.id??""),[childFocus,setChildFocus]=useState(""),[top,setTop]=useState(0),[pending,setPending]=useState<string|null>(null);
 const parent=items.find(i=>i.id===active&&!i.disabled&&i.children?.length),children=parent?.children??[];
 const cancel=()=>{if(timer.current!==null)clearTimeout(timer.current);timer.current=null;setPending(null)};
 useEffect(()=>()=>{if(timer.current!==null)clearTimeout(timer.current)},[]);
 useLayoutEffect(()=>{const host=root.current;if(!host)return;const measure=()=>{const next=host.clientWidth<352;if(next&&!compactRef.current)setActive(null);compactRef.current=next;setCompact(next)};const observer=new ResizeObserver(measure);observer.observe(host);measure();return()=>observer.disconnect()},[]);
 useLayoutEffect(()=>{if(!parent||compact||!primary.current||!sub.current)return;const row=rows.current.get(parent.id);if(!row)return;const measure=()=>{const a=primary.current!.getBoundingClientRect(),b=row.getBoundingClientRect();setTop(Math.max(0,Math.min(b.top-a.top,primary.current!.offsetHeight-sub.current!.offsetHeight)))};measure();const observer=new ResizeObserver(measure);observer.observe(primary.current);observer.observe(sub.current);return()=>observer.disconnect()},[parent?.id,compact,children.length]);
 useLayoutEffect(()=>{if(focusRequest.current==="child"&&parent){focusRequest.current=null;const first=children.find(i=>!i.disabled);if(first){setChildFocus(first.id);childRows.current.get(first.id)?.focus()}}else if(focusRequest.current==="parent"){focusRequest.current=null;rows.current.get(focused)?.focus()}},[active,compact,focused]);
 function activate(item:IntentMenuItem,keyboard=false){cancel();if(item.disabled)return;if(active!==item.id)origin.current=null;setFocused(item.id);if(item.children?.length){if(keyboard){focusRequest.current="child";if(active===item.id){focusRequest.current=null;const first=item.children.find(i=>!i.disabled);if(first){setChildFocus(first.id);childRows.current.get(first.id)?.focus()}}}setActive(item.id);setChildFocus(item.children.find(i=>!i.disabled)?.id??"")}else setActive(null)}
 function enter(e:PointerEventReact<HTMLButtonElement>,item:IntentMenuItem){if(e.pointerType==="touch"||compact||item.disabled)return;cancel();if(active===item.id)return;const p={x:e.clientX,y:e.clientY};if(parent&&sub.current&&headingToSubmenu(origin.current,p,sub.current.getBoundingClientRect())){setPending(item.id);timer.current=setTimeout(()=>activate(item),Math.max(0,intentDelay))}else activate(item)}
 function back(){cancel();focusRequest.current="parent";setActive(null);setChildFocus("");origin.current=null}
 function action(item:IntentMenuItem,fromChild=false){if(item.disabled)return;if(item.children?.length&&!fromChild){activate(item,true);return}cancel();onAction(item.id);if(fromChild)back();else setActive(null)}
 function keys(e:KeyEvent<HTMLButtonElement>,item:IntentMenuItem,child=false){const list=(child?children:items).filter(i=>!i.disabled);if(!list.length)return;const i=list.findIndex(x=>x.id===item.id);if(["ArrowDown","ArrowUp","Home","End"].includes(e.key)){e.preventDefault();cancel();const next=e.key==="Home"?list[0]:e.key==="End"?list.at(-1):list[(i+(e.key==="ArrowDown"?1:-1)+list.length)%list.length];if(next){if(child){setChildFocus(next.id);childRows.current.get(next.id)?.focus()}else{setFocused(next.id);rows.current.get(next.id)?.focus()}}}else if(!child&&e.key==="ArrowRight"&&item.children?.length){e.preventDefault();activate(item,true)}else if(child&&(e.key==="ArrowLeft"||e.key==="Escape")){e.preventDefault();e.stopPropagation();back()}else if(!child&&e.key==="Escape"&&active){e.preventDefault();e.stopPropagation();setActive(null);cancel()}}
 const row=(item:IntentMenuItem,child=false)=><button key={item.id} ref={el=>{const map=child?childRows.current:rows.current;if(el)map.set(item.id,el);else map.delete(item.id)}} type="button" role="menuitem" className="pc-menu-row" data-menu-item={item.id} data-child={child} data-separator={item.separatorBefore||undefined} disabled={item.disabled} tabIndex={(child?childFocus:focused)===item.id?0:-1} aria-haspopup={!child&&item.children?.length?"menu":undefined} aria-expanded={!child&&item.children?.length?active===item.id:undefined} aria-controls={!child&&active===item.id?uid+"-child":undefined} onFocus={()=>{if(child)setChildFocus(item.id);else setFocused(item.id)}} onPointerEnter={e=>{if(!child)enter(e,item);else cancel()}} onKeyDown={e=>keys(e,item,child)} onClick={()=>action(item,child)}>{item.icon&&<span className="pc-menu-icon">{item.icon}</span>}<span className="pc-menu-label">{item.label}</span>{!child&&item.children?.length?<Mark name="chevron"/>:item.shortcut?<kbd>{item.shortcut}</kbd>:null}</button>;
 return <div ref={root} className={"pc-root pc-intent-menu "+className} style={style} data-compact={compact} data-active={parent?.id??""} data-pending={pending??""} onPointerLeave={()=>{cancel();origin.current=null}} onPointerMove={e=>{const target=(e.target as HTMLElement).closest<HTMLElement>("[data-menu-item]");if(target?.dataset.child==="false"&&target.dataset.menuItem===active)origin.current={x:e.clientX,y:e.clientY}}}>
  <div ref={primary} className="pc-menu-panel pc-menu-primary" role="menu" aria-label={label} hidden={compact&&!!parent}>{items.map(item=>row(item))}</div>
  {parent&&<motion.div ref={sub} id={uid+"-child"} role="menu" aria-label={parent.label} className="pc-menu-panel pc-menu-child" initial={false} animate={{y:compact?0:top,opacity:1}} transition={still?{duration:0}:settle} onPointerEnter={cancel}>
   {compact&&<button type="button" className="pc-menu-back" onClick={back}><Mark name="back"/>{parent.label}</button>}
   {children.map(item=>row(item,true))}
  </motion.div>}
 </div>
}

export type LinkPreviewData={title:string;description?:string;site?:string;image?:{src:string;alt:string};visual?:ReactNode};
export type InlineLinkPreviewProps=Styled&{href:string;children:ReactNode;preview:LinkPreviewData;target?:"_self"|"_blank";boundaryRef?:RefObject<HTMLElement|null>;openDelay?:number};
/** Caller-supplied metadata, native anchor navigation; no automatic metadata retrieval. */
export function InlineLinkPreview({href,children,preview,target,boundaryRef,openDelay=180,className="",style}:InlineLinkPreviewProps){
 const id=useId(),anchor=useRef<HTMLAnchorElement>(null),card=useRef<HTMLDivElement>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null),still=useReducedMotion();
 const [open,setOpen]=useState(false),[position,setPosition]=useState<{x:number;y:number;width:number;side:"above"|"below"}|null>(null);
 const cancel=()=>{if(timer.current!==null)clearTimeout(timer.current);timer.current=null};
 const show=(delay:number)=>{cancel();if(delay)timer.current=setTimeout(()=>{timer.current=null;setOpen(true)},delay);else setOpen(true)};
 const hide=(delay=140)=>{cancel();timer.current=setTimeout(()=>{timer.current=null;setOpen(false);setPosition(null)},delay)};
 useEffect(()=>()=>{if(timer.current!==null)clearTimeout(timer.current)},[]);
 useLayoutEffect(()=>{if(!open)return;const el=anchor.current,panel=card.current;if(!el||!panel)return;let frame=0;
  const measure=()=>{frame=0;const a=el.getBoundingClientRect(),b=boundaryRef?.current?.getBoundingClientRect(),left=Math.max(8,(b?.left??0)+8),right=Math.min(innerWidth-8,(b?.right??innerWidth)-8),top=Math.max(8,(b?.top??0)+8),bottom=Math.min(innerHeight-8,(b?.bottom??innerHeight)-8);
   if(a.bottom<top||a.top>bottom||a.right<left||a.left>right){setOpen(false);setPosition(null);return}
   const width=Math.max(1,Math.min(254,right-left));panel.style.width=width+"px";const h=panel.offsetHeight,gap=8;
   const side=a.top-top>=h+gap||a.top-top>bottom-a.bottom?"above":"below";
   const x=Math.max(left,Math.min((a.left+a.right-width)/2,right-width)),y=Math.max(top,Math.min(side==="above"?a.top-gap-h:a.bottom+gap,bottom-h));
   setPosition(old=>old&&old.x===x&&old.y===y&&old.width===width&&old.side===side?old:{x,y,width,side})
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(measure)};
  const escape=(e:KeyboardEvent)=>{if(e.key==="Escape"){cancel();setOpen(false);setPosition(null)}};
  const outside=(e:PointerEvent)=>{if(!el.contains(e.target as Node)&&!panel.contains(e.target as Node)){cancel();setOpen(false);setPosition(null)}};
  measure();const ro=new ResizeObserver(schedule);ro.observe(el);ro.observe(panel);if(boundaryRef?.current)ro.observe(boundaryRef.current);
  window.addEventListener("resize",schedule);window.addEventListener("scroll",schedule,true);document.addEventListener("keydown",escape);document.addEventListener("pointerdown",outside);
  return()=>{ro.disconnect();cancelAnimationFrame(frame);window.removeEventListener("resize",schedule);window.removeEventListener("scroll",schedule,true);document.removeEventListener("keydown",escape);document.removeEventListener("pointerdown",outside)}
 },[open,boundaryRef]);
 const label=preview.site??(()=>{try{return new URL(href).hostname}catch{return href}})();
 return <span className={"pc-inline-link "+className} style={style}><a ref={anchor} href={href} target={target} rel={target==="_blank"?"noopener noreferrer":undefined} aria-describedby={id} data-preview-open={open} onPointerEnter={e=>{if(e.pointerType!=="touch")show(openDelay)}} onPointerLeave={()=>{if(document.activeElement!==anchor.current)hide()}} onFocus={()=>show(0)} onBlur={()=>hide(0)}>{children}</a><span id={id} className="pc-sr">{preview.title}{preview.description?". "+preview.description:""}</span>
 {typeof document!=="undefined"&&createPortal(<AnimatePresence>{open&&<motion.div key="preview" ref={card} className="pc-root pc-link-card" data-inline-preview="" data-side={position?.side??"above"} aria-hidden="true" initial={{opacity:0,scale:.985}} animate={{opacity:position?1:0,scale:position?1:.985}} exit={{opacity:0,scale:.985,pointerEvents:"none"}} transition={still?{duration:0}:{duration:.16,ease:[.2,.8,.2,1]}} style={{...style,left:position?.x??0,top:position?.y??0,width:position?.width??254,visibility:position?"visible":"hidden"}} onPointerEnter={cancel} onPointerLeave={()=>{if(document.activeElement!==anchor.current)hide()}}>
  {(preview.image||preview.visual)&&<div className="pc-preview-visual">{preview.image?<img src={preview.image.src} alt={preview.image.alt} decoding="async"/>:preview.visual}</div>}
  <div className="pc-preview-body"><div className="pc-preview-domain"><span>{label}</span><Mark name="arrow"/></div><div className="pc-preview-title">{preview.title}</div>{preview.description&&<p>{preview.description}</p>}</div>
 </motion.div>}</AnimatePresence>,document.body)}</span>
}
