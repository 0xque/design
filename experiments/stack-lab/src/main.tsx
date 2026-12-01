import { useRef,useState } from 'react'
import { createRoot } from 'react-dom/client'
import './main.css'

const demos = [
  {id:'baseline', label:'current', name:'querencia today', hash:'2b348bc', description:'The command menu from main, unchanged.', spec:'native dialog / querencia controls'},
  {id:'experiment', label:'experiment', name:'shadcn / gsap', hash:'local prototype', description:'Same tokens and commands. Different mechanics.', spec:'shadcn radix + cmdk / gsap 3.13'},
]
function Lab() {
  const [theme,setTheme] = useState<'dark'|'light'>('dark')
  const frames = useRef<Array<HTMLIFrameElement|null>>([])
  const showBoth = () => frames.current.forEach(frame => frame?.contentDocument?.querySelector<HTMLButtonElement>('.sc-command-trigger')?.click())
  return <main className="lab">
    <header className="masthead"><div className="wordmark"><span aria-hidden="true" className="mark"><i/><i/><i/></span>querencia</div><div className="lab-index">component lab <b> / </b> 01</div><button type="button" className="theme" aria-label="Toggle color theme" onClick={()=>{const next=theme==='light'?'dark':'light';document.documentElement.dataset.galleryTheme=next;setTheme(next)}}>{theme==='dark'?'Light':'Dark'} mode</button></header>
    <div className="intro"><div className="kicker"><span/> MOTION / STACK STUDY</div><h1>Command menu.</h1><p>Same interface, different mechanics. Open both and compare how they respond to typing, selecting and dismissing.</p></div>
    <div className="toolbar"><div className="legend"><kbd>↑</kbd><kbd>↓</kbd> navigate <kbd>↵</kbd> run <kbd>esc</kbd> dismiss</div><button className="open-both" type="button" onClick={showBoth}>Open both <svg aria-hidden="true" viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M3 9 9 3m-5 0h5v5"/></svg></button></div>
    <section className="variants" aria-label="Command menu versions">{demos.map((demo,index)=><article key={demo.id}>
      <div className="panel-top"><span className="panel-index">0{index+1} / {demo.label}</span><span className="chip">{demo.hash}</span><h2>{demo.name}</h2><p>{demo.description}</p></div>
      <iframe ref={el=>{frames.current[index]=el}} title={demo.name+' interactive command menu'} src={'./'+demo.id+'.html?theme='+theme}/>
      <footer><span>{demo.spec}</span><a href={'./'+demo.id+'.html?theme='+theme}>Open on its own ↗</a></footer>
    </article>)}</section>
    <div className="footnote"><span>001 / command studies</span><span>One component. No production changes.</span></div>
  </main>
}
createRoot(document.getElementById('root')!).render(<Lab/>)
