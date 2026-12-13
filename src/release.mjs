import manifest from '../package.json' with { type: 'json' }

export const version = manifest.version
export const repo = 'https://github.com/qing-yi-5427/qing-zip'
export const release = `${repo}/releases/tag/v${version}`

function asset(suffix, size, sha256) {
  const name = `qing-zip-${version}-${suffix}`
  return { name, url: `${repo}/releases/download/v${version}/${name}`, size, sha256 }
}

export const setup = asset('setup.exe', 11495895,
  '251119fff9fccb0ab834078b2a44dece08754658344bd4730c16a525ebf5158c')
export const portable = asset('portable.zip', 15760387,
  'dc3297ea009d0dfa388945c73f6c2972b233781b2ccd3186b8cee841462c80b9')
