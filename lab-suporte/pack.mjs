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
const css = read('.css').replace(/url\((['"]?)(?:\.\/)?([^)'"]+\.woff2)\1\)/g, (_, quote, file) => {
  const name = files.find((f) => f.endsWith(file.split('/').pop()))
  return 'url(data:font/woff2;base64,' + readFileSync(root + name).toString('base64') + ')'
})
const html = read('.html')
  .replace(/<link[^>]+>/g, '')
  .replace(/<script[^>]*><\/script>/, '')
  .replace('</head>', () => '<style>' + css + '</style></head>')
  .replace(
    '</body>',
    () =>
      '<script type="module">' + read('.js').replace(/<\/script/gi, '<\\/script') + '</script></body>',
  )
if (
  html.includes('url(./assets/') ||
  !sw.includes('index.html"') ||
  !html.includes('Content-Security-Policy') ||
  !html.includes('no-referrer') ||
  /<script[^>]+src=/i.test(html)
)
  throw Error('Verifique os arquivos de produção e as políticas de segurança')
writeFileSync('Lab-de-Suporte.html', html + '\n<!--\n' + notices.replaceAll('-->', '-- >') + '\n-->')
