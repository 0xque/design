import {useState} from "react";
import {Button} from "../app/ui/Button";
import {SegmentedControl} from "../app/ui/SegmentedControl";
import {MultiSelect} from "../app/ui/MultiSelect";
import {DateRange, type RangeValue} from "../app/ui/DateRange";
import {StatTile} from "../app/ui/StatTile";
import {Widget} from "../app/ui/Widget";
import {DataTable, SortHeader} from "../app/ui/DataTable";
import {EmptyState} from "../app/ui/EmptyState";
import {Skeleton} from "../app/ui/Skeleton";

export default function Controls(){
  const [view,setView]=useState<"day"|"week"|"month">("week");
  const [selected,setSelected]=useState<string[]>([]);
  const [range,setRange]=useState<RangeValue>({range:"custom",from:"2026-11-23",to:"2026-11-29"});
  const [dir,setDir]=useState<"asc"|"desc">("desc");
  const [loading,setLoading]=useState(false);
  const [feedback,setFeedback]=useState("Ready");
  const rows=[["Editing",24],["Reviewing",15],["Testing",9]] as const;
  return <div className="app-ui ds-components">
    <div className="ds-component"><h3>Button</h3><p>Primary, quiet, ghost. Three sizes and disabled state.</p><div className="ds-inline">
      <Button variant="primary" size="lg" onClick={()=>setFeedback("Primary pressed")}>Continue</Button>
      <Button onClick={()=>setFeedback("Quiet pressed")}>Cancel</Button>
      <Button variant="ghost" size="sm" onClick={()=>setFeedback("Ghost pressed")}>Details</Button>
      <Button disabled>Disabled</Button>
    </div><output className="ds-meta" aria-live="polite">{feedback}</output></div>
    <div className="ds-component"><h3>Selection</h3><p>Native dashboard segmented control and searchable multi-select.</p><div className="ds-inline">
      <SegmentedControl label="Time window" options={[["day","Day"],["week","Week"],["month","Month"]]} value={view} onChange={setView}/>
      <MultiSelect label="Agents" choices={[{value:"codex",label:"Codex"},{value:"claude",label:"Claude Code"},{value:"cursor",label:"Cursor"}]} selected={selected} onChange={setSelected}/>
    </div><output className="ds-meta">{view} · {selected.length||"All"} agents</output></div>
    <div className="ds-component"><h3>Date range</h3><p>Browse a fixed synthetic calendar or choose a custom range.</p><DateRange value={range} today="2026-11-29" onChange={setRange}/></div>
    <div className="ds-component"><h3>Stat tiles</h3><p>Separate counted time from agent runtime. Sample values only.</p><div className="grid grid-cols-2 gap-3">
      <StatTile label="Counted time" value="48m" colour="var(--counted)" note="Synthetic sample"/>
      <StatTile label="Agent runtime" value="25m" colour="var(--cyan)" note="Not added to counted time"/>
    </div></div>
    <div className="ds-component"><h3>Data table</h3><p>Sortable, right-aligned numeric columns.</p><Widget title="Activity" meta="Synthetic sample"><DataTable caption="Sample activities"><thead><tr><th scope="col">Activity</th><SortHeader label="Minutes" dir={dir} onSort={()=>setDir(d=>d==="asc"?"desc":"asc")}/></tr></thead><tbody>{[...rows].sort((a,b)=>dir==="asc"?a[1]-b[1]:b[1]-a[1]).map(([name,n])=><tr key={name}><th scope="row">{name}</th><td className="num">{n}</td></tr>)}</tbody></DataTable></Widget></div>
    <div className="ds-component"><h3>Empty & loading</h3><p>Absence of a reading is not a zero.</p><div className="ds-inline mb-4"><Button onClick={()=>setLoading(!loading)}>{loading?"Show empty":"Show loading"}</Button></div>{loading?<div role="status" aria-label="Loading"><Skeleton className="h-[72px]"/><Skeleton className="mt-2 h-[30px] w-1/2"/></div>:<EmptyState title="No activity reported" text="There is no reading for this interval."/>}</div>
  </div>
}
