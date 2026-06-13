import { dv, el, ael, sBorder } from '../../../core/dom.js'
import { GroupPanel } from '../group/GroupPanel.js'
import { sectionTab } from './SectionTab.js'
import { groups } from '../../../model/groups.js'
import { textPrompt } from '../../../core/prompt.js'

const sBlock      = 'flex flex-col'
const sTabsLift   = 'flex items-end gap-1 relative z-10 px-2'
const sPanel      = `bg-base-100 border ${sBorder} p-3 flex flex-col gap-4 -mt-px relative`
const sBare       = 'flex flex-col gap-4'
const sGroupsWrap = 'flex flex-col gap-4'
const sAddGroup   = 'btn btn-xs btn-ghost self-start'

export class SectionPanel {
    el             = null
    #section       = null
    #onChange      = null
    #selection     = null
    #groups        = []
    #groupSortable = null

    constructor(section, { header = true, canDelete = true, onRenameSection, onDeleteSection, onChange, selection }) {
        this.#section   = section
        this.#onChange  = onChange
        this.#selection = selection

        const body = this.#body(section, onChange)

        if (header) {
            const tabsEl = dv(sTabsLift)
            tabsEl.append(sectionTab(section, {
                active:   true,
                canDelete,
                onDelete: onDeleteSection,
                onRename: onRenameSection,
            }))
            body.className = sPanel

            const block = dv(sBlock)
            block.append(tabsEl, body)
            this.el = block
        } else {
            body.className = sBare
            this.el = body
        }
    }

    #body(section, onChange) {
        const groupsWrap     = dv(sGroupsWrap)
        groupsWrap.__section = section
        for (const group of section.groups) {
            const view = new GroupPanel(group, section, onChange, this.#selection)
            this.#groups.push(view)
            groupsWrap.append(view.el)
        }

        const addGroup = el('button', sAddGroup, '+ grupa')
        ael(addGroup, 'click', () => this.#addGroup())

        this.#groupSortable = new Sortable(groupsWrap, {
            group:     'groups',
            handle:    '[data-drag-handle]',
            animation: 150,
            onEnd: (e) =>
                groups.moveGroup(e.from.__section, e.to.__section, e.oldIndex, e.newIndex)
        })

        const body = dv('')
        body.append(groupsWrap, addGroup)
        return body
    }

    async #addGroup() {
        const name = await textPrompt('Nazwa grupy:')
        if (!name) return
        groups.add(this.#section, name)
        this.#onChange()
    }

    destroy() {
        this.#groupSortable?.destroy()
        for (const g of this.#groups) g.destroy()
    }
}
