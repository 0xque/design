import {useCallback,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Icon} from './baseline/Icon'
import {applyTheme,commands} from './shared'
import {Dialog,DialogTrigger,DialogContent,DialogTitle,DialogDescription} from './upstream/dialog'
import {Command,CommandInput,CommandList,CommandEmpty,CommandItem} from './upstream/command'
import './frame.css'
import './experiment.css'

type Tween = {kill:()=>void}
type Timeline = Tween & {to: (target: HTMLElement, props: Record<string,unknown>, at?:number)=>Timeline}
type Media = { add:(query:string, run:()=>void|(()=>void))=>void; revert:()=>void }
type GSAP = { version:string; matchMedia:()=>Media; fromTo:(el:HTMLElement,from:Record<string,unknown>,to:Record<string,unknown>)=>Tween; timeline:(p:{onComplete:()=>void})=>Timeline }
const engine = (window as Window & {gsap?:GSAP}).gsap
const preference = '(prefers-reduced-motion: reduce)'
applyTheme()

function Experiment() {
  const [open,setOpen] = useState(false), [result,setResult] = useState('')
  const field = useRef<HTMLInputElement>(null), visual = useRef<HTMLDivElement>(null)
  const running = useRef<Tween|null>(null), closing = useRef(false)
  const mountVisual = useCallback((node:HTMLDivElement|null) => {
    visual.current=node
    if (!node || !engine) return
    const motion = engine.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)',() => {
      const enter = engine.fromTo(node,{opacity:0.7,y:9,scale:.985}, {opacity:1,y:0,scale:1,duration:.19,ease:'power3.out',clearProps:'transform,opacity',overwrite:'auto'})
      running.current=enter
      return () => enter.kill()
    })
    return () => { running.current?.kill(); running.current=null; motion.revert(); closing.current=false; visual.current=null }
  },[])
  function change(next:boolean) {
    if (next) {
      if (closing.current) {running.current?.kill(); visual.current?.removeAttribute('style'); closing.current=false}
      setOpen(true); return
    }
    if (!open || closing.current) return
    const node=visual.current
    if (!engine || !node || matchMedia(preference).matches) {setOpen(false);return}
    closing.current=true;running.current?.kill()
    running.current=engine.timeline({onComplete:()=>setOpen(false)}).to(node,{opacity:.72,y:4,scale:.994,duration:.11,ease:'power2.in',overwrite:'auto'})
  }
  return <main className="frame" onKeyDown={e=>{
    if ((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k') {e.preventDefault();change(true)}
  }}>
    <div className="sc-root sc-command experiment">
      <Dialog open={open} onOpenChange={change}>
        <DialogTrigger className="sc-command-trigger" type="button"><Icon name="tools"/>Open command menu<kbd>⌘ K</kbd></DialogTrigger>
        <DialogContent className="comparison-dialog" showCloseButton={false} onOpenAutoFocus={e=>{e.preventDefault();field.current?.focus()}}>
          <DialogTitle className="sr-only">Command menu</DialogTitle>
          <DialogDescription className="sr-only">Search and run an available command.</DialogDescription>
          <div className="sc-command-dialog experimental-surface" ref={mountVisual}>
            <Command label="Search commands" loop filter={(value,query)=>value.toLocaleLowerCase().includes(query.toLocaleLowerCase())?1:0}>
              <div className="sc-command-search command-field">
                <CommandInput aria-label="Search commands" ref={field} placeholder="Search commands…"/>
                <button type="button" aria-label="Close command menu" onClick={()=>change(false)}>Esc</button>
              </div>
              <CommandList className="sc-command-options" aria-label="Available commands">
                {commands.map(item=><CommandItem key={item.id} value={item.label} onSelect={() => {if(closing.current)return;setResult(item.label);change(false)}}>{item.icon}<span>{item.label}</span><Icon name="right"/></CommandItem>)}
                <CommandEmpty className="sc-command-empty">No matching commands.</CommandEmpty>
              </CommandList>
            </Command>
          </div>
        </DialogContent>
      </Dialog>
      <output role="status">{result ? `Ran: ${result}` : ''}</output>
    </div>
  </main>
}
createRoot(document.getElementById('root')!).render(<Experiment/>)
