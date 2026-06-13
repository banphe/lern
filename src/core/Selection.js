import { ael } from './dom.js'

// Jeden aktywny element w obrębie kolekcji kafelków/wierszy techniki.
// Trzyma aktywne id (nie element DOM), więc po przebudowie widoku
// wystarczy ponowna rejestracja, aby odtworzyć podświetlenie.
export class Selection {
    #cls
    #onPick
    #activeId = null
    #items    = []

    constructor(activeClass, onPick) {
        this.#cls    = activeClass.split(' ')
        this.#onPick = onPick
    }

    register(id, el) {
        this.#items.push({ id, el })
        ael(el, 'click', () => this.pick(id))
        this.#mark(el, id === this.#activeId)
    }

    reset() { this.#items = [] }

    pick(id) {
        this.#activeId = id
        for (const it of this.#items) this.#mark(it.el, it.id === id)
        this.#onPick(id)
    }

    get active() { return this.#activeId }

    deactivate() {
        this.#activeId = null
        for (const it of this.#items) this.#mark(it.el, false)
    }

    #mark(el, on) {
        for (const c of this.#cls) el.classList.toggle(c, on)
    }
}
