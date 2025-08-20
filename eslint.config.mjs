import { FlatCompat } from "@eslint/eslintrc"
import { dirname } from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const compat = new FlatCompat({
  baseDirectory: __dirname,
})

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      "array-callback-return": [
        "error",
        {
          allowImplicit: false,
          checkForEach: true,
          allowVoid: true,
        },
      ],
      "no-await-in-loop": "error",
      "no-constant-binary-expression": "error",
      "no-constructor-return": "error",
      "no-duplicate-imports": [
        "error",
        {
          includeExports: true,
        },
      ],
      "no-new-native-nonconstructor": "error",
      "no-promise-executor-return": [
        "error",
        {
          allowVoid: true,
        },
      ],
      "no-self-compare": "error",
      "no-template-curly-in-string": "error",
      "no-unmodified-loop-condition": "error",
      "no-unreachable-loop": "error",
      "no-unused-private-class-members": "error",
      "arrow-body-style": ["error", "as-needed"],

      "capitalized-comments": [
        "error",
        "always",
        {
          ignoreConsecutiveComments: true,
        },
      ],
      "class-methods-use-this": [
        "error",
        {
          enforceForClassFields: true,
        },
      ],
      curly: ["error", "all"],
      "default-param-last": "error",
      "dot-notation": "error",
      eqeqeq: ["error", "always"],
      "func-name-matching": "error",
      "func-name-matching": "error",
      "func-names": "error",
      "func-style": [
        "error",
        "declaration",
        {
          allowArrowFunctions: true,
        },
      ],
      "grouped-accessor-pairs": ["error", "getBeforeSet"],
      "guard-for-in": "error",
      "init-declarations": ["error", "always"],
      "logical-assignment-operators": [
        "error",
        "always",
        {
          enforceForIfStatements: true,
        },
      ],
      "max-classes-per-file": [
        "error",
        {
          ignoreExpressions: true,
        },
      ],

      "max-depth": ["warn", 3],
      "max-lines": [
        "warn",
        {
          max: 150,
          skipBlankLines: true,
          skipComments: true,
        },
      ],
      "max-lines-per-function": [
        "warn",
        {
          max: 50,
          skipBlankLines: true,
          skipComments: true,
        },
      ],
      "max-nested-callbacks": ["error", 3],
      "max-params": ["warn", 3],
      "multiline-comment-style": ["error", "separate-lines"],
      "new-cap": "warn",
      "no-alert": "warn",
      "no-bitwise": "error",
      "no-caller": "error",
      "no-console": "off",
      "no-else-return": "error",
      "no-empty-function": "error",
      "no-empty-static-block": "error",
      "no-eq-null": "error",
      "no-eval": "error",
      "no-extend-native": "error",
      "no-extra-label": "error",
      "no-implicit-coercion": "error",
      "no-implicit-globals": "error",
      "no-implied-eval": "error",
      "no-inline-comments": "off",
      "no-invalid-this": "off",
      "no-iterator": "error",
      "no-labels": "error",
      "no-lone-blocks": "error",
      "no-lonely-if": "error",
      "no-loop-func": "error",
      "no-multi-assign": "warn",
      "no-multi-str": "error",
      "no-nested-ternary": "warn",
      "no-new": "error",
      "no-new-func": "error",
      "no-new-wrappers": "error",
      "no-object-constructor": "error",
      "no-octal-escape": "error",
      "no-param-reassign": "error",
      "no-plusplus": "error",
      "no-proto": "error",
      "no-return-assign": ["error", "always"],
      "no-script-url": "error",
      "no-sequences": "error",
      "no-shadow": "warn", // Todo: error
      "no-throw-literal": "error",
      "no-undef-init": "error",
      "no-undefined": "warn", // Todo: error
      "no-underscore-dangle": [
        "error",
        { allow: ["_id"], allowFunctionParams: false },
      ],
      "no-unneeded-ternary": [
        "error",
        {
          defaultAssignment: false,
        },
      ],
      "no-unused-expressions": [
        "error",
        {
          enforceForJSX: true,
        },
      ],
      // 184 207,
      "no-useless-call": "error",
      "no-useless-computed-key": [
        "error",
        {
          enforceForClassMembers: true,
        },
      ],
      "no-useless-concat": "error",
      "no-useless-constructor": "error",
      "no-useless-rename": "error",
      "no-useless-return": "error",
      "no-var": "error",
      "no-warning-comments": [
        "warn", // todo: change to error (ironique sa mere bruh)
        {
          terms: ["todo"],
        },
      ],
      "object-shorthand": ["error", "always"],
      "one-var": ["error", "never"],
      "operator-assignment": ["error", "always"],
      "prefer-arrow-callback": "error",
      "prefer-const": [
        "error",
        {
          destructuring: "any",
          ignoreReadBeforeAssign: false,
        },
      ],
      "prefer-destructuring": "error",
      "prefer-exponentiation-operator": "error",
      "prefer-numeric-literals": "error",
      "prefer-object-has-own": "error",
      "prefer-object-spread": "error",
      "prefer-promise-reject-errors": "error",
      "prefer-regex-literals": [
        "error",
        {
          disallowRedundantWrapping: true,
        },
      ],
      "prefer-rest-params": "error",
      "prefer-spread": "error",
      "prefer-template": "error",
      radix: "error",
      "require-await": "error",
      "require-unicode-regexp": "warn", // to change to error
      "symbol-description": "error",
      yoda: "error",
      //  line-comment-position
      indent: "off",
      "linebreak-style": ["error", "unix"],
      "newline-before-return": "error",
      "no-undef": "error",
      "padded-blocks": ["error", "never"],
      "padding-line-between-statements": [
        "error",
        {
          blankLine: "always",
          prev: "*",
          next: [
            "break",
            "case",
            "cjs-export",
            "class",
            "continue",
            "do",
            "export",
            "if",
            "return",
            "switch",
            "try",
            "while",
          ],
        },
        {
          blankLine: "always",
          prev: [
            "break",
            "case",
            "cjs-export",
            "class",
            "continue",
            "do",
            "export",
            "if",
            "return",
            "switch",
            "try",
            "while",
          ],
          next: "*",
        },
        {
          blankLine: "never",
          prev: ["const", "let"],
          next: "const",
        },
      ],
      quotes: [
        "error",
        "double",
        {
          avoidEscape: true,
          allowTemplateLiterals: true,
        },
      ],
      "space-before-blocks": "error",
      semi: ["error", "never"],

      "@next/next/no-html-link-for-pages": ["error", "./src/app"],
      "@next/next/no-img-element": "off",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      "react/no-unescaped-entities": [
        "error",
        {
          forbid: [">", "}"],
        },
      ],
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",
    },
  },
]

export default eslintConfig
