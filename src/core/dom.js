export const el = (tag, classes = '', text = '') => {
    const element = document.createElement(tag)
    if (classes) classes.split(' ').forEach(c => element.classList.add(c))
    if (text) element.textContent = text
    return element
}

export const dv  = (classes = '', text = '') => el('div', classes, text)
export const ael = (element, event, fn) => element.addEventListener(event, fn)

// przytrzymanie przycisku = auto-powtarzanie z lekkim przyspieszaniem.
// klik = jedno wywołanie; trzymanie ponawia coraz szybciej (do minimum).
export const holdRepeat = (element, fn) => {
    let timer = null
    let delay = 0
    const tick = () => {
        fn()
        delay = Math.max(30, delay * 0.8)
        timer = setTimeout(tick, delay)
    }
    const stop = () => { clearTimeout(timer); timer = null }
    ael(element, 'pointerdown', (e) => {
        e.stopPropagation()
        if (timer) return
        fn()
        delay = 300
        timer = setTimeout(tick, delay)
    })
    ael(element, 'pointerup',     stop)
    ael(element, 'pointerleave',  stop)
    ael(element, 'pointercancel', stop)
    ael(element, 'click', (e) => e.stopPropagation())
}
export const stepGroup = (wrapClass, minus, plus, onStep) => {
    const wrap = dv(wrapClass)
    holdRepeat(minus, () => onStep(-1))
    holdRepeat(plus,  () => onStep(1))
    wrap.append(minus, plus)
    return wrap }

export const sBody = (classes) => document.body.className = classes

// jeden token koloru dla wszystkich ramek folderka
export const sBorder = 'border-base-content/20'

export const radio = (name, label, className = '', checked = false, onChange) => {
    const inp = el('input', className)
    inp.type  = 'radio'
    inp.name  = name
    inp.setAttribute('aria-label', label)
    inp.checked = checked
    if (onChange) ael(inp, 'change', onChange)
    return inp
}

export const btn = (iconName, classes) => {
    const button = el('button', classes)
    const icon   = el('i', `fa-solid ${iconName}`)
    button.appendChild(icon)
    return button
}

export const swap = (wrapClass, classOn, classOff) => {
    const lbl = el('label', wrapClass)
    const chk = document.createElement('input')
    const on  = el('i', classOn)
    const off = el('i', classOff)
    chk.type  = 'checkbox'
    lbl.append(chk, on, off)
    return { el: lbl, chk }
}

export const fillOptions = (select, items, valueKey, labelKey) => {
    select.replaceChildren()
    for (const item of items) {
        const opt       = document.createElement('option')
        opt.value       = item[valueKey]
        opt.textContent = item[labelKey]
        select.append(opt)
    }
}
