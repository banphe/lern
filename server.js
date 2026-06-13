import http from 'http'
import fs   from 'fs'
import path from 'path'
import { exec } from 'child_process'
import { fileURLToPath } from 'url'

const ROOT = path.dirname(fileURLToPath(import.meta.url))
const PORT = 5500

const MIME = {
    '.html': 'text/html',
    '.js':   'text/javascript',
    '.css':  'text/css',
    '.json': 'application/json',
    '.ico':  'image/x-icon',
    '.jpg':  'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png':  'image/png',
}

const server = http.createServer((req, res) => {
    const headers = {
        'Access-Control-Allow-Origin':  '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
    }

    if (req.method === 'OPTIONS') {
        res.writeHead(204, headers)
        res.end()
        return }

    if (req.method === 'POST' && req.url === '/screenshot') {
        let body = ''
        req.on('data', chunk => body += chunk)
        req.on('end', () => {
            try {
                const { x, y, width, height, filename } = JSON.parse(body)
                const outPath = path.join(ROOT, 'src', 'data', 'thumbnails', filename)
                fs.mkdirSync(path.dirname(outPath), { recursive: true })
                const ps = `Add-Type -AssemblyName System.Windows.Forms,System.Drawing; `
                         + `$b=New-Object System.Drawing.Bitmap(${width},${height}); `
                         + `$g=[System.Drawing.Graphics]::FromImage($b); `
                         + `$g.CopyFromScreen(${x},${y},0,0,[System.Drawing.Size]::new(${width},${height})); `
                         + `$b.Save('${outPath.replace(/\\/g, '\\\\')}', [System.Drawing.Imaging.ImageFormat]::Jpeg)`
                exec(`powershell -Command "${ps}"`, (err) => {
                    if (err) { res.writeHead(500, headers); res.end(err.message); return }
                    res.writeHead(200, { ...headers, 'Content-Type': 'application/json' })
                    res.end(JSON.stringify({ ok: true, path: `src/thumbnails/${filename}` })) }) }
            catch (e) { res.writeHead(500, headers); res.end(e.message) } })
        return }

    if (req.method === 'POST' && req.url === '/delete') {
        let body = ''
        req.on('data', chunk => body += chunk)
        req.on('end', () => {
            try {
                const { file } = JSON.parse(body)
                const abs = path.resolve(ROOT, file)
                if (!abs.startsWith(ROOT)) {
                    res.writeHead(403, headers)
                    res.end('Forbidden')
                    return }
                fs.unlinkSync(abs)
                res.writeHead(200, { ...headers, 'Content-Type': 'application/json' })
                res.end(JSON.stringify({ ok: true }))
            } catch (e) {
                res.writeHead(500, headers)
                res.end(e.message) }
        })
        return }

    if (req.method === 'POST' && req.url === '/copy') {
        let body = ''
        req.on('data', chunk => body += chunk)
        req.on('end', () => {
            try {
                const { from, to } = JSON.parse(body)
                const src = path.resolve(ROOT, from)
                const dst = path.resolve(ROOT, to)
                if (!src.startsWith(ROOT) || !dst.startsWith(ROOT)) {
                    res.writeHead(403, headers)
                    res.end('Forbidden')
                    return }
                fs.mkdirSync(path.dirname(dst), { recursive: true })
                fs.copyFileSync(src, dst)
                res.writeHead(200, { ...headers, 'Content-Type': 'application/json' })
                res.end(JSON.stringify({ ok: true }))
            } catch (e) {
                res.writeHead(500, headers)
                res.end(e.message) }
        })
        return }

    if (req.method === 'POST' && req.url === '/save') {
        let body = ''
        req.on('data', chunk => body += chunk)
        req.on('end', () => {
            try {
                const { file, content } = JSON.parse(body)
                const abs = path.resolve(ROOT, file)
                if (!abs.startsWith(ROOT)) {
                    res.writeHead(403, headers)
                    res.end('Forbidden')
                    return }
                fs.mkdirSync(path.dirname(abs), { recursive: true })
                fs.writeFileSync(abs, content, 'utf8')
                res.writeHead(200, { ...headers, 'Content-Type': 'application/json' })
                res.end(JSON.stringify({ ok: true }))
            } catch (e) {
                res.writeHead(500, headers)
                res.end(e.message) }
        })
        return }

    const urlPath = req.url.split('?')[0]
    let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath)
    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404, headers)
            res.end('Not found')
            return }
        const ext  = path.extname(filePath)
        const mime = MIME[ext] ?? 'application/octet-stream'
        res.writeHead(200, { ...headers, 'Content-Type': mime })
        res.end(data) })
})

const listen = (port) => {
    server.listen(port, '0.0.0.0', () => console.log(`http://localhost:${port}`))
}
server.on('error', e => { if (e.code === 'EADDRINUSE') listen(e.port + 1) })
listen(PORT)
