import { data } from './data.js'

const nextId = () =>
    data.techniques.reduce((m, t) => Math.max(m, t.id), 0) + 1

const setField = (id, field, value) => {
    const tech = data.techniques.find(t => t.id === id)
    if (tech) tech[field] = value }

export const techniques = {
    byId: (id) => data.techniques.find(t => t.id === id),

    byVideo: (videoId) =>
        data.techniques
            .filter(t => t.videoId === videoId)
            .sort((a, b) => a.start - b.start),

    add: (videoId, start) => {
        const s    = Math.floor(start)
        const tech = {
            id:      nextId(),
            videoId,
            name:    'Nowa technika',
            start:   s,
            end:     s + 5,
            thumb:   0,
        }
        data.techniques.push(tech)
        return tech },

    addRange: (videoId, start, end) => {
        const tech = {
            id:      nextId(),
            videoId,
            name:    'Nowa technika',
            start,
            end,
            thumb:   0,
        }
        data.techniques.push(tech)
        return tech },

    rename:   (id, name)         => setField(id, 'name', name),
    setThumb: (id, second)       => setField(id, 'thumb', second),
    setBound: (id, which, value) => setField(id, which, value),

    duplicate: (id) => {
        const src = data.techniques.find(t => t.id === id)
        if (!src) return null
        const tech = { ...src, id: nextId() }
        data.techniques.push(tech)
        return tech },

    remove: (id) => {
        const i = data.techniques.findIndex(t => t.id === id)
        if (i !== -1) data.techniques.splice(i, 1) },
}
