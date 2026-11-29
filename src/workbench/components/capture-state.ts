export type Shortcut = {
  key: string;
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
  meta: boolean;
};

export function readShortcut(event: Pick<KeyboardEvent, "key" | "ctrlKey" | "altKey" | "shiftKey" | "metaKey">): Shortcut | null {
  if (["Control", "Alt", "AltGraph", "Shift", "Meta", "Dead", "Unidentified", "Tab", "Escape"].includes(event.key)) return null;
  return { key: event.key.length === 1 ? event.key.toLowerCase() : event.key,
    ctrl: event.ctrlKey, alt: event.altKey, shift: event.shiftKey, meta: event.metaKey };
}

export function shortcutParts(chord: Shortcut): string[] {
  return [
    ...(chord.ctrl ? ["Ctrl"] : []), ...(chord.alt ? ["Alt"] : []),
    ...(chord.shift ? ["Shift"] : []), ...(chord.meta ? ["Meta"] : []),
    chord.key === " " ? "Space" : chord.key.length === 1 ? chord.key.toUpperCase() : chord.key,
  ];
}

export function shortcutCollision(chord: Shortcut, reserved: readonly { chord: Shortcut; label: string }[]) {
  const parts = shortcutParts(chord).join("+");
  return reserved.find(item => shortcutParts(item.chord).join("+") === parts)?.label;
}

export type ReviewLine = { id: string; number: number; text: string; review?: string };
export function adjacentReview(lines: readonly ReviewLine[], current: string | null, direction: -1 | 1) {
  const reviews = lines.filter(line => line.review !== undefined);
  const index = reviews.findIndex(line => line.id === current);
  return reviews[index === -1 && direction === -1 ? reviews.length - 1 : index + direction]?.id;
}

export type FileRules = { accept?: string; maxBytes?: number; maxFiles?: number };
export function collectFiles(current: readonly File[], incoming: Iterable<File>, rules: FileRules) {
  const files = [...current];
  const errors: string[] = [];
  const types = rules.accept?.toLowerCase().split(",").map(type => type.trim()).filter(Boolean) ?? [];
  for (const file of incoming) {
    const mime = file.type.toLowerCase();
    const valid = !types.length || types.some(type => {
      if (type.startsWith(".")) return file.name.toLowerCase().endsWith(type);
      return type.endsWith("/*") ? mime.startsWith(type.slice(0, -1)) : mime === type;
    });
    if (!valid) errors.push(`${file.name} has an unsupported file type.`);
    else if (file.size > (rules.maxBytes ?? Infinity)) errors.push(`${file.name} exceeds the size limit.`);
    else if (files.some(entry => entry.name === file.name && entry.size === file.size &&
      entry.type === file.type && entry.lastModified === file.lastModified)) errors.push(`${file.name} is already selected.`);
    else if (files.length >= (rules.maxFiles ?? Infinity)) errors.push(`${file.name} exceeds the file count limit.`);
    else files.push(file);
  }
  return { files, errors };
}

export function transferIds<T extends { id: string }>(items: readonly T[], target: readonly string[], picked: readonly string[], toTarget: boolean) {
  const ids = new Set(target);
  for (const id of picked) {
    if (toTarget) ids.add(id);
    else ids.delete(id);
  }
  return items.filter(item => ids.has(item.id)).map(item => item.id);
}

export function visibleWindow({ count, rowHeight, height, scrollTop, overscan }: {
  count: number; rowHeight: number; height: number; scrollTop: number; overscan: number;
}) {
  const offset = Math.max(0, Math.min(scrollTop, count * rowHeight - height));
  const start = Math.max(0, Math.floor(offset / rowHeight) - overscan);
  const end = Math.min(count, Math.ceil((offset + height) / rowHeight) + overscan);
  return { start, end };
}
