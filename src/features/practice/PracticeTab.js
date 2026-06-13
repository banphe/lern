import { ael, dv, el, btn, swap, radio } from '../../core/dom.js'
import { Tab } from '../../shell/Tab.js'
import { Grip } from '../../core/Grip.js'
import { SequenceBar } from './sequence/SequenceBar.js'
import { SequencePanel } from './sequence/SequencePanel.js'
import { LibraryPanel } from './library/LibraryPanel.js'
import { createVoice } from './Voice.js'
import { settings } from '../../core/settings.js'

const sSwap    = 'swap btn btn-ghost btn-square'
const sBarOn   = 'swap-on fa-solid fa-chevron-up'
const sBarOff  = 'swap-off fa-solid fa-chevron-down'
const sMicOn   = 'swap-on fa-solid fa-microphone'
const sMicOff  = 'swap-off fa-solid fa-microphone-slash'
const sViewOn  = 'swap-on fa-solid fa-table-cells-large'
const sViewOff = 'swap-off fa-solid fa-folder'
const sLibBtn   = 'btn btn-ghost btn-square'
const sColBtn   = 'join-item btn btn-xs'
const sSplit    = 'flex h-full min-h-0'
const sSeqWrap  = 'flex-1 min-h-0'
const sGripBase = 'w-2 flex items-center justify-center shrink-0'
const sGripBg   = 'bg-base-300'
const sGripHover  = 'bg-base-content/40'

export class PracticeTab extends Tab {
    #player        = null
    #seq           = null
    #library       = null
    #sequencePanel = null

    constructor(player) {
        super('Practice', 'fa-play')
        this.#player = player
    }

    mount(bar, gridWrap) {
        const library       = new LibraryPanel(this.#player, () => this.#refresh())
        const sequencePanel = new SequencePanel(this.#player, () => this.#refresh())
        const voice         = createVoice({})
        const grip          = new Grip(sGripBase, sGripBg, sGripHover, 140, 'right', 'libraryWidth')

        this.#library       = library
        this.#sequencePanel = sequencePanel

        const sequenceBar = new SequenceBar(seq => this.#load(seq))

        const barSwap  = swap(sSwap, sBarOn,  sBarOff)
        const micSwap  = swap(sSwap, sMicOn,  sMicOff)
        const viewSwap = swap(sSwap, sViewOn, sViewOff)
        const libBtn   = btn('fa-images', sLibBtn)

        grip.el.classList.add('hidden')

        const showBar = (on)    => bar.classList.toggle('hidden', !on)
        const setView = (board) => sequencePanel.setMode(board ? 'board' : 'tabs')

        ael(barSwap.chk, 'change', () => {
            showBar(barSwap.chk.checked)
            settings.set('bar', barSwap.chk.checked) })
        ael(micSwap.chk, 'change', () => {
            voice.toggle()
            settings.set('mic', micSwap.chk.checked) })
        ael(viewSwap.chk, 'change', () => {
            setView(viewSwap.chk.checked)
            settings.set('boardView', viewSwap.chk.checked) })
        ael(libBtn, 'click', () => {
            const hidden = library.el.classList.toggle('hidden')
            grip.el.classList.toggle('hidden', hidden)
            libBtn.classList.toggle('btn-active', !hidden) })

        barSwap.chk.checked  = settings.get('bar', false)
        viewSwap.chk.checked = settings.get('boardView', false)
        micSwap.chk.checked  = settings.get('mic', false)
        showBar(barSwap.chk.checked)
        setView(viewSwap.chk.checked)
        if (micSwap.chk.checked) voice.toggle()
        ael(document, 'keydown', (e) => {
            if (e.key !== 'Delete') return
            if (this.content.classList.contains('hidden')) return
            if (/^(input|textarea)$/i.test(document.activeElement?.tagName)) return
            sequencePanel.removeActive()
        })

        const setCols = (n) => {
            document.documentElement.style.setProperty('--cols', n)
            settings.set('cols', n) }
        const startCols = settings.get('cols', 3)
        setCols(startCols)

        const colsWrap = dv('flex items-center gap-1 ml-auto')
        const colsIcon = el('i', 'fa-solid fa-table-columns text-base-content/50')
        const colsJoin = dv('join')
        for (const n of [2, 3, 4, 5]) {
            const r = radio('cols', String(n), sColBtn, n === startCols, () => setCols(n))
            colsJoin.append(r) }
        colsWrap.append(colsIcon, colsJoin)

        const seqWrap = dv(sSeqWrap)
        seqWrap.append(sequencePanel.el)

        const split = dv(sSplit)
        split.append(seqWrap, grip.el, library.el)
        grip.applySaved()

        gridWrap.append(split)
        bar.append(sequenceBar.el, colsWrap)
        this.dock = [barSwap.el, micSwap.el, viewSwap.el, libBtn]

        sequenceBar.load()
    }

    #load(seq) {
        this.#seq = seq
        this.#sequencePanel.load(seq)
        this.#library.render(seq)
    }

    #refresh() {
        this.#sequencePanel.render()
        this.#library.render(this.#seq)
    }
}
