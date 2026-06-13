import { dv } from '../core/dom.js'

const sTop  = 'absolute top-0 left-0 right-0 h-[52px] z-10 bg-black'
const sBot  = 'absolute bottom-0 left-0 right-0 h-[48px] z-10 bg-black'
const sFull = 'absolute inset-0 z-10'

export class ChromeMask {
    els = []

    constructor() {
        this.els = [dv(sTop), dv(sBot), dv(sFull)]
    }
}
