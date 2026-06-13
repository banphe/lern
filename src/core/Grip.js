import { dv, ael } from './dom.js'
import { settings } from './settings.js'

const sSvg = `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4' stroke='black' stroke-width='1.5' fill='none'/></svg>`

export class Grip {
    el          = null
    #dragging   = false
    #startX     = 0
    #startWidth = 0
    #min        = 0
    #side       = 'left'
    #key        = null

    constructor(base, bg, hover, min = 50, side = 'left', key = null) {
        const grip = dv(`${base} ${bg}`)
        grip.style.cursor = `url("data:image/svg+xml,${encodeURIComponent(sSvg)}") 12 12, col-resize`

        this.el    = grip
        this.#min  = min
        this.#side = side
        this.#key  = key

        ael(grip, 'mouseenter', () => { grip.classList.remove(bg);    grip.classList.add(hover) })
        ael(grip, 'mouseleave', () => { grip.classList.remove(hover); grip.classList.add(bg) })
        ael(grip, 'pointerdown',        e => this.#down(e))
        ael(grip, 'pointermove',        e => this.#move(e))
        ael(grip, 'lostpointercapture', () => this.#up())
    }

    // Panel, którego szerokość regulujemy: lewy sąsiad albo prawy sąsiad gripa.
    #target() {
        return this.#side === 'left'
            ? this.el.previousElementSibling
            : this.el.nextElementSibling
    }

    #down(e) {
        this.#dragging   = true
        this.#startX     = e.clientX
        this.#startWidth = this.#target().getBoundingClientRect().width
        this.el.setPointerCapture(e.pointerId)
        document.body.style.userSelect = 'none'
    }

    #move(e) {
        if (!this.#dragging) return
        const delta = e.clientX - this.#startX
        const sign  = this.#side === 'left' ? 1 : -1
        const width = Math.max(this.#min, this.#startWidth + sign * delta)
        this.#target().style.width = width + 'px'
    }

    #up() {
        this.#dragging = false
        document.body.style.userSelect = ''
        if (!this.#key) return
        settings.set(this.#key, this.#target().getBoundingClientRect().width)
    }

    applySaved() {
        if (!this.#key) return
        const width = settings.get(this.#key)
        if (width) this.#target().style.width = width + 'px'
    }
}
