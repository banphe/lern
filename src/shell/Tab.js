import { dv, sBorder } from '../core/dom.js'

const sContent  = 'grow overflow-hidden'
const sWrap     = 'flex flex-col h-full'
const sBar      = `flex gap-2 items-center p-2 shrink-0 border-b ${sBorder}`
const sGridWrap = 'flex-1 min-h-0 overflow-hidden px-3 pb-3'

export class Tab {
    content = null
    icon    = ''
    name    = ''
    dock    = []
    #bar         = null
    #gridWrap    = null
    #initialized = false

    constructor(name, icon) {
        const bar      = dv(sBar)
        const gridWrap = dv(sGridWrap)
        const wrap     = dv(sWrap)
        const content  = dv(sContent)

        wrap.append(bar, gridWrap)
        content.append(wrap)

        this.name      = name
        this.icon      = icon
        this.content   = content
        this.#bar      = bar
        this.#gridWrap = gridWrap
    }

    init() {
        if (this.#initialized) return
        this.#initialized = true
        this.mount(this.#bar, this.#gridWrap)
    }

    mount(bar, gridWrap) {}
}
