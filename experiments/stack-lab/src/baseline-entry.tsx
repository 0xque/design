import {createRoot} from 'react-dom/client'
import {CommandMenu} from './baseline/SelectedCraftStudies'
import {applyTheme,commands} from './shared'
import './frame.css'
applyTheme()
createRoot(document.getElementById('root')!).render(
  <main className="frame"><CommandMenu items={commands} onSelect={() => {}}/></main>
)
