import { el, dv, ael, swap, radio, btn, stepGroup } from '../core/dom.js'
import { Slider } from './slider/Slider.js'

const STEP      = 1

const sBar      = 'flex gap-4 px-2 py-4 bg-base-100 shrink-0 items-center'
const sJoin     = 'join'
const sJoinItem = 'join-item btn btn-sm'
const sSwap     = 'swap cursor-pointer w-8 h-8 place-items-center'
const sSwapOn   = 'swap-on fa-solid fa-pause'
const sSwapOff  = 'swap-off fa-solid fa-play'
const sMuteOn   = 'swap-on fa-solid fa-volume-xmark'
const sMuteOff  = 'swap-off fa-solid fa-volume-high'
const sDivider  = 'w-px self-stretch bg-base-300'
const sThumb    = 'btn btn-sm btn-ghost btn-square opacity-50 hover:opacity-100'
const sMark     = 'btn btn-sm btn-ghost btn-square opacity-50 hover:opacity-100'

export class Controls {
    #playChk = null
    slider   = null
    el       = null

    constructor({ onSpeed, onPlay, onPause, onMute, onUnmute, onSeek, onThumb, onSlice }) {
        const bar      = dv(sBar)
        const speeds   = dv(sJoin)
        const divider  = dv(sDivider)
        const slider   = new Slider({ onSeek })

        const { el: swapEl,     chk: playChk } = swap(sSwap, sSwapOn, sSwapOff)
        const { el: muteSwapEl, chk: muteChk } = swap(sSwap, sMuteOn, sMuteOff)

        for (const s of [1, 2, 3])
            speeds.append(radio('speed', `${s}x`, sJoinItem, s === 1, () => onSpeed(s)))

        ael(playChk, 'change', () => playChk.checked ? onPlay() : onPause())
        ael(muteChk, 'change', () => muteChk.checked ? onMute() : onUnmute())

        const minus = el('button', sJoinItem, '−')
        const plus  = el('button', sJoinItem, '+')
        const steps = stepGroup(sJoin, minus, plus, d => slider.step(d * STEP))

        const markBtn = btn('fa-flag', sMark)
        ael(markBtn, 'click', () => slider.addMarker())

        const sliceBtn = btn('fa-scissors', sMark)
        ael(sliceBtn, 'click', () => onSlice?.())

        const thumbBtn = btn('fa-camera', sThumb)
        ael(thumbBtn, 'click', () => onThumb?.())

        this.#playChk = playChk
        this.slider   = slider

        bar.append(swapEl, muteSwapEl, speeds, slider.el, slider.timeEl, divider, steps, markBtn, sliceBtn, thumbBtn)
        this.el = bar
    }

    isPlaying()     {return this.#playChk.checked}
    setPlayState(v) {this.#playChk.checked = v}
}
