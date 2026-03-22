import { FlatCompat } from '@eslint/eslintrc'
import baseConfig from '@hoon/config/eslint'

const compat = new FlatCompat()

export default [
  ...compat.config(baseConfig),
  ...compat.extends('next/core-web-vitals'),
]
