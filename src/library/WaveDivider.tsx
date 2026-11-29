import type {CSSProperties} from "react";
import "./wave-divider.css";
export function WaveDivider({fill="var(--color-surface-canvas)",tint="var(--color-brand-primary)",edge="bottom",paused=false,duration=15}:{fill?:string;tint?:string;edge?:"top"|"bottom";paused?:boolean;duration?:number}){
 return <div className="q-wave" data-edge={edge} data-paused={paused||undefined} aria-hidden="true" style={{"--q-wave-fill":fill,"--q-wave-tint":tint,"--q-wave-duration":Math.max(1,duration)+"s"} as CSSProperties}><span/><span/></div>
}
