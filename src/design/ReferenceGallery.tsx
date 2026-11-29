"use client";
import {useState} from "react";
import {SpatialTooltip,VanishInput,type SpatialAction} from "../library/ReferenceInteractions";
import "./reference-gallery.css";
const paths={comment:"M20 11.5a8 8 0 0 1-8 8 8.1 8.1 0 0 1-3.2-.7L3 21l1.5-5.5A8 8 0 1 1 20 11.5Z",inbox:"M4 5h16l2 9v5H2v-5Zm-2 9h7l1.5 3h3l1.5-3h7M7 5l2-2h6l2 2",draft:"M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",focus:"M8 3h2m4 0h2M21 8v2m0 4v2M16 21h-2m-4 0H8M3 16v-2m0-4V8M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",share:"M12 15V2m-5 5 5-5 5 5M5 12H3v9h18v-9h-2",menu:"M3 5h13M3 12h18M3 19h13"};
type Name=keyof typeof paths;
const items:SpatialAction[]=( [["comment","Comments"],["inbox","Inbox"],["draft","Draft Mode"],["focus","Focus Mode"],["share","Share"],["menu","Menu"]] as [Name,string][]).map(([id,label])=>({id,label,icon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[id]}/></svg>,notification:id==="inbox"||id==="menu"}));
export function SpatialTooltipDemo(){const [action,setAction]=useState<string>();return <div className="ref-gallery-stage ref-toolbar-stage" data-action={action??""}><SpatialTooltip items={items} onAction={setAction}/></div>}
export function VanishInputDemo(){const [value,setValue]=useState(""),[submitted,setSubmitted]=useState("");return <div className="ref-gallery-stage ref-vanish-stage" data-submitted={submitted}><VanishInput value={value} onValueChange={setValue} onSubmit={setSubmitted}/></div>}
