<script lang="ts">
 import {onMount} from "svelte";
 import {SECTIONS} from "./routes/dev/ui/sections";
 import Notifier from "$lib/components/patterns/Notifier.svelte";
 import Island from "./routes/dev/ui/lab/island/+page.svelte";
 import LiquidNew from "./routes/dev/ui/lab/new-menu/+page.svelte";
 import Roll from "./routes/dev/ui/lab/roll/+page.svelte";
 import NotifierLab from "./routes/dev/ui/lab/notifier/+page.svelte";
 import Spotlight from "./routes/dev/ui/lab/spotlight/+page.svelte";
 import SpotlightSearch from "./routes/dev/ui/lab/spotlight-search/+page.svelte";
 import Palette from "./routes/dev/ui/lab/palette/+page.svelte";
 import LiquidNav from "./routes/dev/ui/lab/liquid-nav/+page.svelte";
 import Landing from "./Landing.svelte";
 import Charts from "./Charts.svelte";
 import Details from "./Details.svelte";
 import {animationLevel} from "$lib/stores/preferences";
 const params=new URLSearchParams(location.search),single=params.get("preview");
 const ids=["motion","corners","typeface","type-weight","foundations","type","vine","buttons","menus","inputs","forms","settings","pickers","tabs","lists","data","status","feedback","progress","overlays","small","patterns","create"];
 const labs=[{id:"liquid-new",title:"Liquid menu",component:LiquidNew},{id:"live-island",title:"Live island",component:Island},{id:"notifier",title:"Notifier",component:NotifierLab},{id:"number-roll",title:"Number roll",component:Roll},{id:"spotlight",title:"Project spotlight",component:Spotlight},{id:"spotlight-search",title:"Spotlight search",component:SpotlightSearch},{id:"command-palette",title:"Command palette",component:Palette},{id:"liquid-nav",title:"Liquid navigation",component:LiquidNav},{id:"landing",title:"Landing motion",component:Landing},{id:"charts",title:"Metric panel & charts",component:Charts},{id:"details",title:"Additional primitives",component:Details}];
 const sections=[...labs,...SECTIONS.filter(s=>ids.includes(s.id))];
 const isolated=new Set(["live-island","notifier","command-palette","liquid-nav","spotlight-search","feedback"]);
 let dark=$state(params.get("theme")!=="light"),chosen=$state(single??"all");
 let current=$derived(sections.filter(s=>chosen==="all"||s.id===chosen));
 $effect(()=>{document.documentElement.classList.toggle("dark",dark);document.documentElement.style.colorScheme=dark?"dark":"light"});
 onMount(()=>{animationLevel.set("system");const click=(event:MouseEvent)=>{const a=(event.target as HTMLElement)?.closest("a");if(!a)return;const href=a.getAttribute("href")??"";if(!href.startsWith("#")&&!href.startsWith("/library/")&&!href.startsWith("/audit/")&&!href.startsWith("/orchard/")&&href!=="/"&&!href.startsWith("https://github.com/hackclub/orchard/blob/"))event.preventDefault()};document.addEventListener("click",click);return()=>document.removeEventListener("click",click)});
</script>
{#if !single}
<header class="oq-header"><a href="/" class="oq-home">design.</a><div class="oq-controls"><select aria-label="Component" bind:value={chosen}><option value="all">All Orchard components</option>{#each sections as section}<option value={section.id}>{section.title}</option>{/each}</select><button aria-label="Toggle theme" onclick={()=>dark=!dark}>{dark?"☀":"☾"}</button><a href="/library/orchard-source.tar.gz" download aria-label="Download Orchard source" title="Source">↓</a><a href="/audit/orchard-inventory.json" aria-label="Inventory" title="Inventory">≡</a></div></header>
{/if}
<main class:oq-single={!!single} class="oq-grid">
 {#each current as section (section.id)}
  <article class="oq-tile" data-section={section.id}><div class="oq-stage">{#if !single && chosen==="all" && isolated.has(section.id)}<iframe title={section.title} src={"/orchard/?preview="+section.id+"&theme="+(dark?"dark":"light")} loading="lazy" sandbox="allow-scripts allow-same-origin" class="oq-embed"></iframe>{:else}<section.component/>{/if}</div>{#if !single}<footer><h2>{section.title}</h2><a href={"/orchard/?preview="+section.id} target="_blank" rel="noopener" aria-label={"Open "+section.title}>↗</a></footer>{/if}</article>
 {/each}
</main>
{#if chosen==="feedback"}<Notifier takeOverToasts/>{/if}
