"use client";
import {useRef} from "react";
import type {CSSProperties,PointerEvent} from "react";
import "./spring-marker.css";
export type MarkerPoint={x:number;y:number};
export interface SpringMarkerProps{from:MarkerPoint;to:MarkerPoint;progress:number;size?:number;color?:string;reduced?:boolean;className?:string}
const unit=(v:number)=>Math.max(0,Math.min(1,v));
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const ease=(v:number)=>{const t=unit(v);return t*t*(3-2*t)};
/** Scroll-scrubbable pose adapted from REPRO's section-marker motion. */
export function springMarkerPose(from:MarkerPoint,to:MarkerPoint,progress:number,size=12,reduced=false){
 const t=unit(progress);if(reduced)return {...(t<.58?from:to),scaleX:1,scaleY:1,radius:50};
 const fall=unit(t/.58),rebound=unit((t-.58)/.42);
 const scaleY=1-.76*Math.sin(Math.PI*ease((t-.45)/.26));
 const lift=9*Math.sin(Math.PI*ease(rebound));
 return {x:mix(from.x,to.x,ease(fall)),y:mix(from.y,to.y,fall**2)-lift+size*(1-scaleY)/2,scaleY,scaleX:1+(1-scaleY)*.85,radius:50-30*ease((1-scaleY)/.76)}
}
export function SpringMarker({from,to,progress,size=12,color="#a16d17",reduced=false,className=""}:SpringMarkerProps){
 const pose=springMarkerPose(from,to,progress,size,reduced),ref=useRef<HTMLSpanElement>(null);
 function enter(e:PointerEvent<HTMLSpanElement>){if(e.pointerType!=="mouse")return;const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty("--marker-direction",e.clientX<r.left+r.width/2?"-1":"1")}
 return <span className={"q-spring-marker "+className} aria-hidden="true" ref={ref} style={{"--marker-x":pose.x+"px","--marker-y":pose.y+"px","--marker-size":size+"px","--marker-color":color,"--marker-radius":pose.radius+"%","--marker-scale-x":pose.scaleX,"--marker-scale-y":pose.scaleY} as CSSProperties} onPointerEnter={enter}><i/></span>
}
