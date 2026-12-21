import { readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'

const root = 'dist'
const notices = ['react', 'react-dom', 'scheduler', 'lucide-react']
  .map((name) => name + '\n\n' + readFileSync('node_modules/' + name + '/LICENSE', 'utf8'))
  .join('\n\n')
writeFileSync(join(root, 'licencas.txt'), notices)

const listFiles = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && f.name !== 'sw.js')
    .map((f) => relative(dir, join(f.parentPath, f.name)).replaceAll('\\', '/'))
    .sort()

// Recursos de divulgação são servidos pela web e ficam fora da instalação offline.
const files = listFiles(root).filter((file) => file !== 'og-image.png' && file !== 'robots.txt')
const hash = createHash('sha256')
hash.update(readFileSync('public/sw.js'))
for (const p of files) hash.update(p).update(readFileSync(join(root, p)))
const sw = readFileSync('public/sw.js', 'utf8')
  .replace('__HASH__', hash.digest('hex').slice(0, 16))
  .replace('/*ASSETS*/ []', JSON.stringify(['./', ...files.map((x) => './' + x)]))
writeFileSync(join(root, 'sw.js'), sw)

// Gera build portátil em arquivo único fora do workspace/OneDrive (evita lock EPERM no Windows)
const portableRoot = join(tmpdir(), 'lab-suporte-portable-' + process.pid)
try {
  execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build'], {
    env: { ...process.env, SINGLE_FILE: '1', PORTABLE_OUT: portableRoot },
    stdio: 'pipe',
  })
  const pFiles = listFiles(portableRoot)
  const read = (ext) => readFileSync(join(portableRoot, pFiles.find((f) => f.endsWith(ext))), 'utf8')
  const css = read('.css').replace(/url\((['"]?)(?:\.\/)?([^)'"]+\.woff2)\1\)/g, (_, _quote, file) => {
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
  const js = read('.js')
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
  const html = read('.html')
    .replace(/<link[^>]+>/g, '')
    .replace(/^[ \t]*<meta (?:property="og:|name="twitter:)[^>]*>\r?\n/gm, '')
    .replace(/<script[^>]*><\/script>/, '')
    .replace('</head>', () => '<style>' + css + '</style></head>')
    .replace(
      '</body>',
      () =>
        '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script></body>',
    )
  const expectedImages = pFiles.filter((f) => f.startsWith('assets/') && /\.(?:webp|png|jpe?g)$/i.test(f)).length
  const embeddedImages = new Set(html.match(/data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/=]+/g)).size
  if (
    html.includes('url(./assets/') ||
    embeddedImages !== expectedImages ||
    !sw.includes('index.html"') ||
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
    `Pack OK: PWA (${files.filter((f) => f.endsWith('.js')).length} chunks JS) + Lab-de-Suporte.html (${embeddedImages}/${expectedImages} imagens)`,
  )
} finally {
  try {
    rmSync(portableRoot, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  } catch {
    /* Pasta temporária no OS temp será descartada depois */
  }
}
