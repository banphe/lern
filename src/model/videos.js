import { data } from './data.js'

export const videos = {
    all:  () => data.videos,
    byId: (id) => data.videos.find(v => v.id === id),

    add: (id, title) => {
        const video = { id, title }
        data.videos.push(video)
        return video },

    setDuration: (id, seconds) => {
        const video = data.videos.find(v => v.id === id)
        if (video) video.duration = seconds },
}
