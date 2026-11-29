"use client";

import {useEffect, useId, useLayoutEffect, useRef, useState} from "react";
import type {CSSProperties, ReactNode} from "react";
import {Icon} from "./Icon";
import {motion,useReducedMotion} from "motion/react";
import "./selected-craft-studies.css";

type Styled = {className?: string; style?: CSSProperties};
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export type BrightnessProps = Styled & {value: number; onValueChange: (value: number) => void; children?: ReactNode};
export function Brightness({value, onValueChange, children, className = "", style}: BrightnessProps) {
  const gesture = useRef<{x: number; y: number} | null>(null);
  const amount = clamp(value, 0, 100);
  const adjust = (delta: number) => onValueChange(clamp(Math.round((amount + delta) * 10) / 10, 0, 100));
  return <div className={"sc-root sc-brightness " + className} style={style}>
    <div className="sc-light-preview" style={{filter: `brightness(${amount / 100})`}} aria-label="Brightness preview">{children ?? <><Icon name="today"/><span>Studio light</span><div className="sc-light-bars"><i/><i/><i/></div></>}</div>
    <div className="sc-reading"><span>Brightness</span><output>{amount.toFixed(1)}%</output></div>
    <div className="sc-precision" role="slider" tabIndex={0} aria-label="Brightness" aria-valuemin={0} aria-valuemax={100} aria-valuenow={amount} aria-valuetext={`${amount.toFixed(1)} percent`} onKeyDown={event => {
      if (event.key === "Home" || event.key === "End") {event.preventDefault(); onValueChange(event.key === "Home" ? 0 : 100);}
      if (["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp"].includes(event.key)) {event.preventDefault(); adjust((["ArrowLeft", "ArrowDown"].includes(event.key) ? -1 : 1) * (event.shiftKey ? .1 : 1));}
    }} onPointerDown={event => {if (event.button !== 0) return; event.currentTarget.focus(); event.currentTarget.setPointerCapture(event.pointerId); gesture.current = {x: event.clientX, y: event.clientY};}}
      onPointerMove={event => {const previous = gesture.current; if (!previous || !event.currentTarget.hasPointerCapture(event.pointerId)) return; const delta = event.clientX - previous.x; if (Math.abs(delta) < 4) return; adjust(Math.trunc(delta / 4) * (event.shiftKey || Math.abs(event.clientY - previous.y) > 36 ? .1 : 1)); gesture.current = {...previous, x: event.clientX - delta % 4};}}
      onPointerUp={event => {if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);}} onLostPointerCapture={() => {gesture.current = null;}}>
      {Array.from({length: 41}, (_, index) => <i key={index} data-major={index % 5 === 0}/>)}<b style={{left: `${amount}%`}}/>
    </div>
    <div className="sc-actions"><button type="button" aria-label="Decrease brightness" onClick={() => adjust(-1)}>−</button><span>Shift for precision</span><button type="button" aria-label="Increase brightness" onClick={() => adjust(1)}>+</button></div>
  </div>;
}

function WheelColumn({label, options, value, onChange}: {label: string; options: readonly string[]; value: number; onChange: (value: number) => void}) {
  const id = useId(), column = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {if (column.current && Math.round(column.current.scrollTop / 36) !== value) column.current.scrollTop = value * 36;}, [value]);
  function select(index: number) {if (column.current) column.current.scrollTop = index * 36; onChange(index);}
  return <div className="sc-wheel-column"><span aria-hidden="true">{label}</span><div ref={column} className="sc-wheel-options" data-lenis-prevent role="listbox" aria-label={label} tabIndex={0} aria-activedescendant={`${id}-${value}`} onKeyDown={event => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault(); select(event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : clamp(value + (event.key === "ArrowDown" ? 1 : -1), 0, options.length - 1));
  }} onScroll={event => {const next = clamp(Math.round(event.currentTarget.scrollTop / 36), 0, options.length - 1); if (next !== value) onChange(next);}}>
    {options.map((option, index) => <div key={option} id={`${id}-${index}`} role="option" aria-selected={index === value} onClick={() => select(index)}>{option}</div>)}
  </div></div>;
}
const months = Array.from({length: 12}, (_, index) => new Intl.DateTimeFormat("en", {month: "long", timeZone: "UTC"}).format(Date.UTC(2024, index)));
export type WheelDate = {year: number; month: number; day: number};
export type WheelInputProps = Styled & {value: WheelDate; onValueChange: (value: WheelDate) => void; minYear?: number; maxYear?: number};
export function WheelInput({value, onValueChange, minYear = 2010, maxYear = 2030, className = "", style}: WheelInputProps) {
  const year = clamp(value.year, minYear, Math.max(minYear, maxYear)), month = clamp(value.month, 1, 12);
  const dayCount = new Date(Date.UTC(year, month, 0)).getUTCDate(), day = clamp(value.day, 1, dayCount);
  function change(next: WheelDate) {onValueChange({...next, day: Math.min(next.day, new Date(Date.UTC(next.year, next.month, 0)).getUTCDate())});}
  return <div className={"sc-root sc-date " + className} style={style}><div className="sc-date-columns">
    <WheelColumn label="Month" options={months} value={month - 1} onChange={index => change({year, month: index + 1, day})}/>
    <WheelColumn label="Day" options={Array.from({length: dayCount}, (_, index) => String(index + 1))} value={day - 1} onChange={index => change({year, month, day: index + 1})}/>
    <WheelColumn label="Year" options={Array.from({length: Math.max(minYear, maxYear) - minYear + 1}, (_, index) => String(minYear + index))} value={year - minYear} onChange={index => change({year: minYear + index, month, day})}/>
  </div><output>{months[month - 1]} {day}, {year}</output></div>;
}

export type ExclusionTab = {id:string;label:string;content?:ReactNode};
export type ExclusionTabsProps=Styled&{items:readonly ExclusionTab[];value:string;onValueChange:(value:string)=>void;label?:string;showPanel?:boolean};
export function ExclusionTabs({items,value,onValueChange,label="Workspace views",showPanel=true,className="",style}:ExclusionTabsProps){
 const id=useId(),track=useRef<HTMLDivElement>(null),buttons=useRef<(HTMLButtonElement|null)[]>([]),active=Math.max(0,items.findIndex(item=>item.id===value)),still=useReducedMotion(),[pose,setPose]=useState({left:0,width:0});
 useLayoutEffect(()=>{const el=track.current;if(!el)return;const measure=()=>{const b=buttons.current[active];if(b)setPose({left:b.offsetLeft,width:b.offsetWidth})};measure();const ro=new ResizeObserver(measure);ro.observe(el);buttons.current.forEach(b=>{if(b)ro.observe(b)});return()=>ro.disconnect()},[active,items]);
 return <div className={"sc-root sc-tabs "+className} style={style}><div className="sc-tab-scroll"><div ref={track} role="tablist" aria-label={label} className="sc-tab-track">
 {pose.width>0&&<motion.i className="sc-tab-mask" aria-hidden="true" initial={false} animate={{left:pose.left,width:pose.width}} transition={still?{duration:0}:{type:"spring",stiffness:420,damping:35,mass:.75}}/>}
 {items.map((item,index)=><button type="button" key={item.id} role="tab" id={id+"-tab-"+index} aria-controls={id+"-panel"} aria-selected={index===active} tabIndex={index===active?0:-1} ref={node=>{buttons.current[index]=node}} onClick={()=>onValueChange(item.id)} onKeyDown={e=>{if(!["ArrowRight","ArrowLeft","Home","End"].includes(e.key))return;e.preventDefault();const next=e.key==="Home"?0:e.key==="End"?items.length-1:(index+(e.key==="ArrowRight"?1:-1)+items.length)%items.length;if(items[next]){onValueChange(items[next].id);buttons.current[next]?.focus()}}}><span>{item.label}</span></button>)}
 </div></div>{items[active]&&<div className={showPanel?"sc-tab-panel":"sc-tab-panel sc-tab-panel-sr"} role="tabpanel" id={id+"-panel"} aria-labelledby={id+"-tab-"+active} tabIndex={showPanel?0:-1}>{items[active].content}</div>}</div>
}

export type CraftSwatch = {name: string; color: string};
export type CopyPasteProps = Styled & {swatches: readonly CraftSwatch[]; onPaste?: (swatch: CraftSwatch) => void};
export function CopyPaste({swatches, onPaste, className = "", style}: CopyPasteProps) {
  const [active, setActive] = useState(0), [copied, setCopied] = useState<CraftSwatch | null>(null), [pasted, setPasted] = useState<CraftSwatch[]>([]), [status, setStatus] = useState("");
  function copy() {const swatch = swatches[active]; if (!swatch) return; setCopied(swatch); setStatus(`${swatch.name} copied to local palette`);}
  function paste(swatch = copied) {if (!swatch) return; setPasted(items => [...items.slice(-5), swatch]); setStatus(`${swatch.name} pasted`); onPaste?.(swatch);}
  return <div className={"sc-root sc-copy " + className} style={style} onCopy={event => {const swatch = swatches[active]; if (!swatch) return; event.preventDefault(); event.clipboardData.setData("text/plain", swatch.name); copy();}} onPaste={event => {const text = event.clipboardData.getData("text/plain"); const swatch = swatches.find(item => item.name === text); if (swatch) {event.preventDefault(); paste(swatch);}}}>
    <div className="sc-swatches" role="group" aria-label="Swatches">{swatches.map((swatch, index) => <button type="button" key={swatch.name} aria-label={swatch.name} aria-pressed={active === index} style={{background: swatch.color}} onClick={() => setActive(index)}>{active === index && <Icon name="check"/>}</button>)}</div>
    <div className="sc-actions"><button type="button" onClick={copy} disabled={!swatches.length}>Copy</button><button type="button" onClick={() => paste()} disabled={!copied}>Paste</button></div>
    <div className="sc-paste-canvas" tabIndex={0} aria-label="Swatch canvas">{pasted.length ? pasted.map((swatch, index) => <i key={index} style={{background: swatch.color}} aria-label={swatch.name}/>) : <span>Pasted swatches appear here</span>}</div><output role="status">{status}</output>
  </div>;
}

export type HoldConfirmProps = Styled & {onConfirm: () => void; duration?: number; label?: string};
export function HoldConfirm({onConfirm, duration = 850, label = "Hold Enter to confirm", className = "", style}: HoldConfirmProps) {
  const [phase, setPhase] = useState<"idle" | "holding" | "confirmed">("idle"), pending = useRef<ReturnType<typeof setTimeout> | null>(null), pointerHold = useRef(false);
  function stop() {if (pending.current !== null) clearTimeout(pending.current); pending.current = null; setPhase(current => current === "holding" ? "idle" : current);}
  function start() {if (phase === "confirmed" || pending.current !== null) return; setPhase("holding"); pending.current = setTimeout(() => {pending.current = null; setPhase("confirmed"); onConfirm();}, duration);}
  useEffect(() => {const cancel = () => stop(); window.addEventListener("blur", cancel); document.addEventListener("visibilitychange", cancel); return () => {if (pending.current !== null) clearTimeout(pending.current); window.removeEventListener("blur", cancel); document.removeEventListener("visibilitychange", cancel);};}, []);
  return <div className={"sc-root sc-hold " + className} style={style}><button type="button" className="sc-hold-button" data-phase={phase} aria-label={phase === "confirmed" ? "Reset confirmation" : label} onPointerDown={event => {if (event.button !== 0) return; pointerHold.current = phase !== "confirmed"; if (phase === "confirmed") return; event.currentTarget.setPointerCapture(event.pointerId); start();}} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop} onBlur={stop} onKeyDown={event => {if ((event.key === "Enter" || event.key === " ") && (phase !== "confirmed" || event.repeat)) {event.preventDefault(); start();}}} onKeyUp={event => {if (event.key === "Enter" || event.key === " ") stop();}} onClick={event => {if (phase === "confirmed" && (event.detail === 0 || !pointerHold.current)) setPhase("idle");}}>
    <i aria-hidden="true" style={{transitionDuration: phase === "holding" ? `${duration}ms` : undefined}}/><span>{phase === "confirmed" ? <><Icon name="check"/> Confirmed</> : <><kbd>↵</kbd>{label}</>}</span>
  </button><output role="status">{phase === "confirmed" ? "Press to reset" : "Keep pressing until the bar fills"}</output></div>;
}

export type CraftCommand = {id: string; label: string; icon?: ReactNode};
export type CommandMenuProps = Styled & {items: readonly CraftCommand[]; onSelect: (item: CraftCommand) => void};
export function CommandMenu({items, onSelect, className = "", style}: CommandMenuProps) {
  const id = useId(), dialog = useRef<HTMLDialogElement>(null), search = useRef<HTMLInputElement>(null), trigger = useRef<HTMLButtonElement>(null);
  const [query, setQuery] = useState(""), [active, setActive] = useState(0), [result, setResult] = useState("");
  const matches = items.filter(item => item.label.toLocaleLowerCase().includes(query.toLocaleLowerCase())), selected = matches[active] ?? matches[0];
  function show() {if (dialog.current?.open) return; setQuery(""); setActive(0); dialog.current?.showModal(); search.current?.focus();}
  function choose(item: CraftCommand) {setResult(item.label); dialog.current?.close(); onSelect(item);}
  return <div className={"sc-root sc-command " + className} style={style} onKeyDown={event => {if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {event.preventDefault(); show();}}}>
    <button type="button" ref={trigger} className="sc-command-trigger" onClick={show}><Icon name="tools"/>Open command menu<kbd>⌘ K</kbd></button><output role="status">{result ? `Ran: ${result}` : ""}</output>
    <dialog ref={dialog} className="sc-command-dialog" aria-label="Command menu" onClose={() => trigger.current?.focus()} onClick={event => {if (event.target === event.currentTarget) {const rect = event.currentTarget.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.current?.close();}}}>
      <div className="sc-command-search"><input ref={search} aria-label="Search commands" placeholder="Search commands…" value={query} role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls={`${id}-options`} aria-activedescendant={selected ? `${id}-${selected.id}` : undefined} onChange={event => {setQuery(event.target.value); setActive(0);}} onKeyDown={event => {
        if (event.nativeEvent.isComposing || !["ArrowDown", "ArrowUp", "Enter"].includes(event.key)) return;
        event.preventDefault(); if (!matches.length) return;
        if (event.key === "Enter") {if (selected) choose(selected);} else setActive((active + (event.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length);
      }}/><button type="button" aria-label="Close command menu" onClick={() => dialog.current?.close()}>Esc</button></div>
      <div id={`${id}-options`} role="listbox" aria-label="Available commands" className="sc-command-options">{matches.map((item, index) => <div key={item.id} id={`${id}-${item.id}`} role="option" aria-selected={selected?.id === item.id} onPointerMove={() => setActive(index)} onClick={() => choose(item)}>{item.icon}<span>{item.label}</span><Icon name="right"/></div>)}</div>
      {!matches.length && <p className="sc-command-empty">No matching commands.</p>}
    </dialog>
  </div>;
}
