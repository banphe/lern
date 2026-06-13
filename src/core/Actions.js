import { dv, btn, ael } from './dom.js'

const sJoin    = 'join'
const sBtnJoin = 'btn btn-sm join-item'

export class Actions {
    el      = null
    #active = []

    constructor(specs) {
        const join = dv(sJoin)

        for (const { icon, on, needsActive } of specs) {
            const b = btn(icon, sBtnJoin)
            ael(b, 'click', on)
            join.append(b)
            if (needsActive) this.#active.push(b)
        }

        this.el = join
    }

    setHasActive(has) {
        for (const b of this.#active) b.disabled = !has
    }
}
