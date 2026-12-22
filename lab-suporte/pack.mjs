import { readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { gzipSync } from 'node:zlib'

const root = 'dist'
const ENTRY_BUDGET_BYTES = Number(process.env.ENTRY_BUDGET_BYTES || 180 * 1024)
const PRECACHE_BUDGET_BYTES = Number(process.env.PRECACHE_BUDGET_BYTES || 250 * 1024)

const notices = ['react', 'react-dom', 'scheduler', 'lucide-react']
  .map((name) => name + '\n\n' + readFileSync('node_modules/' + name + '/LICENSE', 'utf8'))
  .join('\n\n')
writeFileSync(join(root, 'licencas.txt'), notices)

const listFiles = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && f.name !== 'sw.js')
    .map((f) => relative(dir, join(f.parentPath, f.name)).replaceAll('\\', '/'))
    .sort()

const isImageFile = (file) => /\.(?:webp|png|jpe?g)$/i.test(file)
const isIconFile = (file) => /^icon(?:-192|-512)?\.(?:svg|png)$/i.test(file)
const transferSizeOf = (filePath, fileName) => {
  const buf = readFileSync(filePath)
  return isImageFile(fileName) ? buf.length : gzipSync(buf, { level: 9 }).length
}

// Recursos de divulgação são servidos pela web e ficam fora da instalação offline.
const files = listFiles(root).filter((file) => file !== 'og-image.png' && file !== 'robots.txt')
const indexHtml = readFileSync(join(root, 'index.html'), 'utf8')
const entryAssets = [
  ...new Set(
    [...indexHtml.matchAll(/(?:src|href)="\.\/(assets\/[^"]+\.(?:js|css))"/g)]
      .map((m) => m[1])
      .filter((f) => files.includes(f)),
  ),
].sort()

const shellFiles = ['index.html', 'manifest.webmanifest', ...entryAssets]
const shellSet = new Set(shellFiles)
const iconFiles = files.filter((f) => !shellSet.has(f) && isIconFile(f))
const mediaFiles = files.filter((f) => !shellSet.has(f) && f.startsWith('assets/') && isImageFile(f))
const mediaSet = new Set(mediaFiles)
const iconSet = new Set(iconFiles)
const chunkFiles = files.filter((f) => !shellSet.has(f) && !iconSet.has(f) && !mediaSet.has(f))

const entryTransferBytes = ['index.html', ...entryAssets].reduce(
  (sum, file) => sum + transferSizeOf(join(root, file), file),
  0,
)
const shellTransferBytes = shellFiles.reduce(
  (sum, file) => sum + transferSizeOf(join(root, file), file),
  0,
)
const iconTransferBytes = iconFiles.reduce(
  (sum, file) => sum + transferSizeOf(join(root, file), file),
  0,
)
const precacheTotalBytes = shellTransferBytes + iconTransferBytes
const offlineTransferBytes = [...iconFiles, ...chunkFiles, ...mediaFiles].reduce(
  (sum, file) => sum + transferSizeOf(join(root, file), file),
  0,
)

const topJsChunks = files
  .filter((f) => f.endsWith('.js'))
  .map((f) => ({ file: f, gzip: transferSizeOf(join(root, f), f) }))
  .sort((a, b) => b.gzip - a.gzip)
  .slice(0, 5)
console.log(
  'Top JS chunks (gzip): ' +
    topJsChunks.map((c) => `${c.file.replace('assets/', '')}=${(c.gzip / 1024).toFixed(1)}kB`).join(', '),
)

if (entryTransferBytes > ENTRY_BUDGET_BYTES) {
  throw Error(
    `Bundle de entrada excedeu o orçamento: ${(entryTransferBytes / 1024).toFixed(1)} kB gzip > ${(ENTRY_BUDGET_BYTES / 1024).toFixed(1)} kB`,
  )
}
if (precacheTotalBytes > PRECACHE_BUDGET_BYTES) {
  throw Error(
    `Precache inicial excedeu o orçamento: ${(precacheTotalBytes / 1024).toFixed(1)} kB > ${(PRECACHE_BUDGET_BYTES / 1024).toFixed(1)} kB`,
  )
}
console.log(
  `Budget OK: entry ${(entryTransferBytes / 1024).toFixed(1)} kB / ${(ENTRY_BUDGET_BYTES / 1024).toFixed(0)} kB gzip · ` +
    `precache ${(precacheTotalBytes / 1024).toFixed(1)} kB / ${(PRECACHE_BUDGET_BYTES / 1024).toFixed(0)} kB`,
)

const toRel = (list) => list.map((x) => './' + x)
const shellAssets = ['./', ...toRel(shellFiles)]
const iconAssets = toRel(iconFiles)
const chunkAssets = toRel(chunkFiles)
const mediaAssets = toRel(mediaFiles)

const hash = createHash('sha256')
hash.update(readFileSync('public/sw.js'))
for (const p of files) hash.update(p).update(readFileSync(join(root, p)))
const sw = readFileSync('public/sw.js', 'utf8')
  .replace('__HASH__', hash.digest('hex').slice(0, 16))
  .replace('/*SHELL_ASSETS*/ []', JSON.stringify(shellAssets))
  .replace('/*ICON_ASSETS*/ []', JSON.stringify(iconAssets))
  .replace('/*CHUNK_ASSETS*/ []', JSON.stringify(chunkAssets))
  .replace('/*MEDIA_ASSETS*/ []', JSON.stringify(mediaAssets))
  .replace('__OFFLINE_BYTES__', String(offlineTransferBytes))

if (
  sw.includes('__HASH__') ||
  sw.includes('__OFFLINE_BYTES__') ||
  sw.includes('/*SHELL_ASSETS*/') ||
  sw.includes('/*ICON_ASSETS*/') ||
  sw.includes('/*CHUNK_ASSETS*/') ||
  sw.includes('/*MEDIA_ASSETS*/') ||
  !sw.includes('./index.html"') ||
  entryAssets.length === 0
) {
  throw Error('Service worker gerado com marcadores pendentes ou sem assets do App Shell.')
}
writeFileSync(join(root, 'sw.js'), sw)

// Gera build portátil em arquivo único fora do workspace/OneDrive (evita lock EPERM no Windows)
const portableRoot = join(tmpdir(), 'lab-suporte-portable-' + process.pid)
try {
  execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build'], {
    env: { ...process.env, SINGLE_FILE: '1', PORTABLE_OUT: portableRoot },
    stdio: 'pipe',
  })
  const pFiles = listFiles(portableRoot)
  const jsFiles = pFiles.filter((f) => f.endsWith('.js'))
  const cssFiles = pFiles.filter((f) => f.endsWith('.css'))
  if (jsFiles.length !== 1 || cssFiles.length !== 1) {
    throw Error(
      `Build portátil inesperado: ${jsFiles.length} arquivo(s) JS e ${cssFiles.length} arquivo(s) CSS (esperado 1/1).`,
    )
  }
  const read = (file) => readFileSync(join(portableRoot, file), 'utf8')
  const css = read(cssFiles[0]).replace(/url\((['"]?)(?:\.\/)?([^)'"]+\.woff2)\1\)/g, (_, _quote, file) => {
    const name = pFiles.find((f) => f.endsWith(file.split('/').pop()))
    return 'url(data:font/woff2;base64,' + readFileSync(join(portableRoot, name)).toString('base64') + ')'
  })
  const mime = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' }
  const inlineImg = (file, ext) => {
    const base = file.split('/').pop()
    const name = pFiles.find((f) => f === 'assets/' + base)
    if (!name) return null
    return (
      'data:' +
      mime[ext.toLowerCase()] +
      ';base64,' +
      readFileSync(join(portableRoot, name)).toString('base64')
    )
  }
  const js = read(jsFiles[0])
    .replace(
      /new URL\((["'`])([^"'`\\]+\.(webp|png|jpe?g))\1\s*,\s*import\.meta\.url\)\.href/gi,
      (m, _q, file, ext) => {
        const uri = inlineImg(file, ext)
        return uri ? JSON.stringify(uri) : m
      },
    )
    .replace(/(["'`])(?:\.\/)?assets\/([^"'`\\]+\.(webp|png|jpe?g))\1/gi, (m, _q, file, ext) => {
      const uri = inlineImg(file, ext)
      return uri ? JSON.stringify(uri) : m
    })
  const html = read(pFiles.find((f) => f.endsWith('.html')))
    .replace(/<link[^>]+>/g, '')
    .replace(/^[ \t]*<meta (?:property="og:|name="twitter:)[^>]*>\r?\n/gm, '')
    .replace(/<script[^>]*><\/script>/, '')
    .replace('</head>', () => '<style>' + css + '</style></head>')
    .replace(
      '</body>',
      () =>
        '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script></body>',
    )
  const expectedImages = pFiles.filter((f) => f.startsWith('assets/') && isImageFile(f)).length
  const embeddedImages = new Set(html.match(/data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/=]+/g)).size
  if (
    html.includes('url(./assets/') ||
    embeddedImages !== expectedImages ||
    !html.includes('Content-Security-Policy') ||
    !html.includes('no-referrer') ||
    /<script[^>]+src=/i.test(html)
  )
    throw Error(
      `Verifique os arquivos de produção e as políticas de segurança (imagens: ${embeddedImages}/${expectedImages})`,
    )
  writeFileSync(
    'Lab-de-Suporte.html',
    html + '\n<!--\n' + notices.replaceAll('-->', '-- >') + '\n-->',
  )
  console.log(
    `Pack OK: App Shell (${shellFiles.length} arquivos, ${(shellTransferBytes / 1024).toFixed(1)} kB gzip) + ` +
      `${chunkFiles.length} chunks/recursos + ${mediaFiles.length} imagens sob demanda (${(offlineTransferBytes / 1024 / 1024).toFixed(2)} MB) + ` +
      `Lab-de-Suporte.html (${embeddedImages}/${expectedImages} imagens)`,
  )
} finally {
  try {
    rmSync(portableRoot, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  } catch {
    /* Pasta temporária no OS temp será descartada depois */
  }
}
