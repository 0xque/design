<script lang="ts">
 import HeroMark from "./landing/HeroMark.svelte";
 import SpinMark from "./landing/SpinMark.svelte";
 import RoundWave from "./landing/RoundWave.svelte";
 import WaveEdge from "./landing/WaveEdge.svelte";
 import Terminal from "./landing/Terminal.svelte";
 import CopyChip from "./landing/CopyChip.svelte";
 let lines=[{kind:"cmd" as const,text:"deploy --preview"},{kind:"out" as const,text:"Building application…"},{kind:"ok" as const,text:"Ready in 2.4s"}];
</script>
<div class="landing-preview"><div class="mark-pair"><div aria-label="Pointer-reactive Orchard mark"><HeroMark class="mark-sample"/></div><div><SpinMark class="mark-sample"/></div></div><div class="landing-wave"><RoundWave text="Make it move."/><WaveEdge fill="var(--accent-3)"/></div><Terminal cwd="~/project" {lines} copy="deploy --preview"/><CopyChip text="deploy --preview" label="Copy command"/></div>
<style>.mark-pair{display:grid;grid-template-columns:1fr 1fr;gap:12px;--color-cream:#fffafa}.mark-pair>div{display:grid;place-items:center;background:var(--accent-solid);border-radius:var(--radius-card);min-height:140px}.mark-pair :global(.mark-sample){width:82px;height:82px}.landing-preview{display:grid;gap:16px;padding:24px}.landing-wave{position:relative;min-height:140px;padding:24px;text-align:center;font-size:36px;font-weight:800;background:var(--accent-2);overflow:hidden}</style>
