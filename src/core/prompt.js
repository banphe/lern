import { dv, el, ael } from './dom.js'
import { dialogModal, actionsRow, sBtn } from './modal.js'

const sTitle = 'font-bold text-lg'
const sInput = 'input input-sm input-bordered w-full'

let titleEl = null
let input   = null

const show = dialogModal((box, done) => {
    titleEl        = dv(sTitle)
    input          = el('input', sInput)
    const cancel   = el('button', sBtn, 'Anuluj')
    const ok       = el('button', `${sBtn} btn-primary`, 'OK')
    const accept   = () => done(input.value.trim() || null)
    input.type     = 'text'
    cancel.onclick = () => done(null)
    ok.onclick     = accept
    ael(input, 'keydown', e => { if (e.key === 'Enter') accept() })
    box.append(titleEl, input, actionsRow(cancel, ok))
})

export const textPrompt = (message, value = '') =>
    show(
        () => { titleEl.textContent = message; input.value = value },
        null,
        () => { input.focus(); input.select() })
