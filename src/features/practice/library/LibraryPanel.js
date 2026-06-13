import { dv, el, ael } from '../../../core/dom.js'
import { techThumb } from '../../../core/thumb.js'
import { techniques } from '../../../model/techniques.js'
import { videos } from '../../../model/videos.js'
import { sequences } from '../../../model/sequences.js'
import { techDrop, dragStart } from '../dnd.js'

const sPanel = 'hidden w-72 shrink-0 overflow-y-auto flex flex-col gap-2 pl-2'
const sBlock = 'flex flex-col gap-1'
const sHead  = 'bg-base-content/10 px-2 py-1 text-sm font-medium select-none'
const sGrid  = 'grid grid-cols-[repeat(var(--cols),1fr)] gap-2'
const sThumb = 'w-full aspect-video object-cover cursor-pointer'

export class LibraryPanel {
    el         = null
    #player    = null
    #refresh   = null
    #sortables = []

    constructor(player, refresh) {
        this.#player  = player
        this.#refresh = refresh
        this.el = dv(sPanel)
    }

    render(seq) {
        this.#clear()
        const used   = sequences.techIds(seq)
        const blocks = []
        for (const video of videos.all()) {
            const techs = techniques.byVideo(video.id)
                .filter(t => !used.has(t.id))
            if (!techs.length) continue
            blocks.push(this.#block(video, techs))
        }
        this.el.replaceChildren(...blocks)
    }

    #block(video, techs) {
        const head = el('div', sHead, video.title)
        const grid = dv(sGrid)
        for (const tech of techs) grid.append(this.#thumb(tech))

        this.#sortables.push(new Sortable(grid, {
            group:     { name: 'techs', pull: true, put: false },
            animation: 150,
            sort:      false,
            draggable: 'img',
            onStart:   dragStart,
            onEnd:     techDrop(this.#refresh),
        }))

        const block = dv(sBlock)
        block.append(head, grid)
        return block
    }

    #clear() {
        for (const s of this.#sortables) s.destroy()
        this.#sortables = []
    }

    #thumb(tech) {
        const img = techThumb(tech.id, sThumb)
        ael(img, 'click', () => this.#player.playTechnique(tech))
        return img
    }
}
