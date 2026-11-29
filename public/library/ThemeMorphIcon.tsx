import {useId} from "react";
import type {CSSProperties} from "react";
import "./theme-morph-icon.css";

export type ThemeMorphIconProps={
 /** Omit mode to follow a data-gallery-theme or data-theme ancestor. */
 mode?:"light"|"dark";
 size?:number;
 className?:string;
 style?:CSSProperties;
};

/** One continuously deforming glyph. The mask reveals the crescent,
 * while the surrounding rays retract into the disk. No icon replacement. */
export function ThemeMorphIcon({mode,size=24,className="",style}:ThemeMorphIconProps){
 const mask=useId().replace(/:/g,"_")+"-crescent";
 return <svg className={"q-theme-morph "+className} data-theme-morph={mode??"auto"} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={style}>
  <defs><mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24" style={{maskType:"luminance"}}><rect width="24" height="24" fill="white"/><circle className="q-theme-cut" cx="25" cy="-1" r="8.5" fill="black"/></mask></defs>
  <g className="q-theme-body">
   <circle className="q-theme-disc" cx="12" cy="12" r="5.3" fill="currentColor" mask={"url(#"+mask+")"}/>
   <g className="q-theme-rays" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round">
    {Array.from({length:8},(_,i)=><path key={i} d="M12 1.8v2.3" transform={"rotate("+i*45+" 12 12)"}/>)}
   </g>
  </g>
 </svg>
}
