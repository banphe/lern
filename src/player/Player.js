import { dv } from '../core/dom.js'
import { videos } from '../model/videos.js'
import { techniques } from '../model/techniques.js'
import { confirm } from '../core/confirm.js'
import { refreshThumb } from '../core/thumb.js'
import { Controls } from './Controls.js'
import { YouTubePlayer } from './YouTubePlayer.js'
import { LoopController } from './LoopController.js'
import { TitleBar } from './TitleBar.js'
import { ChromeMask } from './ChromeMask.js'
import { CropOverlay } from './CropOverlay.js'

const sWrap       = 'flex flex-col flex-1 overflow-hidden'
const sPlayerWrap = 'relative flex-1'
const sPlayerEl   = 'w-full h-full'
const sLoading    = 'absolute inset-0 z-30 flex items-center justify-center bg-black/50 hidden'

export class Player {
    #yt          = null
    #loop        = null
    #titleBar    = null
    #currentId   = null
    #clip        = null
    #controls    = null
    #tech        = null
    #cropOverlay = null
    #loadingEl   = null
    get #slider() {return this.#controls.slider}
    el       = null
    onSliced = null

    constructor() {
        const wrap       = dv(sWrap)
        const playerWrap = dv(sPlayerWrap)
        const playerEl   = dv(sPlayerEl)
        const loadingEl  = dv(sLoading)
        const spinner    = document.createElement('span')
        spinner.className = 'loading loading-spinner loading-lg text-white'
        loadingEl.append(spinner)
        const titleBar   = new TitleBar()
        const chromeMask  = new ChromeMask()
        const cropOverlay = new CropOverlay({ onCapture: p => this.#capture(p) })

        const onPlaying = () => this.#onPlaying()
        const onPaused  = () => this.#onPaused()
        this.#yt = new YouTubePlayer({ el: playerEl, onPlaying, onPaused })

        this.#loop = new LoopController({
            getTime: () => this.#yt.getTime(),
            seek:    (t) => this.#yt.seek(t)
        })
        this.#titleBar = titleBar

        const controls = new Controls({
            onSpeed:  (rate) => this.#yt.setSpeed(rate),
            onPlay:   ()     => this.#resume(),
            onPause:  ()     => this.#pause(),
            onMute:   ()     => this.#yt.mute(),
            onUnmute: ()     => this.#yt.unmute(),
            onSeek:   (t)    => this.#yt.seek(t),
            onThumb:  ()     => { if (this.#tech) this.#cropOverlay.toggle() },
            onSlice:  ()     => this.#sliceMarkers()
        })
        this.#controls    = controls
        this.#cropOverlay = cropOverlay

        this.#loadingEl = loadingEl
        playerWrap.append(playerEl, ...chromeMask.els, cropOverlay.el, loadingEl)
        wrap.append(titleBar.el, playerWrap, controls.el)
        this.el = wrap

        this.#yt.init()
    }

    #onPlaying() {
        this.#loadingEl.classList.add('hidden')
        this.#captureDuration()
        if (!this.#controls.isPlaying()) this.#yt.pause()
    }

    #onPaused() {
        this.#loadingEl.classList.add('hidden')
        this.#captureDuration()
        this.#updateSliderRange()
        this.#slider.setValue(this.#yt.getTime())
    }

    // Długość filmu mierzona raz, przy pierwszym załadowaniu — potem czytana z bazy.
    #captureDuration() {
        const video = videos.byId(this.#currentId)
        if (!video || video.duration) return
        const d = this.#yt.getDuration()
        if (d > 0) videos.setDuration(this.#currentId, Math.round(d))
    }

    get currentTime() { return this.#yt.getTime() ?? 0 }

    playTechnique(tech) {
        this.#tech = tech
        this.play(tech.videoId, tech.start, tech.end)
        this.#titleBar.setTitle(tech.name, v => techniques.rename(tech.id, v))
    }

    play(id, start, end) {
        this.#clip = { start, end }
        this.#slider.setClip(this.#clip)
        const shouldPlay = this.#controls.isPlaying()

        if (id !== this.#currentId) {
            this.#currentId = id
            if (shouldPlay) this.#loadingEl.classList.remove('hidden')
            this.#yt.load(id, start, !shouldPlay)
        } else {
            this.#yt.seek(start)
            if (!shouldPlay) this.#yt.pause()
        }

        this.#updateSliderRange()
        this.#slider.setValue(start)
        if (shouldPlay) this.#startLoop()
    }

    #resume() {
        if (!this.#clip) return
        this.#startLoop()
    }

    #pause() {
        this.#loop.stop()
        this.#yt.pause()
    }

    #updateSliderRange() {
        if (!this.#clip) return
        this.#slider.setRange(this.#clip.start, this.#clip.end ?? this.#clip.start + 10)
    }

    // Podgląd granicy edytowanej na liście — przewija do niej i pauzuje na klatce.
    // Wołane tylko dla aktualnie załadowanej techniki.
    setBound(which, t) {
        if (!this.#clip) return
        this.#clip[which] = t
        this.#loop.stop()
        this.#controls.setPlayState(false)
        this.#yt.seek(t)
        this.#yt.pause()
        this.#updateSliderRange()
        this.#slider.setValue(t)
    }

    // Tnie aktywny fragment na techniki wg kresek: każda kreska = start, następna = koniec,
    // ostatnia kreska = start, a koniec na końcu aktywnego fragmentu. Zapis po potwierdzeniu.
    async #sliceMarkers() {
        const id    = this.#currentId
        const marks = this.#slider.markers
        if (!id || !marks.length) return

        const end    = this.#clip?.end ?? marks[marks.length - 1]
        const ranges = marks.map((t, i) => ({
            start: t,
            end:   i < marks.length - 1 ? marks[i + 1] : end
        }))

        const video = videos.byId(id)
        const msg   = `Utworzyć ${ranges.length} fragmentów z filmu „${video?.title ?? id}"?`
        if (!await confirm(msg, 'Zapisz')) return

        for (const r of ranges) techniques.addRange(id, r.start, r.end)
        this.#slider.clearMarkers()
        this.onSliced?.()
    }

    #startLoop() {
        this.#controls.setPlayState(true)
        this.#yt.play()
        this.#loop.start(this.#clip, t => this.#slider.setValue(t))
    }

    async #capture({ x, y, width, height }) {
        if (!this.#tech) return
        const filename = `${this.#tech.id}.jpg`
        const body     = JSON.stringify({ x, y, width, height, filename })
        const res      = await fetch('/screenshot', {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body,
        })
        if (!res.ok) return
        techniques.setThumb(this.#tech.id, Math.round(this.#yt.getTime()))
        refreshThumb(this.#tech.id)
        this.#cropOverlay.hide()
    }
}
