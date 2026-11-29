<script lang="ts">
 import MetricPanel from "$lib/components/patterns/MetricPanel.svelte";
 import DonutChart from "$lib/components/DonutChart.svelte";
 import Speedometer from "$lib/components/Speedometer.svelte";
 import Slider from "$lib/components/ui/Slider.svelte";
 import Button from "$lib/components/ui/Button.svelte";
 import SectionCard from "$lib/components/ui/SectionCard.svelte";
 import type {ChartSeries} from "$lib/components/ui/time-chart";
 const start=Date.UTC(2026,10,29,8),end=start+60*60000;
 let from=$state(start),to=$state(end);
 let value=$state(62);
 const series:ChartSeries[]=[{id:"api",label:"API",color:"var(--accent-7)",points:Array.from({length:61},(_,i)=>({x:start+i*60000,y:34+Math.sin(i*.24)*13+Math.cos(i*.71)*5+(i>34?16:0)}))},{id:"worker",label:"Worker",color:"var(--blue-7)",points:Array.from({length:61},(_,i)=>({x:start+i*60000,y:18+Math.sin(i*.17+1)*8+Math.cos(i*.51)*3}))}];
 const format=(n:number)=>Math.round(n)+" ms";
</script>
<MetricPanel title="Response time" {series} {from} {to} {format} height={190} modes={["lines","areas","bars","top"]} events={[{t:start+35*60000,label:"Deploy",tone:"deploy"}]} thresholds={[{value:55,tone:"warning",label:"55 ms"}]} onZoom={(a,b)=>{from=a;to=b}}/>
<Button variant="ghost" size="sm" onclick={()=>{from=start;to=end}}>Reset zoom</Button>
<div class="chart-pair">
 <SectionCard title="Requests"><DonutChart size={138} thickness={19} centerLabel="2.4k" slices={[{label:"API",value:1400,color:"var(--accent-7)"},{label:"Web",value:720,color:"var(--blue-7)"},{label:"Worker",value:280,color:"var(--green-7)"}]}/></SectionCard>
 <SectionCard title="Capacity"><Speedometer value={value} max={100} label="Memory" formatValue={n=>n+"%"}/><input aria-label="Capacity" type="range" min="0" max="100" bind:value/></SectionCard>
</div>
<style>.chart-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.chart-pair input{width:100%;accent-color:var(--accent)}@media(max-width:480px){.chart-pair{grid-template-columns:1fr}}</style>
