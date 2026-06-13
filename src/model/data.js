import { DATA_PATH, watchData } from './persist.js'

const raw = await fetch(`/${DATA_PATH}`).then(r => r.json())

export const data = watchData(raw)
