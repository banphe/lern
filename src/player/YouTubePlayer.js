export class YouTubePlayer {
    #yt        = null
    #el        = null
    #onPlaying = null
    #onPaused  = null
    #pauseAt   = null
    #seenBuf   = false

    constructor({ el, onPlaying, onPaused }) {
        this.#el        = el
        this.#onPlaying = onPlaying
        this.#onPaused  = onPaused
    }

    init() {
        const playerVars = { enablejsapi: 1, controls: 0 }
        const events     = { onStateChange: (e) => this.#handleState(e) }
        const opts       = { playerVars, events }
        const script     = document.createElement('script')
        script.src       = 'https://www.youtube.com/iframe_api'
        document.head.appendChild(script)
        window.onYouTubeIframeAPIReady = () => this.#yt = new YT.Player(this.#el, opts)
    }

    // YT nie ma API do pauzy przed startem — loadVideoById zawsze autoplaya i pokazuje overlay.
    // Trick: wykrywamy BUFFERING→UNSTARTED i wtedy seekTo+pauseVideo omija stan PLAYING,
    // co zapobiega autoplayowi i ukrywa overlay ikonki play/pause.
    #handleState(e) {
        const s = e.data
        if (this.#pauseAt != null) {
            if (s === YT.PlayerState.BUFFERING) {
                this.#seenBuf = true
            } else if (s === YT.PlayerState.UNSTARTED && this.#seenBuf) {
                const t       = this.#pauseAt
                this.#pauseAt = null
                this.#seenBuf = false
                this.#yt.seekTo(t, true)
                this.#yt.pauseVideo()
                return
            }
        }
        if (s === YT.PlayerState.PLAYING) this.#onPlaying?.()
        if (s === YT.PlayerState.PAUSED)  this.#onPaused?.()
    }

    load(id, start, pause = false) {
        this.#pauseAt = pause ? start : null
        this.#seenBuf = false
        this.#yt?.loadVideoById(id, start)
    }
    seek(t)         {this.#yt?.seekTo(t, true)}
    play()          {this.#yt?.playVideo()}
    pause()         {this.#yt?.pauseVideo()}
    mute()          {this.#yt?.mute()}
    unmute()        {this.#yt?.unMute()}
    setSpeed(rate)  {this.#yt?.setPlaybackRate(rate)}
    getTime()       {return this.#yt?.getCurrentTime()}
    getDuration()   {return this.#yt?.getDuration()}
}
