// Copia os tokens do design system para o site. A fonte é ../design-system/tokens.json -> tokens.css.
import { readFileSync, writeFileSync } from 'node:fs'

const header = '/* Cópia de ../design-system/tokens.css (fonte: tokens.json). Atualizar com: pnpm sync:tokens */\n'
writeFileSync('src/styles/tokens.css', header + readFileSync('../design-system/tokens.css', 'utf8'))
console.log('tokens.css atualizado')
