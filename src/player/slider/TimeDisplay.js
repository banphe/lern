import { el, dv } from '../../core/dom.js'
import { fmtTime } from '../../core/time.js'

const sWrap = 'text-xs font-mono shrink-0 text-base-content/70 flex items-center'

export class TimeDisplay {
    #current  = null
    #duration = null
    el        = null

    constructor() {
        const wrap     = dv(sWrap)
        const current  = el('span', '', '0:00')
        const sep      = el('span', '', ' / ')
        const duration = el('span', '', '0:00')
        wrap.append(current, sep, duration)
        this.#current  = current
        this.#duration = duration
        this.el        = wrap
    }

    setCurrent(value, clip) {
        const cur = clip ? value - clip.start : value
        this.#current.textContent = fmtTime(cur)
    }

    setDuration(start, end) {
        this.#duration.textContent = fmtTime(end - start)
    }
}
