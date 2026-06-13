import { dv, el } from './dom.js'
import { dialogModal, actionsRow, sBtn } from './modal.js'

const sMsg = 'text-base'

let msgEl = null
let okBtn = null

const show = dialogModal((box, done) => {
    msgEl          = dv(sMsg)
    const cancel   = el('button', sBtn, 'Anuluj')
    okBtn          = el('button', `${sBtn} btn-error`, 'OK')
    cancel.onclick = () => done(false)
    okBtn.onclick  = () => done(true)
    box.append(msgEl, actionsRow(cancel, okBtn))
})

export const confirm = (message, okLabel = 'OK') =>
    show(() => {
        msgEl.textContent = message
        okBtn.textContent = okLabel
    }, false)
