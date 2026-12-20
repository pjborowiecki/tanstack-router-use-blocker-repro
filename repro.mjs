import { chromium, webkit } from 'playwright'
import { preview } from 'vite'

const ROUNDS = 30

const server = await preview({ logLevel: 'error', preview: { port: 4173 } })

// Runs in the page: as soon as the input is in the DOM, asks whether an unload would be prevented.
function checkUnload() {
  const isPrevented = () => {
    const event = new Event('beforeunload', { cancelable: true })
    window.dispatchEvent(event)

    return event.defaultPrevented
  }

  return new Promise((resolve) => {
    new MutationObserver((_, observer) => {
      if (document.querySelector('input')) {
        observer.disconnect()
        const onCommit = isPrevented()
        setTimeout(() => resolve({ later: isPrevented(), onCommit }), 100)
      }
    }).observe(document.body, { childList: true, subtree: true })
    document.querySelector('a').click()
  })
}

for (const browserType of [chromium, webkit]) {
  const browser = await browserType.launch()
  const rounds = []
  for (let round = 0; round < ROUNDS; round += 1) {
    const page = await browser.newPage()
    await page.goto('http://localhost:4173/')
    await page.locator('a').waitFor()
    rounds.push(await page.evaluate(checkUnload))
    await page.close()
  }
  const count = (key) => rounds.filter((round) => round[key]).length
  console.log(
    `${browserType.name()} ${browser.version()}: unload prevented in ${count('onCommit')} of ${ROUNDS} rounds when the input appears, in ${count('later')} of ${ROUNDS} rounds 100 ms later`,
  )
  await browser.close()
}

await server.close()
