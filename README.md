# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

## Docker (Production)

This frontend is built with Vite, so `VITE_*` values are compiled at build time.

### Build

```bash
docker build \
  -t testnode-frontend \
  --build-arg VITE_API_GATEWAY_URL=https://your-gateway.example.com/api/v1 \
  --build-arg VITE_KEYCLOAK_URL=https://your-keycloak.example.com \
  --build-arg VITE_KEYCLOAK_REALM=auth-realm \
  --build-arg VITE_KEYCLOAK_CLIENT_ID=web-client \
  --build-arg VITE_KEYCLOAK_ON_LOAD=check-sso \
  .
```

### Run

```bash
docker run --rm -p 3000:80 testnode-frontend
```

### Notes

- SPA refresh is supported in nginx via `try_files $uri $uri/ /index.html;`.
- Routes like `/dashboard`, `/teacher/questions`, `/admin/import`, and `/tests/:testId` work after browser refresh.
- API calls are sent to `VITE_API_GATEWAY_URL` baked into the image during build.
- If you do not set `VITE_API_GATEWAY_URL`, the app fallback is `http://localhost:8080/api/v1` (development default), which is not suitable for production.
- This Docker image serves static assets only; `/api/v1` routing must be handled by your API gateway or external reverse proxy.
