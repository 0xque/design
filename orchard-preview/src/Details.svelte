<script lang="ts">
 import SectionCard from "$lib/components/ui/SectionCard.svelte";
 import Button from "$lib/components/ui/Button.svelte";
 import LoadingBar from "$lib/components/ui/LoadingBar.svelte";
 import ColorField from "$lib/components/ui/ColorField.svelte";
 import SecretInput from "$lib/components/ui/SecretInput.svelte";
 import SecretString from "$lib/components/ui/SecretString.svelte";
 import EnvVarEditor from "$lib/components/ui/EnvVarEditor.svelte";
 import DnsRecord from "$lib/components/ui/DnsRecord.svelte";
 import GoldenReticle from "$lib/components/ui/GoldenReticle.svelte";
 import ActivityGroup from "$lib/components/ui/ActivityGroup.svelte";
 import ActivityRow from "$lib/components/ui/ActivityRow.svelte";
 import ResourceTile from "$lib/components/patterns/ResourceTile.svelte";
 import AlertStack,{type StackAlert} from "$lib/components/patterns/AlertStack.svelte";
 import Chip from "$lib/components/ui/Chip.svelte";
 import ControlGroup from "$lib/components/ui/ControlGroup.svelte";
 import TabBar from "$lib/components/ui/TabBar.svelte";
 import SettingsList from "$lib/components/ui/SettingsList.svelte";
 import SettingRow from "$lib/components/ui/SettingRow.svelte";
 import Switch from "$lib/components/ui/Switch.svelte";
 import DataPane from "$lib/components/ui/DataPane.svelte";
 import {resourceStatus} from "$lib/components/ui/status";
 let color=$state("#df3047"),secret=$state("example-only"),rows=$state([{key:"PORT",value:"3000"},{key:"MODE",value:"preview"}]),tab=$state("all"),enabled=$state(true),loading=$state(false);
 const seed:StackAlert[]=[{id:"a",tone:"error",title:"Build failed",dismissible:true},{id:"b",tone:"warning",title:"Memory limit reached",dismissible:true},{id:"c",tone:"info",title:"New release available",dismissible:true}];
 let alerts=$state([...seed]);
</script>
<SectionCard title="Environment"><EnvVarEditor bind:rows/><SecretInput bind:value={secret} placeholder="Example value"/><SecretString masked="••••••••" resolve={async()=>"example-only"}/></SectionCard>
<SectionCard title="DNS"><DnsRecord records={[{type:"A",name:"app",value:"192.0.2.10"},{type:"CNAME",name:"www",value:"example.invalid"}]}/></SectionCard>
<SectionCard title="Alert stack"><AlertStack {alerts} ondismiss={id=>alerts=alerts.filter(a=>a.id!==id)}/><Button size="sm" onclick={()=>alerts=[...seed]}>Reset</Button></SectionCard>
<SectionCard title="Activity"><ActivityGroup label="Today"><ActivityRow tone="success">{#snippet tile()}<ResourceTile kind="deployment" status={resourceStatus("running")}/>{/snippet}{#snippet title()}Deploy complete{/snippet}{#snippet meta()}api · v12{/snippet}{#snippet time()}2m{/snippet}</ActivityRow><ActivityRow tone="neutral">{#snippet tile()}<ResourceTile kind="database"/>{/snippet}{#snippet title()}Backup created{/snippet}{#snippet meta()}postgres{/snippet}{#snippet time()}8m{/snippet}</ActivityRow></ActivityGroup></SectionCard>
<SectionCard title="Controls"><SettingsList label="Preferences"><SettingRow label="Accent"><ColorField label="Accent" value={color} onchange={v=>color=v}/></SettingRow><SettingRow label="Enabled"><Switch label="Enabled" bind:checked={enabled}/></SettingRow></SettingsList><TabBar tabs={[{id:"all",label:"All"},{id:"active",label:"Active"}]} bind:value={tab}/><div class="control-samples"><Chip mono>v1.2.0</Chip>{#snippet first()}<Button size="sm" variant="ghost" onclick={()=>tab="all"}>All</Button>{/snippet}{#snippet second()}<Button size="sm" variant="ghost" onclick={()=>tab="active"}>Active</Button>{/snippet}<ControlGroup label="View" parts={[first,second]}/></div></SectionCard>
<SectionCard title="Loading"><LoadingBar value={.64} label="Building" detail="64%" delay={0}/><LoadingBar label="Loading" delay={0}/><Button size="sm" onclick={()=>loading=!loading}>{loading?"Resolve":"Load"}</Button><DataPane data={loading?undefined:{title:"Ready",value:"24"}} sample={{title:"Ready",value:"24"}} {loading}>{#snippet children(item)}<div class="flex justify-between"><span>{item.title}</span><b>{item.value}</b></div>{/snippet}</DataPane></SectionCard>
<SectionCard title="Golden reticle"><div class="reticle"><GoldenReticle contained lines={[{axis:"x",at:.5,label:"50%"},{axis:"y",at:.5,label:"50%"}]}/></div></SectionCard>
<style>.control-samples{display:flex;align-items:center;flex-wrap:wrap;gap:8px}.reticle{position:relative;height:170px;overflow:hidden}</style>
