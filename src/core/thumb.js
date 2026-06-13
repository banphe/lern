import { el } from './dom.js'

const DIR = 'src/data/thumbnails'

// wersje do łamania cache — po przechwyceniu nowej miniatury URL musi się zmienić,
// inaczej przeglądarka pokazuje starą klatkę z cache
const stamps = new Map()

const url = (techId) => {
    const v = stamps.get(techId)
    return v ? `/${DIR}/${techId}.jpg?v=${v}` : `/${DIR}/${techId}.jpg`
}

export const techThumb = (techId, classes) => {
    const img          = el('img', classes)
    img.src            = url(techId)
    img.draggable      = false
    img.dataset.techId = techId
    return img
}

// odświeża widoczne miniatury danej techniki i zapamiętuje wersję na kolejne rendery
export const refreshThumb = (techId) => {
    const v   = Date.now()
    stamps.set(techId, v)
    const src = `/${DIR}/${techId}.jpg?v=${v}`
    document.querySelectorAll(`img[data-tech-id="${techId}"]`)
        .forEach(img => { img.src = src })
}

export const removeThumb = (techId) =>
    fetch('/delete', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ file: `${DIR}/${techId}.jpg` }),
    })

export const copyThumb = (srcId, dstId) =>
    fetch('/copy', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
            from: `${DIR}/${srcId}.jpg`,
            to:   `${DIR}/${dstId}.jpg`,
        }),
    })
