import type { APIRoute } from "astro";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

// These files are generated at build time from one canonical native source tree.
// Keep local SDK configuration and build output out of downloads.
const root = join(process.cwd(), "native/compose");
const excluded = new Set(["build", ".gradle", ".kotlin", ".idea", "local.properties"]);
const rootFiles = new Set(["README.md", "LICENSE", "NOTICE.md", "build.gradle.kts", "settings.gradle.kts", "gradle.properties", "gradlew", "gradlew.bat"]);
function downloadable(path: string): boolean {
  return rootFiles.has(path) || /^(mobile|demo)\/build\.gradle\.kts$/.test(path) ||
    /^(mobile|demo)\/src\/.+\.(kt|xml)$/.test(path) ||
    /^gradle\/wrapper\/gradle-wrapper\.(jar|properties)$/.test(path);
}
async function sourceFiles(directory: string, prefix = ""): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.filter(entry => !excluded.has(entry.name)).map(async entry => {
    const name = prefix + entry.name;
    return entry.isDirectory() ? sourceFiles(join(directory, entry.name), name + "/") : [name];
  }));
  return nested.flat().sort();
}
export async function getStaticPaths() {
  return (await sourceFiles(root)).filter(downloadable).map(file => ({ params: { file }, props: { file } }));
}
export const GET: APIRoute = async ({ props }) => {
  const file = props.file as string;
  return new Response(await readFile(join(root, file)), {
    headers: { "Content-Type": file.endsWith(".jar") ? "application/java-archive" : "text/plain; charset=utf-8" },
  });
};
