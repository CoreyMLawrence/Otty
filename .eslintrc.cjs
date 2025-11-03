module.exports = {
  root: true,
  extends: [
    "@react-native-community",
    "plugin:import/recommended",
    "plugin:import/typescript",
    "plugin:react-hooks/recommended",
    "prettier"
  ],
  parser: "@typescript-eslint/parser",
  parserOptions: {
    ecmaVersion: 2021,
    sourceType: "module"
  },
  plugins: [
    "@typescript-eslint",
    "import",
    "react",
    "react-hooks",
    "react-native",
    "react-native-a11y"
  ],
  env: {
    browser: true,
    node: true,
    es2021: true
  },
  settings: {
    react: {
      version: "detect"
    },
    "import/resolver": {
      typescript: {
        project: ["./tsconfig.json", "./apps/reader/tsconfig.json"]
      }
    }
  },
  rules: {
    "prettier/prettier": "off",
    "react/react-in-jsx-scope": "off",
    "react-native/no-inline-styles": "off",
    "react-native/sort-styles": "off"
  },
  ignorePatterns: [
    "node_modules",
    "dist",
    "build",
    ".expo",
    "**/generated"
  ]
};
