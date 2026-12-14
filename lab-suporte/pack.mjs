import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
const root = 'dist/'
const notices = [
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  '@fontsource-variable/inter',
  '@fontsource-variable/plus-jakarta-sans',
]
  .map((name) => name + '\n\n' + readFileSync('node_modules/' + name + '/LICENSE', 'utf8'))
  .join('\n\n')
writeFileSync(root + 'licencas.txt', notices)
const files = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== 'sw.js')
  .map((f) => (f.parentPath + '/' + f.name).replaceAll('\\', '/').replace(/^dist\/+/, ''))
  .sort()
const hash = createHash('sha256')
hash.update(readFileSync('public/sw.js'))
for (const path of files) hash.update(path).update(readFileSync(root + path))
const sw = readFileSync('public/sw.js', 'utf8')
  .replace('__HASH__', hash.digest('hex').slice(0, 16))
  .replace('/*ASSETS*/ []', JSON.stringify(['./', ...files.map((x) => './' + x)]))
writeFileSync(root + 'sw.js', sw)
const read = (ext) => readFileSync(root + files.find((f) => f.endsWith(ext)), 'utf8')
const css = read('.css').replace(/url\((['"]?)(?:\.\/)?([^)'"]+\.woff2)\1\)/g, (_, _quote, file) => {
  const name = files.find((f) => f.endsWith(file.split('/').pop()))
  return 'url(data:font/woff2;base64,' + readFileSync(root + name).toString('base64') + ')'
})
const mime = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' }
const inlineImg = (file, ext) => {
  const base = file.split('/').pop()
  const name = files.find((f) => f === 'assets/' + base)
  if (!name) return null
  return 'data:' + mime[ext.toLowerCase()] + ';base64,' + readFileSync(root + name).toString('base64')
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
  .replace(/<script[^>]*><\/script>/, '')
  .replace('</head>', () => '<style>' + css + '</style></head>')
  .replace(
    '</body>',
    () =>
      '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script></body>',
  )
const expectedWebp = files.filter((f) => f.endsWith('.webp')).length
const embeddedWebp = [...html.matchAll(/data:image\/webp;base64,/g)].length
if (
  html.includes('url(./assets/') ||
  embeddedWebp !== expectedWebp ||
  !sw.includes('index.html"') ||
  !html.includes('Content-Security-Policy') ||
  !html.includes('no-referrer') ||
  /<script[^>]+src=/i.test(html)
)
  throw Error(
    `Verifique os arquivos de produção e as políticas de segurança (webp: ${embeddedWebp}/${expectedWebp})`,
  )
writeFileSync('Lab-de-Suporte.html', html + '\n<!--\n' + notices.replaceAll('-->', '-- >') + '\n-->')
