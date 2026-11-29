"""Extract Orchard design sources and source-linked evidence from a pinned public checkout."""
import sys,subprocess,json,re,collections,shutil
from pathlib import Path
repo=Path(sys.argv[1] if len(sys.argv)>1 else "../orchard-reference").resolve()
base=Path("orchard-preview")
source=base/"upstream"
src=base/"src"
sha=subprocess.check_output(["git","-C",str(repo),"rev-parse","HEAD"],text=True).strip()
paths=subprocess.check_output(["git","-C",str(repo),"ls-tree","-r","--name-only","HEAD"],text=True).splitlines()
frontend="apps/frontend/src/"
comp=frontend+"lib/components/"
design=frontend+"lib/design/"
families={}
for path in paths:
 if path.endswith(".svelte") and path.startswith(comp+"ui/"):family="Primitives"
 elif path.endswith(".svelte") and path.startswith(comp+"patterns/"):family="Patterns"
 elif path.endswith(".svelte") and path.startswith(comp):family="Application components"
 elif path.endswith(".svelte") and path.startswith("apps/landing/src/lib/components/"):family="Landing components"
 elif path.endswith(".astro") and path.startswith("apps/docs/src/components/"):family="Documentation components"
 elif path.endswith(".astro") and path.startswith("apps/docs/src/overrides/"):family="Documentation overrides"
 else:continue
 families[path]=family
# Snapshot native UI kit, pattern components, landing and docs component sources.
# No font binaries, remote user images, or app runtime state.
for path in paths:
 wanted=path in {"LICENSE","apps/frontend/DESIGN.md","apps/frontend/design-baseline.json","apps/frontend/src/app.css","apps/landing/src/app.css","apps/docs/src/styles/palette.css","apps/docs/src/styles/orchard.css","packages/graft-ui/LICENSE","packages/graft-ui/README.md","packages/graft-ui/package.json","packages/graft-ui/scripts/sync.mjs"} or path.startswith((comp+"ui/",comp+"patterns/",design,frontend+"lib/theme/","apps/landing/src/lib/components/","apps/docs/src/components/","apps/docs/src/overrides/",frontend+"routes/dev/ui/")) or path in families
 if not wanted or Path(path).suffix in {".woff",".woff2",".ttf",".png",".jpg",".gif",".webp",".ico"}:continue
 inp=repo/path
 if inp.is_file():
  dest=source/path;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(inp,dest)
# Native client preview uses original Svelte and supporting source. Exclude test and font assets.
for path in paths:
 if not path.startswith((frontend+"lib/",frontend+"routes/dev/ui/")):continue
 if Path(path).suffix not in {".svelte",".ts",".js",".css",".json",".svg",".md"} or "/assets/" in path or ".test." in path or path.endswith(".spec.ts"):continue
 inp=repo/path
 if not inp.is_file():continue
 rel=Path(path).relative_to(frontend)
 dest=src/rel;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(inp,dest)
# Isolate font loading: preserve original declared names in evidence, use local fallback in preview.
css=(repo/(frontend+"app.css")).read_text()
css=re.sub(r"@font-face\s*\{[^{}]*\}\s*","",css)
(src/"app.css").write_text(css)
# Marketing components are native Svelte; alias their internal helper imports to the isolated landing folder.
for name in ["RoundWave","WaveEdge","Terminal","CopyChip","ScrollChip","AsciiVine"]:
 p=repo/f"apps/landing/src/lib/components/{name}.svelte"
 if p.exists():
  d=src/"landing"/p.name;d.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,d)
# Full audit: all source design/route components and CSS, with exact path provenance.
values=collections.defaultdict(lambda:collections.defaultdict(collections.Counter))
props={"colors":r"(?<![\w#])#[0-9a-fA-F]{3,8}(?![\w\d])|\b(?:rgba?|hsla?|oklch|oklab)\([^()\n]+\)","font_families":r"font-family\s*:\s*([^;{}]+)","font_sizes":r"font-size\s*:\s*([^;{}\n]+)","weights":r"font-weight\s*:\s*([^;{}\n]+)","line_heights":r"line-height\s*:\s*([^;{}\n]+)","spacing":r"(?:padding(?:-[\w-]+)?|margin(?:-[\w-]+)?|gap)\s*:\s*([^;{}\n]+)","radii":r"border-radius\s*:\s*([^;{}\n]+)","shadows":r"box-shadow\s*:\s*([^;{}]+)","motion":r"(?:animation(?:-duration|-timing-function)?|transition(?:-duration|-timing-function)?)\s*:\s*([^;{}]+)","breakpoints":r"@(?:media|container)\s*([^{}]+)\{"}
files=[p for p in paths if p.startswith(("apps/frontend/src/","apps/landing/src/","apps/docs/src/")) and Path(p).suffix in {".css",".svelte",".astro",".ts",".js"} and (repo/p).is_file()]
for p in files:
 try:t=(repo/p).read_text()
 except UnicodeDecodeError:continue
 for group,pat in props.items():
  for m in re.finditer(pat,t):
   v=" ".join((m.group(1) if m.lastindex else m.group()).split())
   if v and len(v)<600:values[group][v][p]+=1
def variables(path):
 t=(repo/path).read_text()
 return [{"token":m.group(1),"value":" ".join(m.group(2).split()),"line":t.count("\n",0,m.start())+1,"source":path} for m in re.finditer(r"(--[\w-]+)\s*:\s*([^;{}]+);",t)]
metadata={"repo":"https://github.com/hackclub/orchard","revision":sha,"license":"AGPL-3.0-only","tracked_paths":len(paths),"audited_source_files":len(files),"counts":dict(collections.Counter(families.values())),"scope":"Source audit, not computed DOM. App-specific components are inventoried and extracted as reference source; native demos only for isolated fixture-backed components. Fonts are named but not included."}
inventory=[{"name":Path(p).stem,"path":p,"family":f,"url":"https://github.com/hackclub/orchard/blob/"+sha+"/"+p} for p,f in sorted(families.items())]
Path("public/audit/orchard-inventory.json").write_text(json.dumps({"source":metadata,"components":inventory},indent=2)+"\n")
Path("public/audit/orchard-raw.json").write_text(json.dumps({"source":metadata,"groups":{k:[{"value":v,"count":sum(c.values()),"sources":dict(c)} for v,c in sorted(vs.items(),key=lambda x:(-sum(x[1].values()),x[0]))] for k,vs in values.items()}},indent=2)+"\n")
tokenfiles=[design+"scales.css",design+"tokens.css",design+"springs.css","apps/docs/src/styles/palette.css"]
Path("public/library/orchard-tokens.json").write_text(json.dumps({"source":metadata,"declarations":[v for p in tokenfiles for v in variables(p)]},indent=2)+"\n")
Path("public/library/orchard-tokens.css").write_text("\n".join((repo/p).read_text() for p in tokenfiles[:3]))
print(json.dumps(metadata,indent=2))
