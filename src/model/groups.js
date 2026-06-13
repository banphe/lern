export const groups = {
    add: (section, name) => {
        const group = { name, techs: [] }
        section.groups.push(group)
        return group },

    rename: (group, name) => { group.name = name },

    remove: (section, group) => {
        const i = section.groups.indexOf(group)
        if (i !== -1) section.groups.splice(i, 1) },

    moveGroup: (fromSection, toSection, fromIdx, toIdx) => {
        if (fromIdx == null || toIdx == null) return
        if (fromSection === toSection && fromIdx === toIdx) return
        const group = fromSection.groups.splice(fromIdx, 1)[0]
        toSection.groups.splice(toIdx, 0, group) },

    insertTech: (group, techId, index) => {
        group.techs.splice(index, 0, techId) },

    removeTech: (group, techId) => {
        const i = group.techs.indexOf(techId)
        if (i !== -1) group.techs.splice(i, 1) },

    moveTech: (fromGroup, toGroup, fromIdx, toIdx) => {
        if (fromIdx == null || toIdx == null) return
        if (fromGroup === toGroup && fromIdx === toIdx) return
        const techId = fromGroup.techs.splice(fromIdx, 1)[0]
        toGroup.techs.splice(toIdx, 0, techId) },
}
