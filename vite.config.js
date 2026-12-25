import { generate } from './scripts/pages.mjs'

const input = generate()

// Keeps the inner pages in step with index.html while you work
const pages = {
  name: 'pages',
  configureServer(server) {
    server.watcher.on('change', f => { if (f.replaceAll('\\', '/') !== input[0].replaceAll('\\', '/')) return
      // A half-finished edit should not stop the local site: say what is wrong and wait for the next save
      try { generate() } catch (e) { server.config.logger.error(`Inner pages not rebuilt: ${e.message}`) }
    })
  },
}

// Puts the small stylesheet inside each page, which saves a request before first paint
const inlineCss = {
  name: 'inline-css',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, bundle) {
    const html = Object.values(bundle).filter(f => f.fileName.endsWith('.html'))
    for (const [file, asset] of Object.entries(bundle)) {
      if (!file.endsWith('.css')) continue
      const tag = new RegExp(`<link[^>]*href="/${file}"[^>]*>`)
      const used = html.filter(p => tag.test(p.source))
      used.forEach(p => { p.source = p.source.replace(tag, () => `<style>${asset.source}</style>`) })
      if (used.length) delete bundle[file]
    }
  },
}

export default { appType: 'mpa', build: { rollupOptions: { input } }, plugins: [pages, inlineCss] }
