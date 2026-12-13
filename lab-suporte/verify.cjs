const { chromium } = require('playwright')
const { preview } = require('vite')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const capture = 'docs/telas/'
fs.mkdirSync(capture, { recursive: true })
;(async () => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 4389, strictPort: true } })
  let browser
  try {
    browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', headless: true })
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      acceptDownloads: true,
      permissions: ['clipboard-read', 'clipboard-write'],
    })
    const p = await ctx.newPage()
    const errors = []
    const watch = (p) => {
      p.setDefaultTimeout(4000)
      p.on('pageerror', (e) => {
        errors.push(e.message)
        console.error(e.message)
      })
      p.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text())
      })
      p.on('dialog', (d) => d.accept())
    }
    watch(p)
    const button = (s) => p.getByRole('button', { name: s, exact: typeof s === 'string' }).first()
    const click = (s) => button(s).click()
    const field = (s) => p.getByLabel(s, { exact: true })
    const contains = async (s) => {
      await p.getByText(s, { exact: false }).first().waitFor()
    }
    async function width() {
      const [doc, v] = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth])
      assert(doc <= v, 'Overflow ' + doc + ' > ' + v)
    }
    async function shot(s) {
      await p.evaluate(() => document.fonts.ready)
      await width()
      await p.screenshot({ path: capture + s + '.png' })
    }
    await p.goto(pathToFileURL('Lab-de-Suporte.html').href)
    await p.locator('.card').first().waitFor()
    assert.equal(await p.locator('.card').count(), 26)
    for (const w of [320, 360, 375, 390, 412, 430, 768, 900, 1024, 1366]) {
      await p.setViewportSize({ width: w, height: 844 })
      await width()
    }
    await p.setViewportSize({ width: 390, height: 844 })
    await shot('inicio')
    await button(/Sem internet/).tap()
    await click('Iniciar diagnóstico')
    await button(/^Não/).tap()
    await button(/^Sim/).tap()
    await shot('diagnostico')
    await p.locator('.sample summary').click()
    await contains('Exemplo fictício. Os valores')
    await p.locator('.sample summary').click()
    await p.locator('.why:not(.sample) summary').click()
    await p.locator('.observation summary').click()
    await field('Observação do teste').fill('Verificação incompleta')
    await click('Não consegui verificar')
    await click('Voltar')
    assert.equal(await field('Observação do teste').inputValue(), 'Verificação incompleta')
    await click('Não se aplica')
    await click('Não testei')
    await click('Revisar chamado')
    await contains('Status: Pendente')
    await click('Salvar e encerrar')
    await p.locator('details.record summary').last().click()
    await contains('Etapas sem teste')
    await p.reload()
    await click('Histórico')
    assert.equal(await p.locator('details.record').count(), 0)
    await contains('Salve um atendimento para consultar o histórico.')
    console.log('HTML portátil, 10 larguras, toque, retorno, pendência e limpeza ao recarregar OK')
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
    await click('Equipamentos')
    assert((await p.locator('.card').count()) < 26)
    await click('Todos')
    await click('Ferramentas')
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
    await click('Diagnóstico')
    await p.locator('.search input').fill('toner')
    await click(/Impressora não imprime/)
    await p.locator('select').first().selectOption({ index: 1 })
    assert.equal(await field('Patrimônio').inputValue(), 'LAB-001')
    await field('Solicitante').fill('Teste simulado')
    await field('Técnico responsável').fill('Equipe de teste')
    await p.getByRole('combobox', { name: 'Sistema' }).selectOption('Windows 11')
    await p.getByRole('combobox', { name: 'Prioridade' }).selectOption('Alta')
    await click('Iniciar diagnóstico')
    await click(/^Sim/)
    await click('Pausar')
    await click('Retomar')
    await contains('A impressora aparece no Windows?')
    await click('Editar identificação')
    await click('Continuar atendimento')
    await click(/^Sim/)
    await click(/^Não/)
    await click(/^Sim/)
    await p.locator('textarea').first().fill('Somente o trabalho autorizado foi cancelado.')
    await click('Sim')
    await click('Voltar')
    await click(/^Sim/)
    await click('Revisar chamado')
    const text = await p.locator('pre').innerText()
    assert(
      text.includes('Somente o trabalho autorizado') &&
        text.includes('Status: Resolvido') &&
        text.includes('Prioridade: Alta'),
    )
    await click('Compacto')
    const shortText = await p.locator('pre').innerText()
    assert(shortText.includes('Reteste: OK') && shortText.length < text.length)
    await click('Completo')
    await click('Copiar chamado')
    await contains('Copiado')
    await click('Limpar cópia')
    await contains('Área de transferência limpa.')
    await click('Salvar e encerrar')
    await click('Diagnóstico')
    await click(/Não consigo entrar/)
    assert.equal(await field('Solicitante').inputValue(), '')
    await click('Iniciar diagnóstico')
    await click(/^Sim/)
    await click('Não')
    await contains('Status · Não resolvido')
    await p.locator('input[type=checkbox]').check()
    assert(await button('Revisar chamado').isDisabled())
    await field('Equipe que recebeu').fill('Acessos')
    await click('Revisar chamado')
    await contains('Status: Encaminhado')
    await click('Salvar e encerrar')
    await shot('historico')
    await contains('Em memória:')
    const resolvedMetric = p.locator('.metrics button', { hasText: /^\d+\s*Resolvido$/ })
    await resolvedMetric.click()
    assert.equal(await p.locator('details.record').count(), 1)
    await resolvedMetric.click()
    assert.equal(await p.locator('details.record').count(), 2)
    assert.equal(await p.getByRole('button', { name: /CSV/i }).count(), 0)
    assert.equal(await p.getByText(/Backup e restauração/i).count(), 0)
    await click('Copiar resumo')
    await contains('Copiado')
    await click('Limpar cópia')
    await contains('Área de transferência limpa.')
    await p.locator('.criteria summary').click()
    await field('Status').selectOption('Encaminhado')
    assert.equal(await p.locator('details.record').count(), 1)
    await p.locator('details.record summary').last().click()
    await click('Editar')
    await click('Não')
    await click('Revisar chamado')
    await click('Salvar e encerrar')
    await click('Copiar resumo')
    await contains('Copiado')
    await click('Limpar cópia')
    await contains('Área de transferência limpa.')
    await p.locator('.criteria summary').click()
    await field('Status').selectOption('Não resolvido')
    assert.equal(await p.locator('details.record').count(), 1)
    await click('Limpar filtros')
    await field('Categoria').selectOption('Impressora não imprime')
    await field('De').fill('2020-01-01')
    await field('Até').fill('2099-12-31')
    assert.equal(await p.locator('details.record').count(), 1)
    await click('Ferramentas')
    await click('Inventário')
    await click('Ver chamados')
    assert.equal(await p.locator('details.record').count(), 1)
    await click('Limpar filtros')
    assert.equal(await p.locator('details.record').count(), 2)
    const noDisk = await p.evaluate(() => ({
      keys: Object.keys(localStorage).filter((k) => k !== 'lab-tema'),
      sessionLen: sessionStorage.length,
    }))
    assert.deepEqual(noDisk, { keys: [], sessionLen: 0 })
    console.log('Offline, limpeza de dados antigos, inventário, retomada na sessão e histórico OK')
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
      'Cabeamento',
      'Hardware',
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
    await click('Cabeamento')
    assert.equal(await p.locator('.wire').count(), 16)
    await click('Hardware')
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
      await click(new RegExp(level))
      if (!j) await shot('treino')
      for (let i = 0; i < 5; i++) {
        await p.locator('.case button').nth(i % 3).click()
        await click(i === 4 ? 'Ver desempenho' : 'Próxima situação')
      }
      await contains('de aproveitamento')
      await contains('Conduta indicada:')
      await click('Repetir nível')
      await click('Escolher nível')
    }
    await contains('melhor:')
    await click('Ocultar tela')
    await contains('Tela oculta')
    assert.equal(await p.title(), 'Tela oculta · Lab de Suporte')
    await click('Voltar à sessão')
    await click('Diagnóstico')
    await p.keyboard.press('/')
    await p.keyboard.type('LAB-001')
    await click(/Chamados \(/)
    await contains('1 de 2')
    await click('Diagnóstico')
    await click(/VPN não conecta/)
    await click('Descartar rascunho')
    await p.setViewportSize({ width: 1366, height: 900 })
    await shot('desktop')
    console.log('Ferramentas, treinamento, temas, busca e descarte OK')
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
      async function walk() {
        const q = document.querySelector('.choices')
        if (!q) {
          if (!byName('Não testei')) throw Error('Final ausente')
          paths++
          return
        }
        for (let i = 0; i < 4; i++) {
          await tap(document.querySelectorAll('.choices button,.skips button')[i])
          if (i < 2) await walk()
          else {
            if (!byName('Não testei')) throw Error('Pulo sem saída')
            skips++
          }
          await tap(byName('Voltar'))
        }
      }
      const count = document.querySelectorAll('.card').length
      for (let k = 0; k < count; k++) {
        await tap(document.querySelectorAll('.card')[k])
        await tap(byName('Iniciar diagnóstico'))
        await walk()
        await tap(byName('Descartar rascunho'))
      }
      return { count, paths, skips }
    })
    console.log('Navegação nos roteiros', totals)
    assert.deepEqual(totals, { count: 26, paths: 115, skips: 178 })
    await click(/Monitor sem imagem/)
    await click('Iniciar diagnóstico')
    await click(/^Não/)
    await p.locator('summary').first().click()
    await field('Causa confirmada').fill('Demonstração com dado fictício')
    await click('Sim')
    assert(await button('Revisar chamado').isDisabled())
    await field('Evidência da confirmação').fill('Observação fictícia')
    await click('Revisar chamado')
    await click('Editar resultado')
    await click('Pausar')
    await click('Descartar')
    await click('Ferramentas')
    await click('Inventário')
    await click('Cadastrar')
    await click('Cancelar')
    await click('Remover')
    await click('Diagnóstico')
    await click('Como usar')
    await click('Lab de Suporte')
    await p.locator('.search input').fill('zz-naoexiste')
    await click('Limpar busca e filtros')
    await click('Histórico')
    await p.locator('details.record summary').last().click()
    await click('Copiar')
    await click('Apagar')
    assert.equal(await p.locator('details.record').count(), 1)
    await click('Encerrar sessão')
    await contains('Sessão encerrada. Os dados foram apagados.')
    assert.equal(await p.locator('.session-bar').count(), 0)
    await click('Histórico')
    assert.equal(await p.locator('details.record').count(), 0)
    await click('Diagnóstico')
    await click(/Sem internet/)
    await p.evaluate(() => {
      const realNow = Date.now
      Date.now = () => realNow() + 16 * 60 * 1000
      window.dispatchEvent(new Event('focus'))
      Date.now = realNow
    })
    await contains('Sessão encerrada após 15 minutos sem uso.')
    await click('Ferramentas')
    await click('Glossário')
    await p.locator('.search input').fill('APIPA')
    await contains('Endereçamento automático')
    await click('Comandos')
    await click('PowerShell')
    await click('Todos')
    for (const b of (await p.locator('.command button').all()).slice(0, 6)) await b.click()
    await click('Guia')
    await contains('Windows + Ctrl + Shift + B')
    assert.deepEqual(errors, [])
    console.log('Encerramento manual, expiração por inatividade e ausência de erros OK')
  } finally {
    await browser?.close()
    await server.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
