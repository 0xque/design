"""Deterministic, read-only inventory of tracked Parallax UI source and PR #9."""
from pathlib import Path
import collections,json,re,subprocess,sys
repo=Path(sys.argv[1] if len(sys.argv)>1 else "../parallax").resolve()
out=Path("public/audit")
out.mkdir(parents=True,exist_ok=True)
def git(*args):
    return subprocess.check_output(["git","-C",str(repo),*args],text=True)
main=git("rev-parse","origin/main").strip()
pr=git("rev-parse","origin/pr9").strip()
paths=git("ls-tree","-r","--name-only",main).splitlines()
changes=git("diff","--name-only",main+"..."+pr).splitlines()
sources=[(main,p,"main") for p in paths if p.startswith(("site/","site-mockup/","brand/","tracker/")) and Path(p).suffix in {".css",".scss",".html",".astro",".tsx",".jsx",".svg",".ts",".js",".mjs"} and not any(x in p for x in ["/tests/","/node_modules/","/scripts/","/build/"])]
sources.extend((pr,p,"pr9") for p in changes if Path(p).suffix in {".css",".tsx",".astro",".ts",".html",".svg"})
raw=collections.defaultdict(lambda:collections.defaultdict(collections.Counter))
inventory=[]
docs=[]
def add(group,value,source):
    v=" ".join(value.strip().split())
    if v and len(v)<360: raw[group][v][source]+=1
groups={
 "color":["color","background","background-color","fill","stroke","border-color","outline-color","accent-color","text-decoration-color","stop-color"],
 "font_family":["font-family","fontFamily"],"font_size":["font-size","fontSize"],"font_weight":["font-weight","fontWeight"],"line_height":["line-height","lineHeight"],"font_shorthand":["font"],
 "spacing":["padding","padding-inline","padding-block","padding-left","padding-right","padding-top","padding-bottom","margin","margin-inline","margin-block","margin-top","margin-bottom","margin-left","margin-right","gap","row-gap","column-gap","paddingInline","paddingBlock","marginInline","marginBlock","rowGap","columnGap"],
 "radius":["border-radius","borderRadius","border-top-left-radius","border-bottom-left-radius","border-top-right-radius","border-bottom-right-radius"],
 "elevation":["box-shadow","text-shadow","boxShadow","textShadow"],"layout":["max-width","min-width","width","height","min-height","max-height","grid-template-columns","grid-template-rows","maxWidth","minWidth","maxHeight","minHeight"],
 "motion":["transition","transition-duration","animation","animation-duration","animation-timing-function","transition-timing-function","animationDuration","transitionDuration"]
}
pattern_color=re.compile(r"(?<![\w#])#[\da-fA-F]{3,8}(?![\w\d])|\b(?:rgba?|hsla?|oklch|oklab)\([^()\n]{1,100}\)")
decl=re.compile(r"(?<![\w-])("+ "|".join(re.escape(k) for v in groups.values() for k in v)+r")\s*:\s*([^;{}\n]+)")
token=re.compile(r"(--[\w-]+)\s*:\s*([^;{}\n]+)")
tailwind=re.compile(r"(?<![\w-])((?:text|font|leading|tracking|bg|border|rounded|shadow|gap(?:-[xy])?|p[xytrbl]?|m[xytrbl]?|w|h|min-w|max-w|min-h|max-h|duration|ease|animate)-(?:\[[^\]\n]+\]|[\w.]+(?:/[\w.]+)?))(?![\w-])")
media=re.compile(r"@(?:media|container)\s*([^{}\n]+)\{")
exports=re.compile(r"\bexport\s+(?:default\s+)?(?:function|const|class)\s+([A-Z][A-Za-z0-9]+)")
def family(p):
    if p.startswith("site/src/components/charts/"): return "Chart library"
    if p.startswith("site/src/app/ui/"): return "Atoms and molecules"
    if p.startswith("site/src/app/"): return "Dashboard, settings, analytics"
    if p.startswith("site/src/components/docs/") or p.startswith("site/src/pages/docs/") or p.endswith("docs.css"): return "Documentation"
    if p.startswith("site/src/components/") or p.startswith("site/src/pages/") or p.startswith("site/src/layouts/"): return "Marketing and app pages"
    if p.startswith("tracker/crates/server/templates/") or p.startswith("tracker/crates/server/static/"): return "Server-rendered UI"
    if p.startswith("tracker/extension/"): return "Browser extension"
    if p.startswith("brand/") or p.startswith("site/public/"): return "Brand assets"
    if p.startswith("site-mockup/"): return "Archived prototypes"
    return "Supporting source"
for revision,p,version in sources:
    try:s=git("show",revision+":"+p)
    except subprocess.CalledProcessError:continue
    source=version+":"+p
    for m in pattern_color.finditer(s):
        val=m.group()
        if val.startswith("#") and len(val) not in (4,5,7,9):continue
        add("color_literal",val.lower(),source)
    for m in decl.finditer(s):
        prop,val=m.groups()
        # CSS declarations and inline JS object values; trim obvious JS tails.
        val=val.strip().strip("\"'")
        for group,props in groups.items():
            if prop in props:add(group,prop+": "+val,source)
    for m in token.finditer(s):add("css_custom_property",m.group(1)+": "+m.group(2),source)
    for m in tailwind.finditer(s):add("utility_candidate",m.group(1),source)
    for m in media.finditer(s):add("breakpoint",m.group(1),source)
    if Path(p).suffix in {".tsx",".jsx",".astro",".html",".svg"}:
        inventory.append({"source":source,"family":family(p),"exports":sorted(set(exports.findall(s))),"kind":Path(p).suffix.lstrip("."),"role":"component or UI asset candidate"})
for p in paths:
    if p.startswith(("brand/","site/","site-mockup/","tracker/")) and Path(p).suffix==".md" and any(k in p.lower() for k in ["design","readme","credits","notice","changes"]):docs.append(p)
source_counts=collections.Counter(family(p) for _,p,_ in sources)
result={"source":{"repo":"https://github.com/jeremy341/Parallax","main":main,"pr9":pr,"tracked_files":len(paths),"scanned_ui_files":len(sources),"scope":"Tracked UI/source asset files from main, plus changed UI files from PR #9. Lexical declarations and utility candidates; not a computed-style crawl. Historical prototypes and alternate themes retain provenance."},"groups":{k:[{"value":v,"occurrences":sum(c.values()),"sources":dict(c)} for v,c in sorted(vals.items(),key=lambda a:(-sum(a[1].values()),a[0]))] for k,vals in sorted(raw.items())}}
(out/"raw.json").write_text(json.dumps(result,indent=2,ensure_ascii=False)+"\n")
(out/"inventory.json").write_text(json.dumps({"source":result["source"],"families":dict(source_counts),"ui_candidates":inventory,"design_docs":docs,"pr9_changed":changes},indent=2,ensure_ascii=False)+"\n")
def luminance(rgb):
    return sum(w*(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for w,v in zip([.2126,.7152,.0722],rgb))
def rgb(h):return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def ratio(a,b):
    x,y=sorted([luminance(a),luminance(b)],reverse=True)
    return (x+.05)/(y+.05)
def blend(alpha,bg):return tuple(alpha+(1-alpha)*x for x in rgb(bg))
tests=[("Main text on canvas","f4f4f5","09090b"),("Muted text on card","b0b0ba","212129"),("Subtle text on elevated card","96969f","2a2a34"),("Docs muted text on docs card","8d8d97","1b1b21"),("Primary action text","09090b","f4f4f5"),("Public online text on canvas","6ee7c8","09090b"),("Public error text on canvas","ffadbd","09090b"),("Legacy online text on white","16a37f","ffffff"),("Legacy muted text on light paper","57536b","f5f5f8"),("Cyan on canvas","3ecbf5","09090b"),("Magenta on canvas","ff4f9f","09090b")]
contrast=[{"pair":n,"foreground":"#"+a,"background":"#"+b,"ratio":round(ratio(rgb(a),rgb(b)),2),"threshold":4.5} for n,a,b in tests]
for a in [.09,.18]:
    contrast.append({"pair":f"White border at {a:.0%} on card","foreground":f"white / {a}","background":"#212129","ratio":round(ratio(blend(a,"212129"),rgb("212129")),2),"threshold":3.0})
contrast.append({"pair":"Proposed accessible control border on canvas","foreground":"#96969f","background":"#09090b","ratio":round(ratio(rgb("96969f"),rgb("09090b")),2),"threshold":3.0})
(out/"contrast.json").write_text(json.dumps(contrast,indent=2)+"\n")
# CSS variable machine-readable flat mapping with literal values and a separate responsive override.
css=Path("src/library/tokens.css").read_text()
root=css.split("@media")[0]
tokens={m.group(1):m.group(2).strip() for m in re.finditer(r"(--[\w-]+)\s*:\s*([^;]+);",root)}
responsive={m.group(1):m.group(2).strip() for m in re.finditer(r"(--[\w-]+)\s*:\s*([^;]+);",css.split("@media")[1])}
Path("public/library/tokens.json").write_text(json.dumps({"source":result["source"],"tokens":tokens,"responsive":{"max-width:640px OR pointer:coarse":responsive},"status":"Normalized proposal; legacy palettes retained in raw audit."},indent=2)+"\n")
lines=["# Querencia design library — source audit","",f"**Repository:** [jeremy341/Parallax](https://github.com/jeremy341/Parallax)  ",f"**Main:** `{main}`  ",f"**Motion contribution:** [PR #9](https://github.com/jeremy341/Parallax/pull/9), `{pr}`  ","","## 1. Audit scope","",f"The main tree contains {len(paths)} tracked paths. The audit scanned {len(sources)} tracked UI/source files across main and the PR #9 changes. The inventory below is source-based, not a claim that every helper is rendered on every page. Values are extracted lexically, with exact file provenance; dynamic styles, CSS cascade and arbitrary Tailwind utility resolution require computed-style inspection. Backend logic was inventoried via the tree but is not a design-token source.","","| Source family | Files scanned |","|---|---:|"]
lines.extend(f"| {k} | {v} |" for k,v in sorted(source_counts.items()))
lines+=["","### Raw evidence","", "| Category | Distinct extracted candidates |","|---|---:|"]
lines.extend(f"| {k.replace('_',' ')} | {len(v)} |" for k,v in sorted(raw.items()))
lines+=["","Complete machine-readable evidence: [raw.json](/audit/raw.json), [inventory.json](/audit/inventory.json), [contrast.json](/audit/contrast.json). The inventory enumerates each UI asset candidate, exports where statically visible, and source paths. Main and PR #9 variants are listed separately.","","## 2. Normalization and visual debt","","| Evidence | Decision | Reason |","|---|---|---|","| Landing: #09090b, #18181e, #212129, #2a2a34; docs: #131318, #1b1b21, #26262f; public: #111116, #24242d | Use four modern surface roles. Alias the near-duplicate docs/public surfaces to section, card or popover when migrating. | Avoid separate grays per page. Do not overwrite upstream CSS. |","| Main dim #b0b0ba, docs #a9a9b3; main subtle #96969f, docs #8d8d97 | Secondary #b0b0ba; tertiary #96969f | Higher-contrast pair retained. |","| Hairlines white .08/.09, strong .18; public #36363f | Default .09, strong .18; separate accessible control outline | Hairlines are decorative, not the only way to identify a control. |","| Control fills .06/.07, hover .08/.10/.11/.12, selected .10/.14 | Fill .06, hover .10, selected .14 | Consolidated state contrast. |","| Radius 9/10/12/14/18/22px and 999px | 8/12/16/20/full | Proposed reduction; 4px grid with full retained. |","| Padding 10/12/13/14/16/18/22/24px | 4px multiples for reusable primitives; retain original geometry in case study | Optical alignment exceptions (1px lines, plot coordinates, 7px markers) are not spacing tokens. |","| Main Plus Jakarta Sans + Geist Mono; Bricolage preview font; legacy Funnel Sans/Display | Modern sans + mono defaults; archived/legacy families documented separately | Current main is the authoritative modern family. |","| Public online #6ee7c8 and bad #ffadbd; amber #ffc857 is counted time | Success/error based on observed semantic colors; amber warning and cyan info are **proposed aliases**, not a claim about Parallax semantics. | Separate semantic roles from data colors so they can be overridden independently. |","| Earlier Register proposal, server legacy indigo, extension indigo | Do not mix into modern defaults; retain their independent evidence and theme history | Distinct design generations. |","","## 3. Foundations","","### Color roles","","| Token | Default | Source / decision |","|---|---|---|"]
for k,v in tokens.items():
    if k.startswith("--color-"):
        note="Modern landing / dashboard palette" if k not in ("--color-status-success","--color-status-error","--color-status-warning","--color-status-info","--color-border-control") else {"--color-status-success":"Public CSS --online","--color-status-error":"Public CSS --bad","--color-status-warning":"Proposed semantic alias of existing counted color","--color-status-info":"Proposed semantic alias of existing accent","--color-border-control":"Accessibility correction using existing tertiary text color"}[k]
        lines.append(f"| `{k}` | `{v}` | {note} |")
lines+=["","### Typography, spacing, shape and elevation","","| Token | Default |","|---|---|"]
for k,v in tokens.items():
    if not k.startswith("--color-"):lines.append(f"| `{k}` | `{v}` |")
lines+=["","**Breakpoints:** 640px controls / coarse pointers, 500px morph container, 680px review layout, 700px settings, 901px overview layout, 50rem docs sidebar. Preserve component-specific layout thresholds rather than pretending they share one breakpoint. Main landing content 1280px, public content 1160px, docs measure 42rem. Library defaults select 1280px and 672px.","","## 4. Component inventory and specifications","","The registry exports React primitives with scoped CSS and independently overridable semantic tokens. Original Bklit chart files are retained under their upstream structure, and the original Parallax example remains separate. The following is the normalized component-family specification; the JSON inventory contains all source candidates.","","| Family | Anatomy / variants | States & accessibility | Token mapping |","|---|---|---|---|","| Button (atom) | Label, optional icon/child; primary / secondary / ghost; sm/md/lg | Default, hover, pressed, focus-visible, disabled; native button | action-primary/on-primary, control-fill/hover, radius-md, space-3, control-height-* |","| TextField (atom/molecule) | Label, input, optional helper and error | Focus, filled, invalid, disabled; describedby + aria-invalid | text-primary/secondary, control-fill, border-control, status-error, radius-md |","| Select (atom) | Label, native select, choices | Default/open, focus, disabled, native keyboard | control-fill, border-control, text-primary, radius-md |","| Checkbox (atom) | Native checkbox and visible label | Checked/unchecked, focus, disabled | action-primary, text-primary, space-2 |","| Status (atom) | Mark and visible status text; success/warning/error/info | Text remains visible without colour | status-* + text-primary, space-2 |","| Segmented (molecule) | Group of labelled controls; one pressed | Hover, pressed, focus; aria-pressed | control-fill/selected, radius-full, space-3 |","| Surface / widget (molecule) | Header title, optional description/action, content | Responsive, no tooltip clipping | surface-card, elevation-raised, radius-xl, space-4 |","| Stat (molecule) | Label, optional marker, value, optional note | Long labels and unknown values are text | text-primary/secondary, surface-card, radius-lg, space-4, tabular numerals |","| Empty / Skeleton (molecule) | Title/helper or loading shape | No fake zero; skeleton aria-hidden, parent status; reduced motion static | control-fill, radius-lg, space-4/5 |","| Modal (extension) | Labelled native dialog with title/content/close | Native focus trap, Escape, close. Generalizes the source date-picker dialog pattern; not an existing identical modal. | surface-popover, border-strong, elevation-floating, radius-xl, space-6 |","| DataTable (reusable) | Caption, headers, rows, sortable column | Hover, sorted state, dense/standard; aria-sort | text-primary/secondary, border-default, control-fill, 8px cell spacing |","| MultiSelect / DateRange (reusable) | Trigger, filter/search, choices or presets/calendar | Native keyboard, Escape, focus restore, selected states | surface-popover, control-fill, elevation-floating, radius-lg |","| Bar / area / pie / heatmap (upstream Bklit) | Series, axes, legend, tooltip, optional loading | Loading, ready, hover, selection; use text alternatives; demo supports reduced motion | chart-* variables in app.css; explicit series colors |","| MorphTimeline (organism) | Configurable blocks, destination intervals, lanes, guide, ruler, header and readout | Closed, intermediate, open; click/scroll, drag, keyboard, reduced motion discrete | surface-canvas, border-default/strong, text-primary/secondary, brand/data colors configurable |","| WordmarkReveal (motion) | Text, clip, softened trail mask, arbitrary SVG overlay | Fine pointer only; leave fade; static on touch/reduced motion | text-primary, surface-card, caller artwork |","| Marquee (motion) | Measured rows, repeated noninteractive items, edge fade, pause | Running, hovered/paused, reduced motion wrapped | surface-card, border-default, radius-sm, data-configurable duration/gap |","| SplitLayers (motion) | Two SVG layers in stationary viewbox | Pointer offset, reset, reduced motion | Caller artwork, ease-settle, travel |","| Navigation / footer / install / settings / review (patterns) | Header, navigation links, form groups, sections, tables, action groups | Current page, focus, errors, responsive wrap | Navigation is reusable; other full product layouts remain inventory examples, not standalone exported components yet |","| Breakdown (molecule) | Proportional bar and labelled legend | Hover, focus, pressed, Escape; textual values | surface-popover, control-hover, text-primary/secondary |","| WaveDivider (motion) | Two masked wave layers, top or bottom | Continuous, paused, reduced motion | Caller fill/tint, configurable duration |","| Icon (atom) | Named 16px line icon | Decorative inside labelled action | currentColor, 1.5px stroke |","","## 5. Accessibility","","Measured contrast ratios use WCAG relative luminance and solid colors (or white composited over the stated card for borders). These are targeted palette checks, not a complete WCAG conformance audit.","","| Pair | Ratio | Threshold | Result |","|---|---:|---:|---|"]
for c in contrast:lines.append(f"| {c['pair']} | {c['ratio']:.2f}:1 | {c['threshold']:.1f}:1 | {'Pass' if c['ratio']>=c['threshold'] else 'Review'} |")
lines+=["","- Low-contrast hairlines are retained for decoration. Reusable inputs use the existing tertiary gray for identifiable control boundaries. In the legacy light theme, online green as text needs darkening; this library uses the modern public green on dark surfaces instead. Do not use amber or magenta to rank people.","- Use text labels alongside colors, especially data lanes, error messages and status indicators. Never make an animated transformation the only way to access content.","- Keep pointer-only effects decorative. Respect reduced motion, native focus, 320px layouts and zoom. Provide chart text/table alternatives. Disabled controls may use reduced contrast but must be recognizably disabled.","- Do use the primary button for the single next action; don't use decorative data accents for generic action emphasis.","- Do associate inputs with visible labels and inline errors; don't rely on placeholder text.","- Do expose actual values and label synthetic data; don't present fabricated activity as measured evidence.","- Do use a morph when identity continues across states; don't morph unrelated UI for decoration.","","## 6. Reuse and license","","AGPL-3.0 per upstream credits. Retain LICENSE and upstream notices, including the chart pattern license. The exact source snapshot for original motion is the PR #9 commit above. The public source archive contains the reusable source, build configuration and original specimens. Components are source modules, not an npm-published package. Chart components use React, Tailwind, Motion, D3 and their package dependencies; standalone motion/primitive components use React + scoped CSS.","","## 7. CSS custom properties","","Download [tokens.css](/library/tokens.css) and [tokens.json](/library/tokens.json). The CSS is ready to paste and override per component root.","","```css",css.strip(),"```",""]
(out/"report.md").write_text("\n".join(lines),encoding="utf8")
print("Audit",len(paths),"tracked paths;",len(sources),"UI sources;",len(inventory),"UI asset candidates;",len(tokens),"semantic tokens")
print("Category counts",{k:len(v) for k,v in raw.items()})
for x in contrast: print(x["pair"],x["ratio"],"PASS" if x["ratio"]>=x["threshold"] else "REVIEW")
