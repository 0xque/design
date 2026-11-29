"use client";
import {useRef,useEffect} from "react";
import type {CSSProperties,PointerEvent} from "react";
import "./foil-wordmark.css";
export interface FoilWordmarkProps {text:string;className?:string;style?:CSSProperties;fontFamily?:string;weight?:number;ink?:string;shade?:string;highlight?:string;}
/** Pointer-local metallic highlight, based on the REPRO endmark. */
export function FoilWordmark({text,className="",style,fontFamily='"Bodoni Moda", Didot, "Bodoni MT", Georgia, serif',weight=520,ink="#29271f",shade="#514c3d",highlight="224 180 87"}:FoilWordmarkProps){
 const ref=useRef<HTMLSpanElement>(null),frame=useRef(0),point=useRef({x:0,y:0});
 function clear(){if(frame.current)cancelAnimationFrame(frame.current);frame.current=0;ref.current?.removeAttribute("data-foil")}
 useEffect(()=>{const m=matchMedia("(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference) and (forced-colors:none)");m.addEventListener("change",clear);window.addEventListener("blur",clear);return()=>{m.removeEventListener("change",clear);window.removeEventListener("blur",clear);clear()}},[]);
 function move(e:PointerEvent<HTMLSpanElement>){if(e.pointerType!=="mouse"||!matchMedia("(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference) and (forced-colors:none)").matches)return;point.current={x:e.clientX,y:e.clientY};if(frame.current)return;frame.current=requestAnimationFrame(()=>{frame.current=0;const el=ref.current;if(!el)return;const b=el.getBoundingClientRect();const clamp=(n:number)=>Math.min(100,Math.max(0,n*100));el.style.setProperty("--foil-x",clamp((point.current.x-b.left)/Math.max(b.width,1))+"%");el.style.setProperty("--foil-y",clamp((point.current.y-b.top)/Math.max(b.height,1))+"%");el.setAttribute("data-foil","")})}
 return <span ref={ref} className={"q-foil "+className} style={{fontFamily,fontWeight:weight,"--foil-ink":ink,"--foil-shade":shade,"--foil-highlight":highlight,...style} as CSSProperties} onPointerMove={move} onPointerLeave={clear} onPointerCancel={clear}>{text}</span>
}
