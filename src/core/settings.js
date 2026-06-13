const KEY = 'tajski:ui'

const read = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || {} }
    catch { return {} }
}

const state = read()

export const settings = {
    get: (key, fallback = null) => state[key] ?? fallback,

    set: (key, value) => {
        state[key] = value
        try { localStorage.setItem(KEY, JSON.stringify(state)) }
        catch {} },
}
