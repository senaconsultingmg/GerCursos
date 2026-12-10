import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store.jsx'
import { clean, km, ETAPAS } from '../lib/util.js'

export const Tag = ({ k = '', children, style }) => <span className={'tag ' + k} style={style}>{children}</span>
export const Rich = ({ html, style }) => <div className="rich" style={style} dangerouslySetInnerHTML={{ __html: clean(html) }} />

export function Dist({ p, c }) {
  const d = km(p, c), col = d <= 8 ? 'var(--ok)' : d <= 20 ? 'var(--warn)' : 'var(--bad)', lb = d <= 8 ? 'perto' : d <= 20 ? 'média' : 'longe'
  return (
    <div className="dist">
      <span style={{ whiteSpace: 'nowrap' }}>{d.toFixed(1).replace('.', ',')} km</span>
      <div className="meter"><i style={{ width: Math.min(100, (d / 40) * 100) + '%', background: col }} /></div>
      <span className="mut" style={{ fontSize: 13 }}>{lb}</span>
    </div>
  )
}

export function Trail({ a }) {
  return (
    <div className="trail">
      {ETAPAS.map((e, i) => {
        const done = i < a.etapa || a.st === 'aprovado'
        return <div key={e} className={done ? 'done' : i === a.etapa ? 'now' : ''}><span>{done ? '✓' : i + 1}</span>{e}</div>
      })}
    </div>
  )
}

export function Toast() {
  const { toastMsg } = useStore()
  return <div id="toast" role="status" className={toastMsg ? 'on' : ''}>{toastMsg}</div>
}

export function ModalHost() {
  const { modal, closeModal } = useStore()
  const ref = useRef()
  useEffect(() => {
    const d = ref.current
    if (modal && !d.open) d.showModal()
    if (!modal && d.open) d.close()
  }, [modal])
  return (
    <dialog ref={ref} className={modal?.wide ? 'wide' : ''} onClose={closeModal} onClick={e => { if (e.target === ref.current) closeModal() }}>
      {modal && (
        <div className="in">
          {modal.node}
          <div className="row" style={{ justifyContent: 'flex-end', marginTop: 18 }}><button className="btn gh" onClick={closeModal}>Fechar</button></div>
        </div>
      )}
    </dialog>
  )
}

// Botão de envio de arquivo (o arquivo em si não é enviado no teste: só o nome é registrado)
export function FileBtn({ label, gh, onFile, accept, multiple }) {
  return (
    <label className={'btn sm file ' + (gh ? 'gh' : '')}>
      {label}
      <input type="file" accept={accept} multiple={multiple} onChange={e => { const fs = [...e.target.files]; e.target.value = ''; if (fs.length) onFile(multiple ? fs : fs[0]) }} />
    </label>
  )
}

/* ---------- editor de texto formatado ---------- */
let savedRange = null
if (typeof document !== 'undefined') {
  document.addEventListener('selectionchange', () => {
    const s = getSelection()
    if (!s.rangeCount) return
    const r = s.getRangeAt(0), n = r.commonAncestorContainer
    if ((n.nodeType === 1 ? n : n.parentElement)?.closest('.area')) savedRange = r.cloneRange()
  })
}

function shrink(file) {
  return new Promise((res, rej) => {
    const fr = new FileReader()
    fr.onload = () => {
      const im = new Image()
      im.onload = () => {
        const k = Math.min(1, 700 / im.width), cv = document.createElement('canvas')
        cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k)
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height)
        res(cv.toDataURL('image/jpeg', 0.72))
      }
      im.onerror = rej
      im.src = fr.result
    }
    fr.readAsDataURL(file)
  })
}

export function RichEditor({ initial, edRef, onChange, ph }) {
  const ref = useRef()
  const [lnk, setLnk] = useState(false)
  const [url, setUrl] = useState('')
  const { toast } = useStore()
  useEffect(() => { ref.current.innerHTML = clean(initial || ''); if (edRef) edRef.current = ref.current }, []) // eslint-disable-line
  const changed = () => onChange?.(ref.current.innerHTML)
  const restore = () => {
    ref.current.focus()
    if (savedRange && ref.current.contains(savedRange.commonAncestorContainer)) { const s = getSelection(); s.removeAllRanges(); s.addRange(savedRange) }
  }
  const exec = (c, a) => { restore(); document.execCommand(c, false, a ?? null); changed() }
  const B = ({ c, a, title, children }) => <button type="button" title={title} onMouseDown={e => e.preventDefault()} onClick={() => exec(c, a)}>{children}</button>
  return (
    <div>
      <div className="tb" role="toolbar" aria-label="Formatação">
        <B c="bold" title="Negrito"><b>N</b></B><B c="italic" title="Itálico"><i>I</i></B><B c="underline" title="Sublinhado"><u>S</u></B>
        <B c="formatBlock" a="h3">Título</B><B c="formatBlock" a="p">Parágrafo</B>
        <B c="insertUnorderedList">• Lista</B><B c="insertOrderedList">1. Lista</B>
        <button type="button" onMouseDown={e => e.preventDefault()} onClick={() => setLnk(v => !v)}>Link</button>
        <label className="file">Imagem<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={async e => {
          const f = e.target.files[0]; e.target.value = ''; if (!f) return
          try { const src = await shrink(f); exec('insertImage', src); toast('Imagem inserida no texto') } catch { toast('Não foi possível ler a imagem') }
        }} /></label>
        <B c="removeFormat" title="Limpar formatação">Limpar</B>
      </div>
      {lnk && (
        <div className="lnk">
          <input type="url" placeholder="https://…" aria-label="Endereço do link" value={url} onChange={e => setUrl(e.target.value)} />
          <button type="button" className="btn sm" onMouseDown={e => e.preventDefault()} onClick={() => {
            const u = url.trim()
            if (!/^https?:\/\//i.test(u)) { toast('Use um endereço que comece com https://'); return }
            restore()
            if (getSelection().isCollapsed) document.execCommand('insertHTML', false, `<a href="${u.replace(/"/g, '&quot;')}">${u.replace(/</g, '&lt;')}</a>`)
            else document.execCommand('createLink', false, u)
            changed(); setLnk(false); setUrl('')
          }}>Inserir link</button>
        </div>
      )}
      <div className="rich area" ref={ref} contentEditable suppressContentEditableWarning data-ph={ph || 'Escreva aqui…'} onInput={changed} />
    </div>
  )
}
