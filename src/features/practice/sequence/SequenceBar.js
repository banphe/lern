import { dv, ael, fillOptions } from '../../../core/dom.js'
import { Actions } from '../../../core/Actions.js'
import { sequences } from '../../../model/sequences.js'
import { textPrompt } from '../../../core/prompt.js'
import { settings } from '../../../core/settings.js'

const sBar    = 'flex gap-2 items-center'
const sSelect = 'select select-sm'

export class SequenceBar {
    el        = null
    #select   = null
    #actions  = null
    #onChange = null

    constructor(onChange) {
        this.#onChange = onChange

        const select     = document.createElement('select')
        select.className = sSelect

        this.#actions = new Actions([
            { icon: 'fa-plus',  on: () => this.#new() },
            { icon: 'fa-pen',   on: () => this.#rename(), needsActive: true },
            { icon: 'fa-copy',  on: () => this.#dupe(),   needsActive: true },
            { icon: 'fa-trash', on: () => this.#delete(), needsActive: true },
        ])

        ael(select, 'change', () => this.#emit())

        const bar = dv(sBar)
        bar.append(select, this.#actions.el)

        this.el      = bar
        this.#select = select
    }

    load() {
        this.#fill()
        const saved = settings.get('sequence')
        if (saved && sequences.byName(saved)) this.#select.value = saved
        this.#emit()
    }

    #fill() {
        fillOptions(this.#select, sequences.all(), 'name', 'name')
    }

    #current() {
        return sequences.byName(this.#select.value)
    }

    #emit() {
        const seq = this.#current()
        this.#actions.setHasActive(!!seq)
        if (seq) settings.set('sequence', seq.name)
        this.#onChange?.(seq)
    }

    async #promptName(title, action, value = '') {
        let msg = title
        while (true) {
            const name = await textPrompt(msg, value)
            if (!name) return null
            const ok = action(name)
            if (ok) return ok
            msg   = 'Nazwa zajęta — podaj inną:'
            value = name
        }
    }

    async #new() {
        const make = n => sequences.create(n)
        const seq  = await this.#promptName('Nazwa nowej sekwencji:', make)
        if (!seq) return
        this.#fill()
        this.#select.value = seq.name
        this.#emit()
    }

    async #rename() {
        const seq = this.#current()
        if (!seq) return
        const set = n => n === seq.name || sequences.rename(seq, n)
        const ok  = await this.#promptName('Nowa nazwa:', set, seq.name)
        if (!ok) return
        this.#fill()
        this.#select.value = seq.name
        settings.set('sequence', seq.name)
    }

    #dupe() {
        const seq = this.#current()
        if (!seq) return
        const copy = sequences.duplicate(seq)
        this.#fill()
        this.#select.value = copy.name
        this.#emit()
    }

    async #delete() {
        const seq = this.#current()
        if (!seq) return
        sequences.remove(seq)
        this.#fill()
        this.#emit()
    }
}
