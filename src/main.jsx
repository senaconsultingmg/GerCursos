import { createRoot } from 'react-dom/client'
import { StoreProvider } from './store.jsx'
import App from './App.jsx'
import './styles.css'

// Em telas estreitas, tabelas .stack viram cartões: cada célula recebe o nome da coluna
new MutationObserver(() => {
  for (const c of document.querySelectorAll('.stack td:not([data-l])')) {
    let i = 0, p = c
    while ((p = p.previousElementSibling)) i += p.colSpan
    c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || ''
  }
}).observe(document, { childList: true, subtree: true })

createRoot(document.getElementById('root')).render(
  <StoreProvider><App /></StoreProvider>
)
