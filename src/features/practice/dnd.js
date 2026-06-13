import { groups } from '../../model/groups.js'

// Wspólna logika upuszczenia dla kafelków sekwencji i biblioteki.
// Kontener-grupa ma .__group; biblioteka go nie ma. Po reconcile modelu
// odświeżamy obie kolumny (queueMicrotask, by nie wejść w środek drag'u).
export const dragStart = () => { document.body.style.cursor = 'grabbing' }

export const techDrop = (refresh) => (e) => {
    document.body.style.cursor = ''
    const techId = Number(e.item.dataset.techId)
    const fromG  = e.from.__group
    const toG    = e.to.__group

    if (e.from === e.to) {
        if (fromG) groups.moveTech(fromG, toG, e.oldIndex, e.newIndex)
    } else {
        if (fromG) groups.removeTech(fromG, techId)
        if (toG)   groups.insertTech(toG, techId, e.newIndex)
    }

    queueMicrotask(refresh)
}
