export const createVoice = (commands) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return { toggle: () => {} }

    let active      = false
    let recognition = null

    const create = () => {
        const r          = new SR()
        r.lang            = 'pl-PL'
        r.continuous      = false
        r.interimResults  = false
        r.maxAlternatives = 3

        r.onresult = (e) => {
            const result = e.results[e.results.length - 1]
            for (let i = 0; i < result.length; i++) {
                const word = result[i].transcript.trim().toLowerCase()
                if (commands[word]) { commands[word](); return }
            }
        }

        r.onerror = (e) => { if (e.error === 'not-allowed') active = false }
        r.onend   = () => {
            if (active) setTimeout(() => { recognition = create(); recognition.start() }, 150)
        }
        return r
    }

    return {
        toggle: () => {
            if (active) { active = false; recognition?.stop() }
            else        { active = true; recognition = create(); recognition.start() }
        }
    }
}
