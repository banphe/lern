import { ael, dv } from '../core/dom.js'

const sBar   = 'flex items-center p-3 shrink-0 bg-base-200 min-h-[36px]'
const sTitle = 'flex-1 cursor-text transition-all'
             + ' text-xl font-bold'

export class TitleBar {
    #title = null
    el     = null

    constructor() {
        const bar   = dv(sBar)
        const title = document.createElement('div')
        title.contentEditable = 'true'
        title.className       = sTitle
        ael(title, 'keydown', e => {
            if (e.key === 'Enter') { e.preventDefault(); title.blur() }
        })
        bar.append(title)
        this.#title = title
        this.el     = bar
    }

    setTitle(name, onChange) {
        this.#title.textContent = name
        this.#title.onblur      = () => onChange(this.#title.textContent.trim())
    }
}
