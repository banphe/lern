import { dv, el, ael } from '../../../core/dom.js'
import { techThumb } from '../../../core/thumb.js'
import { groups } from '../../../model/groups.js'
import { textPrompt } from '../../../core/prompt.js'
import { techDrop, dragStart } from '../dnd.js'

const sWrap      = 'flex flex-col gap-1'
const sHead      = 'group flex items-center gap-2 bg-base-content/10 px-2 py-1 cursor-grab'
const sName      = 'text-sm font-medium select-none'
const sDel       = 'fa-solid fa-trash text-sm cursor-pointer ml-auto text-base-content/40 hover:text-error opacity-0 group-hover:opacity-100 transition-opacity'
const sTilesWrap = 'grid grid-cols-[repeat(var(--cols),1fr)] gap-2 min-h-20 pl-2'
const sThumb     = 'w-full aspect-video object-cover cursor-pointer'

export class GroupPanel {
    el         = null
    #group     = null
    #section   = null
    #onChange  = null
    #selection = null
    #sortable  = null

    constructor(group, section, onChange, selection) {
        this.#group     = group
        this.#section   = section
        this.#onChange  = onChange
        this.#selection = selection

        const name = el('span', sName, group.name)
        ael(name, 'dblclick', () => this.#rename())

        const del = el('i', sDel)
        ael(del, 'click', () => this.#delete())

        const head = dv(sHead)
        head.dataset.dragHandle = ''
        head.append(name, del)

        const tilesWrap   = dv(sTilesWrap)
        tilesWrap.__group = group
        for (const techId of group.techs) {
            const img = techThumb(techId, sThumb)
            tilesWrap.append(img)
            this.#selection.register(techId, img)
        }

        this.#sortable = new Sortable(tilesWrap, {
            group:     'techs',
            animation: 150,
            onStart:   dragStart,
            onEnd:     techDrop(this.#onChange),
        })

        const wrap = dv(sWrap)
        wrap.append(head, tilesWrap)
        this.el = wrap
    }

    async #rename() {
        const name = await textPrompt('Nowa nazwa grupy:', this.#group.name)
        if (!name || name === this.#group.name) return
        groups.rename(this.#group, name)
        this.#onChange()
    }

    #delete() {
        groups.remove(this.#section, this.#group)
        this.#onChange()
    }

    destroy() {
        this.#sortable?.destroy()
    }
}
