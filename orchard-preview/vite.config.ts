import {defineConfig} from "vite";
import {svelte} from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
import {fileURLToPath} from "node:url";
const path=(s:string)=>fileURLToPath(new URL(s,import.meta.url));
export default defineConfig({base:"/orchard/",plugins:[tailwindcss(),svelte({compilerOptions:{dev:false}})],resolve:{alias:{"$lib":path("./src/lib"),"$app/environment":path("./src/shims/environment.ts"),"$app/navigation":path("./src/shims/navigation.ts"),"$app/state":path("./src/shims/state.ts"),"$app/stores":path("./src/shims/stores.ts")}},build:{outDir:"../public/orchard",emptyOutDir:true}});
