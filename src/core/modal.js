import { el, dv, ael } from './dom.js'

const sDialog  = 'modal'
const sBox     = 'modal-box flex flex-col gap-4'
const sActions = 'flex justify-end gap-2 mt-1'

export const sBtn = 'btn btn-sm'

export const actionsRow = (...buttons) => {
    const row = dv(sActions)
    row.append(...buttons)
    return row }

export const dialogModal = (build) => {
    let dialog  = null
    let resolve = null
    let result  = null
    const done  = (value) => { result = value; dialog.close() }

    const ensure = () => {
        if (dialog) return
        dialog    = el('dialog', sDialog)
        const box = dv(sBox)
        dialog.append(box)
        ael(dialog, 'close', () => { resolve?.(result); resolve = null })
        document.body.append(dialog)
        build(box, done)
    }

    return (before, fallback = null, afterOpen) => {
        ensure()
        result = fallback
        before?.()
        const promise = new Promise(r => { resolve = r })
        dialog.showModal()
        afterOpen?.()
        return promise
    }
}
