import { el, ael, sBorder } from '../../../core/dom.js'

const sTabBase = 'relative flex items-center gap-1 px-3 py-1.5 text-sm cursor-pointer select-none border-t border-x'

export const sTabIdle   = `${sTabBase} border-transparent text-base-content/60 hover:text-base-content`
export const sTabActive = `${sTabBase} ${sBorder} bg-base-100 text-base-content`

const sClose = 'cursor-pointer rounded-sm px-0.5 text-xs hover:bg-base-300'

// Jeden "folderek" sekcji — wspólny dla paska zakładek i bloków planszy.
export const sectionTab = (section, { active = false, canDelete = true, onSelect, onDelete, onRename }) => {
    const tab     = el('div', active ? sTabActive : sTabIdle)
    tab.setAttribute('role', 'tab')
    tab.__section = section

    if (onSelect) ael(tab, 'click',    () => onSelect(section))
    if (onRename) ael(tab, 'dblclick', () => onRename(section))

    tab.append(el('span', '', section.name))

    if (canDelete && onDelete) {
        const close = el('span', sClose)
        close.dataset.close = ''
        close.append(el('i', 'fa-solid fa-xmark'))
        ael(close, 'click', (e) => { e.stopPropagation(); onDelete(section) })
        tab.append(close)
    }

    return tab
}
