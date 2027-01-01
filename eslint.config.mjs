import next from 'eslint-config-next/core-web-vitals'
import ts from 'eslint-config-next/typescript'

const config = [
  ...next,
  ...ts,
  { ignores: ['.next/**', 'next-env.d.ts'] },
  // Photos come from short-lived private links, which the image optimiser cannot fetch or keep.
  { rules: { '@next/next/no-img-element': 'off' } },
]
export default config
