import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
mkdirSync('.test-output', { recursive: true })
const browser = process.env.CDP
  ? await chromium.connectOverCDP(process.env.CDP)
  : await chromium.launch({
      channel: 'msedge',
      args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
    })
try {
  const page = await browser.newPage()
  const errors = []
  page.setDefaultTimeout(10000)
  page.on('response', (res) => {
    if (res.status() >= 400) errors.push(res.url())
  })
  page.on('pageerror', (err) => {
    console.log(err.message)
    errors.push(err.message)
  })
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.log(msg.text().slice(0, 280))
  })
  async function snap(name) {
    await page.waitForTimeout(350)
    await page.screenshot({ path: '.test-output/' + name + '.png' })
  }
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('http://127.0.0.1:4826')
  await snap('front')
  await page
    .locator('canvas')
    .screenshot({ path: '.test-output/street-poster.jpg', quality: 86 })
  assert.equal(await page.locator('canvas').count(), 1)
  await page.mouse.move(610, 350)
  await page.mouse.wheel(0, 300)
  await snap('half')
  await page.click('#hint')
  await page.waitForTimeout(1550)
  await snap('open')
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(1250)
  await snap('shop')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.click('#home')
  await page.waitForTimeout(1250)
  await snap('phone')
  await page.click('#pause')
  await page.click('#prev')
  await snap('phone-shop')
  assert.equal(await page.locator('#visit').textContent(), '进入 QingBam ↗')
  await page.click('#visit')
  await page.waitForURL('**/QingBam/')
  await page.waitForSelector('#attack')
  await page.goBack()
  await page.waitForSelector('#visit')
  assert.equal(await page.locator('#visit').textContent(), '进入 QingBam ↗')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.click('#home')
  for (const [x, name, y] of [
    [396, 'Surface', 285],
    [884, 'Board', 285],
    [884, 'Pulse', 432],
    [396, 'Form', 432],
    [160, 'Bam', 432],
  ]) {
    await page.mouse.click(x, y)
    assert.equal(
      await page.locator('#visit').textContent(),
      '进入 Qing' + name + ' ↗',
    )
    if (name === 'Pulse') await snap('pulse')
    await page.click('#home')
  }
  await page.click('#list')
  assert.equal(await page.locator('dialog a').count(), 5)
  await page.keyboard.press('Escape')
  await page.mouse.move(544, 420)
  await page.mouse.down()
  await page.mouse.move(143, 420)
  await page.mouse.up()
  assert.equal(await page.isVisible('#visit'), false)
  await page.mouse.move(1150, 410)
  await page.mouse.down({ button: 'right' })
  await page.mouse.move(40, 410)
  await page.mouse.up({ button: 'right' })
  await snap('pan')
  await page.click('#compass')
  await page.keyboard.press('ArrowRight')
  assert.equal(await page.locator('#visit').textContent(), '进入 QingSurface ↗')
  await page.keyboard.press('ArrowRight')
  await page.click('#visit')
  await page.waitForURL('**/QingBoard.html')
  await page.goBack()
  await page.waitForSelector('#visit')
  const backup = await browser.newPage()
  await backup.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith('webgl') ? null : get.call(this, type, ...args)
    }
  })
  await backup.goto('http://127.0.0.1:4826/')
  assert.ok(await backup.isVisible('dialog'))
  await backup.close()
  assert.deepEqual(errors, [])
  console.log('PASS')
} finally {
  await browser.close()
}
