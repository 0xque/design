import type {ReactNode} from "react";
export default function GalleryTile({name,children,source,className="",actions}:{name:string;children:ReactNode;source?:string;className?:string;actions?:ReactNode}){
 return <article className={"gallery-tile "+className}><div className="gallery-stage">{children}</div><footer className="gallery-caption"><h2>{name}</h2><div className="gallery-caption-actions">{actions}{source&&<a href={source} download title={"Download "+name+" source"} aria-label={"Download "+name+" source"}><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 4-4 4 4 4m6-8 4 4-4 4M9 3 7 13"/></svg></a>}</div></footer></article>
}
