export const sections = {
    add: (seq, name) => {
        const section = { name, groups: [] }
        seq.sections.push(section)
        return section },

    rename: (section, name) => { section.name = name },

    remove: (seq, section) => {
        const i = seq.sections.indexOf(section)
        if (i !== -1) seq.sections.splice(i, 1) },

    move: (seq, from, to) => {
        if (from == null || to == null || from === to) return
        const moved = seq.sections.splice(from, 1)[0]
        seq.sections.splice(to, 0, moved) },
}
