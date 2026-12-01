import { Icon } from './baseline/Icon'
import type { CraftCommand } from './baseline/SelectedCraftStudies'
export const commands: readonly CraftCommand[] = [
  { id:'dashboard', label:'Open dashboard', icon:<Icon name="computers"/> },
  { id:'find', label:'Find an experiment', icon:<Icon name="projects"/> },
  { id:'note', label:'Create a new note', icon:<Icon name="docs"/> },
  { id:'saved', label:'View saved items', icon:<Icon name="review"/> },
  { id:'settings', label:'Open settings', icon:<Icon name="settings"/> },
]
export function applyTheme() {
  const set = () => {
    document.documentElement.setAttribute('data-gallery-theme', new URL(location.href).searchParams.get('theme') === 'light' ? 'light' : 'dark')
  }
  window.addEventListener('hashchange',set)
  set()
}
