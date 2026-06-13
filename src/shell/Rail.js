import { dv, btn, ael, sBorder } from '../core/dom.js'

const sRail    = `flex flex-col gap-1 p-1 bg-base-300 border-r ${sBorder} shrink-0`
const sRailBtn = 'btn btn-ghost btn-square'
const sActive  = 'btn-active'
const sDock    = 'flex flex-col gap-1 mt-auto pt-1 border-t border-base-content/10'
const sPanel   = 'flex flex-col overflow-hidden w-[750px] shrink-0'
const sHidden  = 'hidden'

export class Rail {
    rail  = null
    panel = null
    #tabs    = []
    #buttons = []
    #dock    = null
    #active  = -1

    constructor(tabs) {
        this.#tabs = tabs

        const rail  = dv(sRail)
        const panel = dv(sPanel)
        const dock  = dv(sDock)

        tabs.forEach((tab, i) => {
            const b = btn(tab.icon, sRailBtn)
            b.title = tab.name
            ael(b, 'click', () => this.#select(i))
            rail.append(b)
            this.#buttons.push(b)

            tab.content.classList.add(sHidden)
            panel.append(tab.content)
        })

        rail.append(dock)

        this.rail  = rail
        this.panel = panel
        this.#dock = dock
    }

    start() { this.#select(0) }

    #select(i) {
        if (i === this.#active) return

        this.#tabs[this.#active]?.content.classList.add(sHidden)
        this.#buttons[this.#active]?.classList.remove(sActive)

        const tab = this.#tabs[i]
        tab.init()
        tab.content.classList.remove(sHidden)
        this.#buttons[i].classList.add(sActive)
        this.#active = i

        this.#dock.replaceChildren(...tab.dock)
        this.#dock.classList.toggle(sHidden, tab.dock.length === 0)
    }
}
