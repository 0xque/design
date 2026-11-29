"use client";
import {useState} from "react";
import {Brightness, WheelInput, ExclusionTabs, CopyPaste, HoldConfirm, CommandMenu} from "../library/SelectedCraftStudies";
import {Icon} from "../library/Icon";
import "./selected-craft-gallery.css";
export function BrightnessDemo(){const [value,setValue]=useState(65);return <div className="sc-gallery-stage"><Brightness value={value} onValueChange={setValue}/></div>}
export function WheelInputDemo(){const [value,setValue]=useState({year:2024,month:4,day:16});return <div className="sc-gallery-stage"><WheelInput value={value} onValueChange={setValue}/></div>}
const tabs=[{id:"overview",label:"Overview",content:"Four notebooks in your collection."},{id:"research",label:"Research",content:"Two notebooks with field notes."},{id:"updates",label:"Updates",content:"One update since your last visit."},{id:"archive",label:"Archive",content:"Three notebooks filed for later."}];
export function ExclusionTabsDemo(){const [value,setValue]=useState("overview");return <div className="sc-gallery-stage"><ExclusionTabs items={tabs} value={value} onValueChange={setValue}/></div>}
const swatches=[{name:"Sky",color:"var(--color-brand-primary)"},{name:"Rose",color:"var(--color-brand-secondary)"},{name:"Amber",color:"var(--color-data-tertiary)"},{name:"Mint",color:"var(--color-status-success)"}];
export function CopyPasteDemo(){return <div className="sc-gallery-stage"><CopyPaste swatches={swatches}/></div>}
export function HoldConfirmDemo(){const [count,setCount]=useState(0);return <div className="sc-gallery-stage" data-confirmations={count}><HoldConfirm onConfirm={()=>setCount(n=>n+1)}/></div>}
const commands=[{id:"dashboard",label:"Open dashboard",icon:<Icon name="computers"/>},{id:"find",label:"Find an experiment",icon:<Icon name="projects"/>},{id:"note",label:"Create a new note",icon:<Icon name="docs"/>},{id:"saved",label:"View saved items",icon:<Icon name="review"/>},{id:"settings",label:"Open settings",icon:<Icon name="settings"/>}];
export function CommandMenuDemo(){const [selected,setSelected]=useState("");return <div className="sc-gallery-stage" data-command={selected}><CommandMenu items={commands} onSelect={item=>setSelected(item.id)}/></div>}
