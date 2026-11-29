"use client";
import {useState} from "react";
import type {ReactNode,CSSProperties} from "react";
import "./file-disclosure.css";
export interface FileDisclosureProps{filename:string;entries?:readonly {path:string;detail?:string}[];changes?:readonly {kind:"before"|"after";text:string}[];command?:string;children?:ReactNode;defaultOpen?:boolean;className?:string;style?:CSSProperties}
export function FileDisclosure({filename,entries=[],changes=[],command,children,defaultOpen=false,className="",style}:FileDisclosureProps){
 const [status,setStatus]=useState<"idle"|"copied"|"failed">("idle");
 async function copy(){if(!command)return;try{await navigator.clipboard.writeText(command);setStatus("copied")}catch{setStatus("failed")}}
 return <details className={"q-file-disclosure "+className} open={defaultOpen||undefined} style={style}><summary><svg viewBox="0 0 20 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M3.5 2.5h8l5 5v14h-13zM11.5 2.5v5h5M6.5 12.5h7m-7 4h7"/></svg><span>{filename}</span><svg className="q-file-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg></summary><div className="q-file-body">{entries.length>0&&<ul>{entries.map(item=><li key={item.path}><code>{item.path}</code>{item.detail&&<small>{item.detail}</small>}</li>)}</ul>}{changes.length>0&&<div className="q-file-diff">{changes.map((change,i)=><code key={i} data-kind={change.kind}>{change.kind==="before"?"− ":"+ "}{change.text}</code>)}</div>}{children}{command&&<div className="q-file-command"><code>{command}</code><button type="button" onClick={copy}>{status==="copied"?"Copied":status==="failed"?"Retry copy":"Copy"}</button></div>}<span role="status" className="q-file-sr">{status==="failed"?"Copy unavailable. Select the command manually.":status==="copied"?"Copied command":""}</span></div></details>
}
