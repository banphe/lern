import { el, dv, ael } from '../../core/dom.js'
import { TimeDisplay } from './TimeDisplay.js'

const sProgressWrap  = 'relative flex-1 h-5'
const sProgressTrack = 'absolute inset-x-0 h-1 top-1/2 -translate-y-1/2 rounded-full bg-base-300'
const sProgressDot   = 'absolute w-3 h-3 rounded-full bg-primary pointer-events-none top-1/2 -translate-y-1/2 -translate-x-1/2 z-30'
const sProgressInput = 'absolute inset-0 opacity-0 cursor-pointer w-full'
const sMarker        = 'absolute top-1/2 h-5 w-3 -translate-y-1/2 -translate-x-1/2 z-20 flex justify-center cursor-pointer'
const sLine          = 'w-0.5 h-full bg-secondary rounded'
const sLineOn        = 'w-1 h-full bg-primary rounded'

const toPct = (t, min, max) => (t - min) / (max - min) * 100

export class Slider {
    #progress = null
    #dot      = null
    #time     = null
    #clip     = null
    #onSeek   = null
    #markers  = []
    #selected = null

    get #min() {return Number(this.#progress.min)}
    get #max() {return Number(this.#progress.max)}

    el = null

    constructor({ onSeek }) {
        const progressWrap  = dv(sProgressWrap)
        const progressTrack = dv(sProgressTrack)
        const dot           = dv(sProgressDot)
        const time          = new TimeDisplay()

        this.#dot    = dot
        this.#time   = time
        this.#onSeek = onSeek

        const progress = el('input', sProgressInput)
        progress.type  = 'range'
        progress.step  = 0.1
        progress.min   = 0
        progress.max   = 100
        progress.value = 0
        this.#progress = progress

        ael(progress, 'input', () => {
            this.#deselect()
            onSeek(Number(progress.value))
            this.#updateDot()
        })

        progressWrap.append(progressTrack, dot, progress)
        this.el = progressWrap
    }

    #updateDot() {
        const range = this.#max - this.#min
        if (range <= 0) return
        const pct = toPct(Number(this.#progress.value), this.#min, this.#max)
        this.#dot.style.left = `${pct}%`
        this.#time.setCurrent(Number(this.#progress.value), this.#clip)
        if (this.#clip)
            this.#time.setDuration(this.#clip.start, this.#clip.end)
        else
            this.#time.setDuration(0, this.#max)
    }

    setClip(clip) {this.#clip = clip}

    setRange(min, max) {
        this.#progress.min = min
        this.#progress.max = max
        this.#updateDot()
        this.#markers.forEach(m => this.#positionMarker(m))
    }

    setValue(t) {
        this.#progress.value = t
        this.#updateDot()
    }

    // przesuwa kropkę o delta sek (klamrowane do zakresu) i seekuje player;
    // gdy kreska jest zaznaczona — jedzie razem z kropką
    step(delta) {
        const min = this.#min
        const max = this.#max
        const v   = Math.max(min, Math.min(max, Number(this.#progress.value) + delta))
        this.#progress.value = v
        if (this.#selected) {
            this.#selected.t = v
            this.#positionMarker(this.#selected)
        }
        this.#onSeek?.(v)
        this.#updateDot()
    }

    // stawia kreskę w aktualnej pozycji kropki (bez zaznaczania)
    addMarker() {
        const t = Number(this.#progress.value)
        this.#markers.push(this.#createMarker(t))
    }

    #createMarker(t) {
        const outer = dv(sMarker)
        const line  = dv(sLine)
        outer.append(line)
        const m = { t, el: outer, line }
        ael(outer, 'click', e => { e.stopPropagation(); this.#toggle(m) })
        this.#positionMarker(m)
        this.el.append(outer)
        return m
    }

    #positionMarker(m) {
        const min = this.#min
        const max = this.#max
        if (max <= min) return
        const out = m.t < min || m.t > max
        m.el.style.display = out ? 'none' : ''
        if (!out) m.el.style.left = `${toPct(m.t, min, max)}%`
    }

    #toggle(m) {
        if (this.#selected === m) { this.#deselect(); return }
        this.#select(m)
    }

    // zaznacza kreskę: kropka i odtwarzanie wracają na nią
    #select(m) {
        if (this.#selected) this.#selected.line.className = sLine
        this.#selected = m
        m.line.className = sLineOn
        this.#progress.value = m.t
        this.#onSeek?.(m.t)
        this.#updateDot()
    }

    #deselect() {
        if (!this.#selected) return
        this.#selected.line.className = sLine
        this.#selected = null
    }

    // czasy kresek (rosnąco) — do cięcia na fragmenty
    get markers() {
        return this.#markers.map(m => m.t).sort((a, b) => a - b)
    }

    clearMarkers() {
        this.#markers.forEach(m => m.el.remove())
        this.#markers  = []
        this.#selected = null
    }

    get timeEl() {return this.#time.el}
}
