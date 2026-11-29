"use client";

import {useSyncExternalStore} from "react";
import type {CSSProperties} from "react";
import "./spring-marker.css";

export type MarkerPoint = {x:number;y:number};
export type MarkerShape = "bloom" | "diamond" | "pill" | "flag" | "circle";

export interface SpringMarkerProps {
  from:MarkerPoint;
  to:MarkerPoint;
  progress:number;
  size?:number;
  color?:string;
  reduced?:boolean;
  className?:string;
  shape?:MarkerShape;
  theme?:"dark" | "light";
}

const unit=(v:number)=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const ease=(v:number)=>{const t=unit(v);return t*t*(3-2*t)};
const motionQuery="(prefers-reduced-motion: reduce)";
const subscribe=(update:()=>void)=>{
  const query=window.matchMedia(motionQuery);
  query.addEventListener("change",update);
  return ()=>query.removeEventListener("change",update);
};
const motionPreference=()=>window.matchMedia(motionQuery).matches;
const serverMotionPreference=()=>false;

const tau=Math.PI*2;
const samples=40;
const orbit=Array.from({length:samples},(_,i)=>i*tau/samples);
const pennant=[{x:-18,y:-16},{x:6,y:-16},{x:22,y:0},{x:6,y:16},{x:-18,y:16},{x:-10,y:0}];
const cross=(a:MarkerPoint,b:MarkerPoint)=>a.x*b.y-a.y*b.x;

function flagRadius(angle:number) {
  const ray={x:Math.cos(angle),y:Math.sin(angle)};
  let nearest=Infinity;
  for(let i=0;i<pennant.length;i++){
    const a=pennant[i],b=pennant[(i+1)%pennant.length];
    const edge={x:b.x-a.x,y:b.y-a.y},denominator=cross(ray,edge);
    if(Math.abs(denominator)<1e-6)continue;
    const segment=cross(a,ray)/denominator,distance=cross(a,edge)/denominator;
    if(segment>=0&&segment<=1&&distance>=0)nearest=Math.min(nearest,distance);
  }
  return Number.isFinite(nearest)?nearest:16;
}

function capsuleRadius(angle:number,halfLength:number,radius:number){
  const x=Math.abs(Math.cos(angle)),y=Math.abs(Math.sin(angle));
  const side=y>1e-6?radius/y:Infinity;
  if(side*x<=halfLength)return side;
  return halfLength*x+Math.sqrt(Math.max(0,radius*radius-halfLength*halfLength*y*y));
}

function radiusOf(shape:MarkerShape,angle:number,heading:number){
  switch(shape){
    case "pill":return capsuleRadius(angle-heading,9,13);
    case "flag":return flagRadius(angle-heading);
    case "diamond":{
      const x=Math.abs(Math.cos(angle)),y=Math.abs(Math.sin(angle)),power=1.13;
      return 22/(x**power+y**power)**(1/power);
    }
    case "bloom":return 11.8+10.2*((1+Math.cos(4*angle))/2)**1.75;
    case "circle":return 18;
  }
}

const cord=(n:number)=>n.toFixed(2);
const pair=(point:MarkerPoint)=>cord(point.x)+","+cord(point.y);

function closeSpline(points:MarkerPoint[]){
  const n=points.length,curvature=.58/6;
  return "M"+pair(points[0])+points.map((a,i)=>{
    const before=points[(i+n-1)%n],b=points[(i+1)%n],after=points[(i+2)%n];
    const c1={x:a.x+(b.x-before.x)*curvature,y:a.y+(b.y-before.y)*curvature};
    const c2={x:b.x-(after.x-a.x)*curvature,y:b.y-(after.y-a.y)*curvature};
    return "C"+pair(c1)+" "+pair(c2)+" "+pair(b);
  }).join("")+"Z";
}

/** Actual SVG outline: matched polar samples interpolate with no icon swaps. */
export function springMarkerContour(shape:MarkerShape,progress:number,heading=0,reduced=false){
  const t=unit(progress);
  const stretch=reduced?0:ease((t-.03)/.32);
  const land=reduced?(t<.58?0:1):ease((t-.34)/.46);
  const settle=unit((t-.66)/.34);
  const breathe=reduced?1:1+.17*Math.sin(tau*settle)*(1-settle)**2;
  return closeSpline(orbit.map(angle=>{
    const moving=capsuleRadius(angle-heading,11,11);
    const radius=mix(mix(18,moving,stretch),radiusOf(shape,angle,heading),land)*breathe;
    return {x:24+Math.cos(angle)*radius,y:24+Math.sin(angle)*radius};
  }));
}

/** Legacy pose helper retained for callers with their own marker renderer. */
export function springMarkerPose(from:MarkerPoint,to:MarkerPoint,progress:number,size=12,reduced=false){
 const t=unit(progress);if(reduced)return {...(t<.58?from:to),scaleX:1,scaleY:1,radius:50};
 const fall=unit(t/.58),rebound=unit((t-.58)/.42);
 const scaleY=1-.76*Math.sin(Math.PI*ease((t-.45)/.26));
 const lift=9*Math.sin(Math.PI*ease(rebound));
 return {x:mix(from.x,to.x,ease(fall)),y:mix(from.y,to.y,fall**2)-lift+size*(1-scaleY)/2,scaleY,scaleX:1+(1-scaleY)*.85,radius:50-30*ease((1-scaleY)/.76)}
}

function springTravel(progress:number,reduced:boolean){
  if(reduced)return progress<.58?0:1;
  if(progress<=.67)return ease(progress/.67);
  const t=unit((progress-.67)/.33);
  return 1+.16*Math.sin(tau*t)*(1-t)**3;
}

export function SpringMarker({
  from,to,progress,size=12,color,reduced=false,className="",shape="bloom",theme="light",
}:SpringMarkerProps){
  const prefersReducedMotion=useSyncExternalStore(subscribe,motionPreference,serverMotionPreference);
  const staticMotion=reduced||prefersReducedMotion,t=unit(progress);
  const travel=springTravel(t,staticMotion);
  const x=mix(from.x,to.x,travel),y=mix(from.y,to.y,travel);
  const heading=Math.atan2(to.y-from.y,to.x-from.x);
  return <span
    className={"q-spring-marker "+className}
    data-theme={theme}
    data-shape={shape}
    aria-hidden="true"
    style={{"--marker-x":x+"px","--marker-y":y+"px","--marker-size":size+"px","--marker-color":color} as CSSProperties}
  ><svg viewBox="0 0 48 48" focusable="false"><path d={springMarkerContour(shape,t,heading,staticMotion)}/></svg></span>;
}
