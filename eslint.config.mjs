import nextVitals from "eslint-config-next/core-web-vitals"
import nextTypeScript from "eslint-config-next/typescript"

const eslintConfig = [
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts", ".claude/**", ".agents/**"] },
  ...nextVitals,
  ...nextTypeScript,
]

export default eslintConfig
