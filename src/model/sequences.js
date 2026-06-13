import { data } from './data.js'

const exists = (name, except) => data.sequences.some(s => s !== except && s.name === name)

const freeName = (base) => {
    if (!exists(base)) return base
    let n = 2
    while (exists(`${base} ${n}`)) n++
    return `${base} ${n}` }

export const sequences = {
    all:    () => data.sequences,
    byName: (name) => data.sequences.find(s => s.name === name),

    create: (name) => {
        if (exists(name)) return null
        const seq = { name, sections: [] }
        data.sequences.push(seq)
        return seq },

    rename: (seq, name) => {
        if (exists(name, seq)) return false
        seq.name = name
        return true },

    duplicate: (seq) => {
        const copy = {
            name:     freeName(`${seq.name} (kopia)`),
            sections: structuredClone(seq.sections),
        }
        data.sequences.push(copy)
        return copy },

    remove: (seq) => {
        const i = data.sequences.indexOf(seq)
        if (i !== -1) data.sequences.splice(i, 1) },

    usage: (techId) => {
        const hits = []
        for (const seq of data.sequences)
            for (const section of seq.sections)
                for (const group of section.groups)
                    if (group.techs.includes(techId))
                        hits.push({ seq: seq.name, section: section.name, group: group.name })
        return hits },

    purgeTech: (techId) => {
        for (const seq of data.sequences)
            for (const section of seq.sections)
                for (const group of section.groups)
                    if (group.techs.includes(techId))
                        group.techs = group.techs.filter(id => id !== techId) },

    techIds: (seq) => {
        const ids = new Set()
        if (!seq) return ids
        for (const section of seq.sections)
            for (const group of section.groups)
                for (const id of group.techs) ids.add(id)
        return ids },
}
