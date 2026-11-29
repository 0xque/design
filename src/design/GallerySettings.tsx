import type {ReactNode} from "react";
export default function GallerySettings({children,label="Component settings"}:{children:ReactNode;label?:string}){
 return <details className="gallery-settings"><summary aria-label={label} title={label}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12M5 2v4m6 0v4m-6 0v4"/></svg></summary><div className="gallery-options">{children}</div></details>
}
