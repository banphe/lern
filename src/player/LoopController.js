export class LoopController {
    #interval = null
    #getTime  = null
    #seek     = null

    constructor({ getTime, seek }) {
        this.#getTime = getTime
        this.#seek    = seek
    }

    start(clip, onTick) {
        this.stop()
        const { start, end } = clip
        this.#interval = setInterval(() => {
            const t = this.#getTime()
            if (end != null && t >= end) {
                this.#seek(start)
                onTick(start)
                return
            }
            onTick(t)
        }, 200)
    }

    stop() {
        clearInterval(this.#interval)
        this.#interval = null
    }
}
