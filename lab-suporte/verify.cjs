const { chromium } = require('playwright')
const { preview } = require('vite')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const capture = process.env.CAPTURE_DIR || 'test-results/telas'
fs.mkdirSync(capture, { recursive: true })
;(async () => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 4389, strictPort: true } })
  let browser
  try {
    browser = await chromium.launch({
      channel: process.env.BROWSER_CHANNEL || 'chrome',
      headless: true,
      ignoreDefaultArgs: ['--disable-back-forward-cache'],
    })
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      acceptDownloads: true,
    })
    // Não sobrescrever a área de transferência de quem executa os testes.
    await ctx.addInitScript(() => {
      let copied = ''
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text) => { copied = text },
          readText: async () => copied,
        },
      })
    })
    const p = await ctx.newPage()
    const errors = []
    const watch = (page) => {
      page.setDefaultTimeout(5000)
      page.on('pageerror', (e) => {
        errors.push(e.message)
        console.error(e.message)
      })
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text() + ' ' + m.location().url.slice(0, 180))
      })
      page.on('dialog', (d) => d.accept())
    }
    watch(p)
    const button = (s) => {
      const options = { name: s, exact: typeof s === 'string' }
      return p.getByRole('button', options).or(p.getByRole('tab', options)).first()
    }
    const click = (s) => button(s).click()
    const field = (s) => p.getByLabel(s, { exact: true })
    const contains = async (s) => {
      await p.getByText(s, { exact: false }).first().waitFor()
    }
    async function width() {
      const [doc, v] = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth])
      assert(doc <= v, 'Overflow ' + doc + ' > ' + v)
    }
    async function assertVisualLoaded() {
      const img = p.locator('.visual-frame img').first()
      await img.waitFor()
      const ok = await img.evaluate(
        (el) =>
          el.complete
            ? el.naturalWidth > 0
            : new Promise((res) => {
                el.addEventListener('load', () => res(el.naturalWidth > 0), { once: true })
                el.addEventListener('error', () => res(false), { once: true })
              }),
      )
      assert(ok, 'Imagem do guia visual não carregou')
    }
    async function shot(s) {
      await p.evaluate(() => document.fonts.ready)
      await width()
      await p.screenshot({ path: require('node:path').join(capture, s + '.png') })
    }

    // 1. HTML portátil (file://) — 150 roteiros, direto na Pergunta 1, 129 visuais (86 guias + 43 oficiais), lightbox, solução prática
    await p.goto(pathToFileURL('Lab-de-Suporte.html').href)
    await p.locator('.card').first().waitFor()
    assert.match(await p.locator('footer').textContent(), /v5\.0/)
    // Decodificar os arquivos reais embutidos no HTML, inclusive os de rotas pouco usadas.
    const portableImages = await p.evaluate(async () => {
      const images = new Set(document.querySelector('script[type=module]').textContent.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/g))
      for (const uri of images) {
        const img = new Image()
        img.src = uri
        await img.decode()
        if (!img.naturalWidth || !img.naturalHeight) throw Error('Imagem vazia no HTML portátil')
      }
      return images.size
    })
    assert.equal(portableImages, 129)
    assert.equal(await p.locator('.card').count(), 150)
    assert.equal(await p.getByRole('button', { name: 'Histórico', exact: true }).count(), 0)
    for (const w of [320, 360, 375, 390, 412, 430, 768, 900, 1024, 1366]) {
      await p.setViewportSize({ width: w, height: 844 })
      await width()
    }
    await p.setViewportSize({ width: 390, height: 844 })
    await shot('inicio')

    // Abre direto na Pergunta 1 (sem formulário inicial obrigatório)
    await button(/Sem internet/).tap()
    await contains('Pergunta 1')
    assert.equal(await p.getByRole('button', { name: 'Iniciar diagnóstico', exact: true }).count(), 0)
    assert.equal(await p.getByText(/LS-[A-F0-9]{6}/).count(), 0)
    assert.equal(await p.getByText(/Se você observar/i).count(), 0)
    await assertVisualLoaded()

    // Testa alternância para captura oficial Microsoft na etapa
    const beforeOfficialSrc = await p.locator('.visual-frame img').first().getAttribute('src')
    await click('Oficial')
    await assertVisualLoaded()
    const officialSrc = await p.locator('.visual-frame img').first().getAttribute('src')
    assert.notEqual(officialSrc, beforeOfficialSrc)
    await p.locator('.step-image-options button').first().click()
    await assertVisualLoaded()

    // Testa zoom (lightbox) no guia visual
    await click(/Ampliar imagem/)
    await p.locator('.lightbox-img').waitFor()
    const zoom = p.getByRole('dialog')
    await zoom.waitFor()
    await width()
    assert(await zoom.getByRole('button', { name: /Fechar imagem/ }).evaluate(el => el === document.activeElement))
    await p.keyboard.press('1')
    await p.keyboard.press('2')
    assert.equal(await zoom.count(), 1)
    assert.match(await p.locator('body').innerText(), /Pergunta 1/)
    await p.keyboard.press('Escape')
    await zoom.waitFor({ state: 'detached' })
    assert(await button(/Ampliar imagem/).evaluate(el => el === document.activeElement))
    await button(/Abrir visual em tamanho maior/).click()
    await zoom.getByRole('button', { name: /Fechar imagem/ }).click()
    await zoom.waitFor({ state: 'detached' })

    // Testa botões diretos (Wi-Fi / Cabo de rede) e exemplo real na tela
    await button(/Cabo de rede/).tap()
    await button(/^Sim/).tap()
    await shot('diagnostico')
    await p.locator('.sample summary').click()
    await contains('Exemplos ilustrativos')
    await p.locator('.sample summary').click()
    await p.locator('.cmd-guide summary').click()
    await contains('O que observar na saída')
    await p.locator('.cmd-guide summary').click()
    await p.locator('.why:not(.sample):not(.cmd-guide) summary').click()
    await contains('Objetivo desta verificação')
    await p.locator('.observation summary').click()
    await field('Anotação desta etapa').fill('IP 169.254 visto no ipconfig')
    await click('Não consegui verificar')
    await click('Voltar')
    assert.equal(await field('Anotação desta etapa').inputValue(), 'IP 169.254 visto no ipconfig')
    await button(/^Não/).tap()

    // Tela de solução prática
    await contains('2/2 · Solução prática')
    await contains('Como resolver passo a passo')
    await contains('Como confirmar se resolveu')
    await contains('Se ainda não resolveu')
    await assertVisualLoaded()
    await shot('solucao')

    // Chamado é 100% opcional (só abre ao clicar) e não inventa protocolo
    assert.equal(await p.locator('.ticket-drawer').count(), 0)
    await click('Gerar texto para chamado (opcional)')
    await p.locator('.ticket-drawer pre').waitFor()
    const defaultTicket = await p.locator('.ticket-drawer pre').innerText()
    assert(defaultTicket.includes('ATENDIMENTO — Sem internet') && !defaultTicket.includes('LS-'))
    await field('Nº do chamado (se já existir)').fill('INC-2026-901')
    await field('Equipamento').fill('Notebook Dell 5440')
    await field('O que foi feito').fill('Executado ipconfig /release e ipconfig /renew.')
    const fullText = await p.locator('.ticket-drawer pre').innerText()
    assert(fullText.includes('CHAMADO INC-2026-901') && fullText.includes('ipconfig /renew'))
    await click('Compacto')
    const shortText = await p.locator('.ticket-drawer pre').innerText()
    assert(shortText.includes('[INC-2026-901]') && shortText.length < fullText.length)
    await click('Completo')
    await click('Copiar texto')
    await contains('Copiado')
    assert.equal(await p.evaluate(() => navigator.clipboard.readText()), fullText)
    await click('Limpar cópia')
    await contains('Área de transferência limpa.')
    assert.equal(await p.evaluate(() => navigator.clipboard.readText()), '')
    await click('Concluir e voltar')
    await contains('Diagnóstico concluído. Nenhum dado foi salvo no histórico.')

    // Pausar + recarregar limpa o rascunho da memória
    await button(/Sem internet/).tap()
    await click('Pausar')
    await contains('Diagnóstico pausado')
    await p.reload()
    assert.equal(await p.getByText('Diagnóstico pausado').count(), 0)
    console.log('HTML portátil, 10 larguras, 129 visuais (86 guias + 43 oficiais), lightbox, solução prática, chamado opcional e reload OK')

    // 2. PWA offline, limpeza de legado, 12 categorias, filtros N1/N2 e plataforma, Procedimentos, Inventário e Ferramentas
    const base = 'http://127.0.0.1:4389/'
    await p.goto(base)
    await p.evaluate(() => {
      localStorage.setItem('lab-suporte-dados-v2', '{"version":2}')
      localStorage.setItem('lab-suporte-chamados', '[{"id":"antigo"}]')
      localStorage.setItem('lab-tema', 'light')
    })
    await p.reload()
    await contains('Offline disponível')
    const storageCheck = await p.evaluate(() => ({
      v2: localStorage.getItem('lab-suporte-dados-v2'),
      v1: localStorage.getItem('lab-suporte-chamados'),
      tema: localStorage.getItem('lab-tema'),
      sessionLen: sessionStorage.length,
    }))
    assert.deepEqual(storageCheck, { v2: null, v1: null, tema: 'light', sessionLen: 0 })

    await ctx.setOffline(true)
    await p.reload()
    await p.locator('.card').first().waitFor()
    // O cache da PWA precisa conter todas as imagens válidas, sem depender de rede.
    const offlineImages = await p.evaluate(async () => {
      const cacheNames = (await caches.keys()).filter(name => name.startsWith('lab-suporte-' + location.href + '-'))
      if (cacheNames.length !== 1) throw Error('Cache da instalação não encontrado ou duplicado')
      const cache = await caches.open(cacheNames[0])
      const files = (await cache.keys()).filter(req => req.url.endsWith('.webp'))
      for (const file of files) {
        const img = new Image()
        img.src = file.url
        await img.decode()
      }
      return files.length
    })
    assert.equal(offlineImages, portableImages)
    const filters = p.locator('#home-filters')
    assert(await filters.isHidden())
    await click('Filtros')
    assert(await filters.isVisible())
    for (const cat of [
      'Rede e VPN',
      'Acesso e contas',
      'Impressão',
      'Sistema',
      'Equipamentos',
      'Áudio e vídeo',
      'Aplicativos',
      'AD e Identidade',
      'Microsoft 365',
      'Infra de Redes',
      'Linux',
      'Avançado N2',
    ]) {
      await click(cat)
      const count = await p.locator('.card').count()
      assert(count > 0 && count < 150, 'Categoria ' + cat + ' retornou ' + count)
    }
    await click('Todos')
    assert.equal(await p.locator('.card').count(), 150)

    // Filtros N1/N2 e Plataforma (v4.0)
    await click('N2')
    const n2Count = await p.locator('.card').count()
    assert(n2Count >= 40 && n2Count < 150, 'Filtro N2 retornou ' + n2Count)
    await p.getByRole('group', { name: 'Filtrar por plataforma' }).getByRole('button', { name: 'Linux', exact: true }).click()
    assert(await p.locator('.card').count() > 0)
    await click('N1 + N2')
    await click('Todas plataformas')
    await click('Filtros')
    assert(await filters.isHidden())
    assert.equal(await p.locator('.card').count(), 150)

    // Aba Procedimentos (SOPs por especialidade + checklist apenas em memória)
    await click('Procedimentos')
    await contains('Biblioteca de procedimentos')
    await width()
    await shot('procedimentos')
    await p.locator('.proc-toggle').first().click()
    const firstImage = p.locator('.proc-instruction img')
    await firstImage.waitFor()
    const initialImage = await firstImage.getAttribute('src')
    await p.locator('.proc-step input').first().check()
    assert.notEqual(await firstImage.getAttribute('src'), initialImage)
    assert.equal(await p.locator('.proc-instruction').count(), 1)
    await click('Limpar marcações deste procedimento')
    await p.locator('.proc-toggle').first().click()
    await p.locator('.reference-filters summary').click()
    await click('Active Directory e Identidade')
    await p.locator('.proc-toggle').first().click()
    const firstProcCheck = p.locator('.proc-step input[type=checkbox]').first()
    await firstProcCheck.check()
    assert(await firstProcCheck.isChecked())
    await click('Limpar marcações deste procedimento')
    assert(!(await firstProcCheck.isChecked()))
    await click('Todas')
    await click('Diagnóstico')

    await click('Ferramentas')
    const commandsTab = p.getByRole('tab', { name: 'Comandos', exact: true })
    await commandsTab.focus()
    await p.keyboard.press('ArrowRight')
    await p.getByRole('tab', { name: 'Sub-rede', selected: true }).waitFor()
    await p.keyboard.press('Home')
    await p.getByRole('tab', { name: 'Comandos', selected: true }).waitFor()
    await click('Inventário')
    await click('Cadastrar')
    await field('Patrimônio').fill('LAB-001')
    await field('Equipamento').fill('Estação de teste')
    await field('Setor').fill('Laboratório')
    await click('Salvar equipamento')
    await click('Editar')
    await field('Número de série').fill('FICTICIO')
    await click('Salvar equipamento')
    assert.equal(await p.getByRole('button', { name: /CSV/i }).count(), 0)
    assert.equal(await p.getByRole('button', { name: /Ver chamados/i }).count(), 0)
    await click('Novo atendimento')
    await contains('Equipamento selecionado')
    await click(/BitLocker/)
    await contains('Pergunta 1')
    await assertVisualLoaded()
    await p.keyboard.press('2')
    await contains('ID da chave de recuperação')
    await click('Pausar')
    await contains('Em memória:')
    await contains('apaga ao sair da página ou encerrar')
    assert.equal(await p.getByText(/expira em/i).count(), 0)
    await click('Retomar')
    await p.keyboard.press('1')
    await contains('2/2 · Solução prática')
    await click('Gerar texto para chamado (opcional)')
    assert.equal(await field('Patrimônio').inputValue(), 'LAB-001')
    await click('Concluir e voltar')

    const noDisk = await p.evaluate(() => ({
      keys: Object.keys(localStorage).filter((k) => k !== 'lab-tema' && k !== 'lab-iniciante'),
      sessionLen: sessionStorage.length,
    }))
    assert.deepEqual(noDisk, { keys: [], sessionLen: 0 })
    console.log('PWA offline, legado limpo, 12 filtros, N1/N2, Procedimentos, inventário e pré-preenchimento OK')

    // 3. Ferramentas (incluindo guias visuais em Hardware e Cabeamento), Treino, Temas, Tela oculta
    await click('Ferramentas')
    await shot('ferramentas')
    await p.locator('summary', { hasText: 'Personalizar destino' }).click()
    await field('Destino autorizado (IP ou host)').fill('10.0.0.1 && calc')
    await contains('Use apenas letras')
    await field('Destino autorizado (IP ou host)').fill('10.20.30.1')
    await field('Porta TCP').fill('3389')
    await contains('ping 10.20.30.1')
    await contains('-Port 3389')
    await p.locator('.search input').fill('PowerShell')
    await click('Copiar')
    await click('Limpar busca')
    await click('Sub-rede')
    await field('IPv4/prefixo').fill('192.168.1.212/25')
    await contains('192.168.1.128')
    await contains('0.0.0.127')
    await contains('Privado (RFC 1918)')
    await field('Comparar com outro IPv4 (ex.: gateway)').fill('192.168.1.129')
    await contains('Pertence à mesma sub-rede')
    await field('Comparar com outro IPv4 (ex.: gateway)').fill('192.168.1.1')
    await contains('Fora desta sub-rede')
    await click('CIDR')
    await field('Prefixo ou máscara IPv4').fill('255.255.254.0')
    await contains('/23')
    for (const title of [
      'Portas e protocolos',
      'IPs privados',
      'Cabeamento e Infra',
      'Hardware',
      'Multi-fabricante',
      'Glossário',
      'Códigos de erro',
      'Checklists',
    ]) {
      await click(title)
      await width()
    }
    await click('Códigos de erro')
    await p.locator('.search input').fill('0x0000011b')
    await contains('PrintNightmare')
    await click('Portas e protocolos')
    await contains('407 Proxy Auth')
    await click('IPs privados')
    await p.locator('summary', { hasText: 'Analisar endereço MAC' }).click()
    await field('Endereço MAC').fill('02:1a:2b:3c:4d:5e')
    await contains('Aleatório / local')
    await contains('021a.2b3c.4d5e')
    await click('Cabeamento e Infra')
    assert.equal(await p.locator('.wire').count(), 16)
    await contains('802.3af')
    await assertVisualLoaded()
    await click('Multi-fabricante')
    await contains('ePSA')
    await assertVisualLoaded()
    await click('Hardware')
    await assertVisualLoaded()
    await click('Memória e armazenamento')
    await contains('M.2 NVMe')
    await click('Todos')
    await p.locator('summary', { hasText: 'Conversor de armazenamento' }).click()
    await field('Valor numérico').fill('500')
    await contains('465,7')
    await click('Checklists')
    await p.locator('summary').first().click()
    await p.locator('input[type=checkbox]').first().check()
    await click('Guia')
    await click('Tema escuro')
    await click('Ferramentas')
    await click('Checklists')
    await p.locator('summary').first().click()
    assert(await p.locator('input[type=checkbox]').first().isChecked())
    await click('Reiniciar lista')
    await click('Tema claro')

    await click('Treino')
    for (const [j, level] of ['Iniciante', 'Intermediário', 'Avançado'].entries()) {
      await click(new RegExp('^' + level))
      if (!j) await shot('treino')
      const total = await p.locator('.progress span').count()
      assert(total >= 25, 'Esperado ao menos 25 situações no nível ' + level)
      for (let i = 0; i < total; i++) {
        await p.locator('.case button').nth(i % 3).click()
        await click(i === total - 1 ? 'Ver desempenho' : 'Próxima situação')
      }
      await contains('de aproveitamento')
      await contains('Conduta indicada:')
      await click('Repetir nível')
      await click('Escolher nível')
    }
    await contains('melhor:')

    // Simulação corporativa multi-etapa (18 simulações: 12 N1 + 6 N2)
    await click(/Simulações corporativas \(18\)/)
    await p.locator('.sim-card').first().click()
    const simSteps = await p.locator('.progress span').count()
    assert(simSteps >= 4)
    for (let s = 0; s < simSteps; s++) {
      await p.locator('.case button').first().click()
      await click(s === simSteps - 1 ? 'Ver debriefing final' : 'Avançar atendimento')
    }
    await contains('Lições-chave deste atendimento')
    await click('Voltar às simulações')

    await click('Ocultar tela')
    await contains('Tela oculta')
    assert.equal(await p.title(), 'Tela oculta · Lab de Suporte')
    await click('Voltar à sessão')
    await click('Diagnóstico')
    await p.keyboard.press('/')
    await p.keyboard.type('LAB-001')
    await click(/Equipamentos \(/)
    await contains('LAB-001 · Estação de teste')
    await click('Diagnóstico')
    await p.setViewportSize({ width: 1366, height: 900 })
    await shot('desktop')
    console.log('Ferramentas, visuais offline, treino, temas, tela oculta e busca OK')

    // 4. Travessia completa de TODOS os 150 roteiros (direto do card, sem Iniciar diagnóstico!)
    await p.setViewportSize({ width: 360, height: 780 })
    const totals = await p.evaluate(async () => {
      const settle = () => new Promise((r) => queueMicrotask(r))
      const byName = (s) =>
        Array.from(document.querySelectorAll('button')).find((x) => x.textContent.trim() === s)
      const tap = async (el) => {
        if (!el || el.disabled)
          throw Error('Botão indisponível em ' + document.querySelector('h1')?.textContent)
        el.click()
        await settle()
      }
      let paths = 0,
        skips = 0
      const examples = new Set()
      async function walk(previous) {
        const image = document.querySelector('.step-images img')?.src
        if (!image || image === previous)
          throw Error('Guia ausente ou repetido em ' + document.querySelector('h1')?.textContent)
        if (image.startsWith('data:image/svg+xml')) examples.add(image)
        const q = document.querySelector('.choices')
        if (!q) {
          if (!document.querySelector('.solution-view')) throw Error('Solução ausente')
          paths++
          return
        }
        for (let i = 0; i < 4; i++) {
          await tap(document.querySelectorAll('.choices button,.skips button')[i])
          if (i < 2) await walk(image)
          else {
            if (!document.querySelector('.solution-view')) throw Error('Pulo sem solução')
            skips++
          }
          await tap(byName('Voltar'))
        }
      }
      const count = document.querySelectorAll('.card').length
      for (let k = 0; k < count; k++) {
        await tap(document.querySelectorAll('.card')[k])
        await walk()
        await tap(byName('Descartar diagnóstico'))
      }
      for (const uri of examples) {
        const img = new Image()
        img.src = uri
        await img.decode()
      }
      return { count, paths, skips, examples: examples.size }
    })
    console.log('Navegação nos roteiros', totals)
    assert.equal(totals.count, 150)
    assert(totals.examples >= 72)
    assert.equal(totals.paths, 514)
    assert.equal(totals.skips, 728)

    // 5. Sem exclusão automática por tempo + Encerrar sessão manual + Glossário + Guia
    await click('Ferramentas')
    await click('Inventário')
    await click('Remover')
    await click('Diagnóstico')
    await click('Como usar')
    await click('Lab de Suporte')
    await p.locator('.search input').fill('zz-naoexiste')
    await click('Limpar busca e filtros')
    await click(/Sem internet/)
    await p.evaluate(() => {
      const realNow = Date.now
      Date.now = () => realNow() + 60 * 60 * 1000
      window.dispatchEvent(new Event('focus'))
      Date.now = realNow
    })
    assert.equal(await p.getByText(/minutos sem uso/i).count(), 0)
    await click('Pausar')
    await contains('Diagnóstico pausado')
    await click('Encerrar sessão')
    await contains('Sessão encerrada. Os dados foram apagados.')
    assert.equal(await p.locator('.session-bar').count(), 0)
    assert.equal(await p.getByText('Diagnóstico pausado').count(), 0)

    await click('Ferramentas')
    await click('Glossário')
    await p.locator('.search input').fill('APIPA')
    await contains('IP automático de emergência')
    await click('Comandos')
    await click('PowerShell')
    await click('Bash (Linux)')
    await contains('systemctl')
    await click('Todos')
    for (const b of (await p.locator('.command button').all()).slice(0, 6)) await b.click()
    await click('Guia')
    await p.locator('summary', { hasText: 'Instalar e usar offline' }).click()
    await contains('Android (Chrome ou Edge)')
    await contains('Primeiros passos para técnicos iniciantes')
    await p.locator('summary', { hasText: 'Atalhos de teclado' }).click()
    await contains('Windows + Ctrl + Shift + B')
    await contains('Lab de Suporte 5.0')

    // Simular restauração com o mesmo DOM, inclusive se o Chrome descartar o cache de navegação.
    await click('Diagnóstico')
    await click(/Sem internet/)
    await p.locator('.observation summary').click()
    await field('Anotação desta etapa').fill('ANOTACAO-PRIVADA')
    await p.evaluate(() => {
      window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }))
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
    })
    const assertFresh = async () => {
      await p.locator('.card').first().waitFor()
      assert.equal(await p.locator('.session-bar').count(), 0)
      assert.equal(await p.locator('.observation, .ticket-drawer, .lightbox').count(), 0)
      assert.equal(await p.locator('.search input').inputValue(), '')
      assert(!await p.evaluate(() => [...document.querySelectorAll('input,textarea')].some(el => el.value.includes('PRIVADA'))))
    }
    await assertFresh()
    // Navegação real e retorno pelo histórico, com ou sem BFCache.
    await click(/Sem internet/)
    await click('Pausar')
    await contains('Diagnóstico pausado')
    await p.locator('.search input').fill('BUSCA-PRIVADA')
    await p.goto(base + 'index.html')
    await p.locator('.card').first().waitFor()
    // Uma página restaurada do BFCache não dispara um novo evento load.
    await p.goBack({ waitUntil: 'commit' })
    assert.equal(p.url(), base)
    await assertFresh()
    console.log('Retorno pelo histórico, restauração simulada e imagens offline OK')
    assert.deepEqual(errors, [])
    console.log('Encerramento manual, ausência de exclusão automática e zero erros OK')
  } finally {
    await browser?.close()
    await server.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
