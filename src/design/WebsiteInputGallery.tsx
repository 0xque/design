"use client";
import {useState} from "react";
import {SectionNavigator,IntelligentInputField,InlineEdit,type SectionNavigatorItem,type InputSuggestion} from "../library/WebsiteInputs";
import "./website-input-gallery.css";
const sections:SectionNavigatorItem[]=[{id:"selected",label:"Selected studies"},{id:"motion",label:"Motion"},{id:"input",label:"Input"},{id:"spatial-ui",label:"Spatial UI"},{id:"typography",label:"Typography"},{id:"data",label:"Data"},{id:"materials",label:"Materials"}];
export function SectionNavigatorDemo(){return <div className="wi-gallery-stage wi-rail-stage"><SectionNavigator sections={sections} offset={96} label="Jump to gallery section"/></div>}
const suggestions:InputSuggestion[]=[{id:"system",label:"design-system",value:"design-system"},{id:"studio",label:"design-studio",value:"design-studio"},{id:"notes",label:"design-notes",value:"design-notes"},{id:"motion",label:"motion-library",value:"motion-library"},{id:"components",label:"component-studies",value:"component-studies"}];
const validSlug=(value:string)=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)&&value.length>=3&&value.length<=36?null:"Use 3-36 lowercase letters, digits or hyphens.";
export function IntelligentInputDemo(){const [value,setValue]=useState("design");return <div className="wi-gallery-stage wi-input-stage"><IntelligentInputField label="Workspace slug" value={value} onValueChange={setValue} suggestions={suggestions} validate={validSlug} validMessage="Valid workspace name" placeholder="Enter a workspace slug"/></div>}
export function InlineEditDemo(){const [value,setValue]=useState("Interface study");return <div className="wi-gallery-stage"><InlineEdit label="Project name" value={value} onSave={setValue} validate={v=>v.trim()?null:"Enter a project name."} maxLength={64}/></div>}
