import { ael } from '../core/dom.js'

const sOverlay = 'absolute inset-0 overflow-hidden hidden z-20'
const sCrop    = 'absolute border-2 border-white cursor-move select-none'
const sHandle  = 'absolute -bottom-1 -right-1 w-5 h-5 cursor-se-resize'
const sHint    = 'absolute bottom-4 left-1/2 -translate-x-1/2 text-white/70 text-xs pointer-events-none select-none bg-black/30 px-2 py-1'

export class CropOverlay {
    el         = null
    #crop      = null
    #onCapture = null
    #loading   = false

    constructor({ onCapture }) {
        this.#onCapture = onCapture

        const overlay = document.createElement('div')
        const crop    = document.createElement('div')
        const handle  = document.createElement('div')
        const hint    = document.createElement('div')

        overlay.className    = sOverlay
        crop.className       = sCrop
        handle.className     = sHandle
        handle.style.cssText = 'border-right:2px solid rgba(255,255,255,0.7);border-bottom:2px solid rgba(255,255,255,0.7)'
        crop.style.boxShadow = '0 0 0 9999px rgba(0,0,0,0.5)'
        hint.className       = sHint
        hint.textContent     = '↵ Enter'

        crop.append(handle)
        overlay.append(crop, hint)

        this.#crop = crop
        this.el    = overlay

        this.#initMove(overlay, crop, handle)
        this.#initResize(overlay, crop, handle)

        ael(document, 'keydown', e => {
            if (e.key === 'Escape') { this.hide(); return }
            if (e.key === 'Enter' && !overlay.classList.contains('hidden')) this.#capture()
        })
        ael(overlay, 'click', e => { if (e.target === overlay) this.hide() })
    }

    #initMove(overlay, crop, handle) {
        let active = false
        let offX   = 0
        let offY   = 0
        ael(crop, 'pointerdown', e => {
            if (handle.contains(e.target)) return
            active = true
            offX   = e.clientX - crop.offsetLeft
            offY   = e.clientY - crop.offsetTop
            crop.setPointerCapture(e.pointerId)
        })
        ael(crop, 'pointermove', e => {
            if (!active) return
            const maxX = overlay.clientWidth  - crop.offsetWidth
            const maxY = overlay.clientHeight - crop.offsetHeight
            crop.style.left = Math.max(0, Math.min(maxX, e.clientX - offX)) + 'px'
            crop.style.top  = Math.max(0, Math.min(maxY, e.clientY - offY)) + 'px'
        })
        ael(crop, 'lostpointercapture', () => { active = false })
    }

    #initResize(overlay, crop, handle) {
        let active = false
        ael(handle, 'pointerdown', e => {
            e.stopPropagation()
            active = true
            handle.setPointerCapture(e.pointerId)
        })
        ael(handle, 'pointermove', e => {
            if (!active) return
            const ob   = overlay.getBoundingClientRect()
            const maxW = ob.width  - crop.offsetLeft
            const maxH = ob.height - crop.offsetTop
            const rawW = e.clientX - ob.left - crop.offsetLeft
            const w    = Math.max(80, Math.min(maxW, rawW))
            const h    = Math.min(maxH, w / (16 / 9))
            crop.style.width  = (h * 16 / 9) + 'px'
            crop.style.height = h + 'px'
        })
        ael(handle, 'lostpointercapture', () => { active = false })
    }

    async #capture() {
        if (this.#loading) return
        this.#loading = true

        const rect   = this.#crop.getBoundingClientRect()
        const chrome = window.outerHeight - window.innerHeight
        const coords = {
            x:      Math.round(rect.left + window.screenX),
            y:      Math.round(rect.top  + window.screenY + chrome),
            width:  Math.round(rect.width),
            height: Math.round(rect.height),
        }

        this.hide()
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))

        try {
            await this.#onCapture(coords)
        } finally {
            this.#loading = false
        }
    }

    #center() {
        const ow = this.el.clientWidth
        const oh = this.el.clientHeight
        const w  = ow * 0.7
        const h  = w / (16 / 9)
        this.#crop.style.width  = w + 'px'
        this.#crop.style.height = h + 'px'
        this.#crop.style.left   = ((ow - w) / 2) + 'px'
        this.#crop.style.top    = ((oh - h) / 2) + 'px'
    }

    show()   { this.el.classList.remove('hidden'); requestAnimationFrame(() => this.#center()) }
    hide()   { this.el.classList.add('hidden') }
    toggle() { this.el.classList.contains('hidden') ? this.show() : this.hide() }
}
