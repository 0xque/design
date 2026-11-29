import type { APIRoute, GetStaticPaths } from "astro";
import registry from "../../../../public/library/registry.json";

// The registry is the public allowlist. The optional workbench can retain
// other components without exposing them as production source downloads.
const librarySources = import.meta.glob<string>("../../../workbench/components/*.{tsx,ts,css}", {
  eager: true, query: "?raw", import: "default",
});
const servedFiles = [...new Set(registry.components.flatMap(component => component.files)
  .filter(file => file.startsWith("components/"))
  .map(file => file.slice("components/".length)))];

export const getStaticPaths: GetStaticPaths = () => servedFiles.map(file => {
  const source = librarySources[`../../../workbench/components/${file}`];
  if (source === undefined) throw new Error(`Missing registry source: ${file}`);
  return { params: { file }, props: { source } };
});

export const GET: APIRoute = ({ props, params }) => {
  const source = (props.source as string).replaceAll('"../../library/Primitives"', '"../Primitives"');
  return new Response(source, {
    headers: { "Content-Type": params.file?.endsWith(".css") ? "text/css; charset=utf-8" : "text/plain; charset=utf-8" },
  });
};
