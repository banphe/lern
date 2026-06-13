import { dv, el, ael, sBorder } from '../../../core/dom.js'
import { Selection } from '../../../core/Selection.js'
import { SectionNav } from '../section/SectionNav.js'
import { SectionPanel } from '../section/SectionPanel.js'
import { sections } from '../../../model/sections.js'
import { groups } from '../../../model/groups.js'
import { techniques } from '../../../model/techniques.js'
import { textPrompt } from '../../../core/prompt.js'
import { confirm } from '../../../core/confirm.js'

const sWrap       = 'flex flex-col h-full'
const sBar        = 'shrink-0 px-2 pt-2 flex items-end gap-2 relative z-10'
const sContentTabs  = `flex-1 min-h-0 overflow-y-auto flex flex-col gap-4 p-3 bg-base-100 border ${sBorder} -mt-px relative`
const sContentBoard = 'flex-1 min-h-0 overflow-y-auto flex flex-col gap-4 py-2'
const sAddSection = 'btn btn-sm btn-ghost self-start'
const sTileActive = 'ring-2 ring-primary ring-offset-2 ring-offset-base-100'

export class SequencePanel {
    el        = null
    #seq      = null
    #mode     = 'tabs'
    #active   = null
    #nav      = null
    #bar      = null
    #content  = null
    #views    = []
    #sel      = null
    #refresh  = null

    constructor(player, refresh) {
        this.#refresh = refresh
        this.#sel = new Selection(sTileActive, id =>
            player.playTechnique(techniques.byId(id)))

        this.#nav = new SectionNav({
            onSelect:  (s)           => this.#activate(s),
            onReorder: (from, to, s) => this.#reorder(from, to, s),
            onDelete:  (s)           => this.#delete(s),
            onRename:  (s)           => this.#rename(s),
            onAdd:     ()            => this.#add(),
        })

        const bar = dv(sBar)
        bar.append(this.#nav.el)

        const content = dv(sContentTabs)

        const wrap = dv(sWrap)
        wrap.append(bar, content)

        this.el       = wrap
        this.#bar     = bar
        this.#content = content
    }

    setMode(mode) {
        this.#mode = mode
        this.#renderAll()
    }

    load(seq) {
        this.#seq    = seq
        this.#active = seq?.sections[0] ?? null
        this.#renderAll()
    }

    render() { this.#renderAll() }

    // Usuwa z sekwencji aktualnie aktywną technikę (klawisz Del).
    removeActive() {
        const id = this.#sel.active
        if (id == null) return
        const group = this.#groupOf(id)
        if (!group) return
        groups.removeTech(group, id)
        this.#sel.deactivate()
        this.#refresh()
    }

    #groupOf(id) {
        for (const section of this.#seq?.sections ?? [])
            for (const group of section.groups)
                if (group.techs.includes(id)) return group
        return null
    }

    #activate(section) {
        this.#active = section
        this.#nav.setActive(section)
        this.#renderContent()
    }

    // Po upuszczeniu taba: synchronizuj kolejność, a aktywację odrocz do
    // mikrozadania — żeby przerysowanie panelu nie wpadło w środek
    // kończonego przeciągania Sortable.
    #reorder(from, to, section) {
        sections.move(this.#seq, from, to)
        queueMicrotask(() => {
            this.#active = section
            this.#nav.render(this.#seq.sections, section)
            this.#renderContent()
        })
    }

    async #add() {
        if (!this.#seq) return
        const name = await textPrompt('Nazwa sekcji:')
        if (!name) return
        this.#active = sections.add(this.#seq, name)
        this.#refresh()
    }

    async #rename(section) {
        const name = await textPrompt('Nowa nazwa sekcji:', section.name)
        if (!name || name === section.name) return
        sections.rename(section, name)
        this.#refresh()
    }

    async #delete(section) {
        const ok = await confirm(`Usunąć zakładkę „${section.name}"?`, 'Usuń')
        if (!ok) return
        sections.remove(this.#seq, section)
        if (this.#active === section)
            this.#active = this.#seq.sections[0] ?? null
        this.#refresh()
    }

    // pełne odświeżenie — zmiana zbioru sekcji / nazwy / trybu
    #renderAll() {
        const isTab = this.#mode === 'tabs'
        this.#bar.style.display = isTab ? '' : 'none'
        if (isTab) this.#nav.render(this.#seq?.sections ?? [], this.#active)
        this.#renderContent()
    }

    // tylko panel pod paskiem
    #renderContent() {
        for (const v of this.#views) v.destroy()
        this.#views = []
        this.#content.replaceChildren()
        this.#sel.reset()

        const list   = this.#seq?.sections ?? []
        const isTab  = this.#mode === 'tabs'
        const toShow = isTab ? (this.#active ? [this.#active] : []) : list

        this.#content.className = isTab ? sContentTabs : sContentBoard

        for (const section of toShow) {
            const view = new SectionPanel(section, {
                header:          !isTab,
                canDelete:       list.length > 1,
                onRenameSection: (s) => this.#rename(s),
                onDeleteSection: (s) => this.#delete(s),
                onChange:        this.#refresh,
                selection:       this.#sel,
            })
            this.#views.push(view)
            this.#content.append(view.el)
        }

        if (!isTab && this.#seq) {
            const addSection = el('button', sAddSection, '+ sekcja')
            ael(addSection, 'click', () => this.#add())
            this.#content.append(addSection)
        }
    }
}
