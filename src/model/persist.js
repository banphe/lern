export const DATA_PATH = 'src/data/data.json'

let _timer = null

const persist = (data) => {
    clearTimeout(_timer)
    _timer = setTimeout(() => {
        fetch('/save', {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({
                file:    DATA_PATH,
                content: JSON.stringify(data, null, 2)
            })
        })
    }, 1000)
}

const proxies = new WeakSet()

const deep = (obj, cb) => {
    if (typeof obj !== 'object' || obj === null) return obj
    if (proxies.has(obj)) return obj
    for (const key of Object.keys(obj))
        if (typeof obj[key] === 'object' && obj[key] !== null)
            obj[key] = deep(obj[key], cb)
    const proxy = new Proxy(obj, {
        set(target, key, value) {
            target[key] = typeof value === 'object' && value !== null
                ? deep(value, cb)
                : value
            cb()
            return true
        }
    })
    proxies.add(proxy)
    return proxy
}

export const watchData = (data) => deep(data, () => persist(data))
