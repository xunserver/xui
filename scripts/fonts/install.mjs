#!/usr/bin/env node
import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import os from 'node:os'

const candidates = [
  '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',
  '/usr/share/fonts/opentype/noto/NotoSansCJKsc-Regular.otf',
  '/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc',
]

if (process.platform === 'darwin') {
  process.stdout.write('macOS uses PingFang SC for the docs CJK stack; no install needed.\n')
  process.exit(0)
}

if (process.platform === 'win32') {
  process.stdout.write('Windows uses Microsoft YaHei for the docs CJK stack; no install needed.\n')
  process.exit(0)
}

if (candidates.some((file) => existsSync(file))) {
  process.stdout.write('Noto Sans CJK SC is already installed.\n')
  process.exit(0)
}

if (process.platform !== 'linux') {
  process.stderr.write(
    `No automatic CJK font install for ${os.platform()}. Install Noto Sans CJK SC before running docs visual evidence.\n`,
  )
  process.exit(1)
}

process.stdout.write('Installing fonts-noto-cjk (Noto Sans CJK SC) with apt-get...\n')
const update = spawnSync('sudo', ['apt-get', 'update'], { stdio: 'inherit' })
if (update.status !== 0) {
  process.stderr.write('apt-get update failed; run this script with an account that can use sudo.\n')
  process.exit(update.status ?? 1)
}
const install = spawnSync('sudo', ['apt-get', 'install', '-y', 'fonts-noto-cjk'], {
  stdio: 'inherit',
})
if (install.status !== 0) {
  process.stderr.write('Could not install fonts-noto-cjk; install Noto Sans CJK SC manually.\n')
  process.exit(install.status ?? 1)
}
process.stdout.write('Installed fonts-noto-cjk.\n')
