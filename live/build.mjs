import { readFile, writeFile } from 'node:fs/promises'

const file = name => new URL(name, import.meta.url)
const html = await readFile(file('index.html'), 'utf8')
const server = await readFile(file('server.js'), 'utf8')
await writeFile(file('worker.mjs'), 'const HTML=' + JSON.stringify(html) + '\n' + server)
