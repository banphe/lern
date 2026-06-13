import { el, dv, ael } from '../../../core/dom.js'
import { sectionTab, sTabIdle, sTabActive } from './SectionTab.js'

const sWrap = 'flex items-end gap-1 flex-wrap'
const sTabs = 'flex items-end gap-1'
const sAdd  = 'btn btn-ghost btn-sm'

const sDiv = (side) => `absolute ${side} inset-y-1.5 w-px bg-base-content/20`

export class SectionNav {
    el        = null
    #cb       = null
    #tabsEl   = null
    #sortable = null
    #tabs     = []
    #dividers = []
    #trailing = null

    constructor(cb) {
        this.#cb = cb

        this.#tabsEl = dv(sTabs)
        this.#tabsEl.setAttribute('role', 'tablist')

        const addBtn = el('button', sAdd)
        addBtn.append(el('i', 'fa-solid fa-plus'))
        ael(addBtn, 'click', () => this.#cb.onAdd())

        const wrap = dv(sWrap)
        wrap.append(this.#tabsEl, addBtn)
        this.el = wrap
    }

    render(sections, active) {
        this.#sortable?.destroy()
        this.#tabsEl.replaceChildren()
        this.#tabs     = []
        this.#dividers = []
        this.#trailing = null

        const canDelete = sections.length > 1
        for (const section of sections) {
            const tab = sectionTab(section, {
                canDelete,
                onSelect: this.#cb.onSelect,
                onDelete: this.#cb.onDelete,
                onRename: this.#cb.onRename,
            })
            const divider = dv(sDiv('-left-0.5'))
            tab.prepend(divider)

            this.#tabsEl.append(tab)
            this.#tabs.push(tab)
            this.#dividers.push(divider)
        }

        const last = this.#tabs[this.#tabs.length - 1]
        if (last) {
            this.#trailing = dv(sDiv('-right-0.5'))
            last.append(this.#trailing)
        }

        this.setActive(active)

        this.#sortable = new Sortable(this.#tabsEl, {
            animation:       150,
            draggable:       '[role="tab"]',
            filter:          '[data-close]',
            preventOnFilter: false,
            onEnd: (e) => this.#cb.onReorder(e.oldIndex, e.newIndex, e.item.__section)
        })
    }

    // Krótka kreska w przerwie przed tabem — jak w Chrome. Chowana przy pierwszym
    // tabie oraz po obu stronach aktywnego. Ostatni tab dostaje kreskę "domykającą"
    // po prawej (chowaną gdy sam jest aktywny — wtedy domyka go własna ramka).
    setActive(active) {
        this.#tabs.forEach((tab, i) => {
            const on = tab.__section === active
            tab.className = on ? sTabActive : sTabIdle

            const prevOn = i > 0 && this.#tabs[i - 1].__section === active
            const show   = i > 0 && !on && !prevOn
            this.#dividers[i].style.visibility = show ? 'visible' : 'hidden'
        })

        if (this.#trailing) {
            const lastOn = this.#tabs[this.#tabs.length - 1].__section === active
            this.#trailing.style.visibility = lastOn ? 'hidden' : 'visible'
        }
    }
}
