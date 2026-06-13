import { el, dv, ael, btn, stepGroup, fillOptions } from '../../core/dom.js'
import { fmtTime } from '../../core/time.js'
import { Tab } from '../../shell/Tab.js'
import { Selection } from '../../core/Selection.js'
import { techThumb, removeThumb, copyThumb } from '../../core/thumb.js'
import { confirm } from '../../core/confirm.js'
import { videos } from '../../model/videos.js'
import { techniques } from '../../model/techniques.js'
import { sequences } from '../../model/sequences.js'
import { textPrompt } from '../../core/prompt.js'

const sBtn      = 'btn btn-sm'
const sSelect   = 'select select-sm flex-1'
const sListWrap = 'h-full overflow-y-auto'
const sList     = 'list'
const sRow      = 'group list-row flex items-stretch gap-3 py-2 cursor-pointer hover:bg-base-200'
const sThumb    = 'h-14 aspect-video object-cover rounded shrink-0'
const sCol      = 'flex flex-col flex-1 min-w-0 justify-center gap-1.5'
const sHead     = 'flex items-center gap-2'
const sName     = 'flex-1 truncate font-medium'
const sDup      = 'fa-regular fa-copy text-sm cursor-pointer text-base-content/40 hover:text-base-content opacity-0 group-hover:opacity-100 transition-opacity'
const sDel      = 'fa-solid fa-trash text-sm cursor-pointer text-base-content/40 hover:text-error opacity-0 group-hover:opacity-100 transition-opacity'
const sActive   = 'bg-primary/10'

const sTrim     = 'flex items-center gap-2'
const sEdge     = 'text-[10px] font-mono tabular-nums text-base-content/50 shrink-0'
const sTrack    = 'relative flex-1 min-w-0 h-1.5 rounded-full bg-base-300'
const sFrag     = 'absolute inset-y-0 rounded-full bg-primary'
const sStep     = 'flex gap-0.5 shrink-0'
const sStepBtn  = 'btn btn-square btn-xs h-5 min-h-0 w-5 p-0 text-base-content/60 hover:text-base-content'

const STEP = 1

export class FragmenterTab extends Tab {
    #player = null
    #list   = null
    #select = null
    #sel    = null

    constructor(player) {
        super('Fragmenter', 'fa-scissors')
        this.#player = player
    }

    mount(bar, gridWrap) {
        const select   = document.createElement('select')
        const btnVideo = btn('fa-film', sBtn)
        const btnPlus  = btn('fa-plus', sBtn)
        const list     = el('ul', sList)
        const listWrap = dv(sListWrap)

        select.className = sSelect
        listWrap.append(list)
        this.#select = select
        this.#list   = list
        this.#sel    = new Selection(sActive, id =>
            this.#player.playTechnique(techniques.byId(id)))

        this.#player.onSliced = () => this.#renderList()

        const fill = () => fillOptions(select, videos.all(), 'id', 'title')
        fill()
        this.#renderList()

        ael(select, 'change', () => this.#renderList())

        ael(btnVideo, 'click', async () => {
            const id = await textPrompt('YouTube video ID:')
            if (!id) return
            const title = await textPrompt('Tytuł:')
            if (!title) return
            videos.add(id, title)
            fill()
            select.value = id
            this.#renderList()
        })

        ael(btnPlus, 'click', () => {
            const tech = techniques.add(select.value, this.#player.currentTime)
            this.#renderList()
            this.#sel.pick(tech.id)
        })

        bar.append(select, btnVideo, btnPlus)
        gridWrap.append(listWrap)
    }

    #row(tech, dur) {
        const li   = el('li', sRow)
        const img  = techThumb(tech.id, sThumb)
        const col  = dv(sCol)
        const head = dv(sHead)
        const name = el('span', sName, tech.name)
        const dup  = el('i', sDup)
        const del  = el('i', sDel)
        ael(dup, 'click', (e) => { e.stopPropagation(); this.#duplicate(tech) })
        ael(del, 'click', (e) => { e.stopPropagation(); this.#delete(tech) })
        head.append(name, dup, del)
        col.append(head, this.#trim(tech, dur))
        li.append(img, col)
        return li
    }

    #trim(tech, dur) {
        const wrap  = dv(sTrim)
        const start = el('span', sEdge, fmtTime(tech.start))
        const end   = el('span', sEdge, fmtTime(tech.end))
        const track = dv(sTrack)
        const frag  = dv(sFrag)
        track.append(frag)

        const draw = () => {
            const span = dur > 0 ? dur : tech.end || 1
            frag.style.left   = `${tech.start / span * 100}%`
            frag.style.width  = `${(tech.end - tech.start) / span * 100}%`
            start.textContent = fmtTime(tech.start)
            end.textContent   = fmtTime(tech.end)
        }
        draw()

        const lo = this.#stepper(tech, 'start', dur, draw)
        const hi = this.#stepper(tech, 'end', dur, draw)
        wrap.append(start, lo, track, hi, end)
        return wrap
    }

    #stepper(tech, which, dur, draw) {
        const minus = btn('fa-minus', sStepBtn)
        const plus  = btn('fa-plus', sStepBtn)
        return stepGroup(sStep, minus, plus,
            d => this.#nudge(tech, which, d * STEP, dur, draw))
    }

    #nudge(tech, which, delta, dur, draw) {
        const value = this.#clampEdge(tech, which, tech[which] + delta, dur)
        techniques.setBound(tech.id, which, value)
        draw()
        if (this.#sel.active === tech.id)
            this.#player.setBound(which, value)
    }

    #clampEdge(tech, which, t, dur) {
        if (which === 'start') return Math.max(0, Math.min(t, tech.end))
        const max = dur > 0 ? dur : Infinity
        return Math.min(max, Math.max(t, tech.start))
    }

    #deleteMsg(tech) {
        const uses = sequences.usage(tech.id)
        if (!uses.length)
            return `Usunąć technikę „${tech.name}"?`
        const seqs = [...new Set(uses.map(u => u.seq))].join(', ')
        return `„${tech.name}" jest używana ${uses.length}× `
             + `(sekwencje: ${seqs}). Usunąć wraz z tymi wystąpieniami?`
    }

    async #delete(tech) {
        const ok = await confirm(this.#deleteMsg(tech), 'Usuń')
        if (!ok) return
        sequences.purgeTech(tech.id)
        techniques.remove(tech.id)
        removeThumb(tech.id)
        this.#renderList()
    }

    #duplicate(tech) {
        const copy = techniques.duplicate(tech.id)
        if (!copy) return
        copyThumb(tech.id, copy.id)
        this.#renderList()
        this.#sel.pick(copy.id)
    }

    #renderList() {
        const id    = this.#select.value
        const techs = techniques.byVideo(id)
        const video = videos.byId(id)
        const dur   = video?.duration ?? techs.reduce((m, t) => Math.max(m, t.end), 0)
        this.#sel.reset()
        const rows  = techs.map(t => {
            const li = this.#row(t, dur)
            this.#sel.register(t.id, li)
            return li
        })
        this.#list.replaceChildren(...rows)
    }
}
