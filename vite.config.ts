import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import AutoImport from "unplugin-auto-import/vite";

// Base configuration
const base = process.env.BASE_PATH || "/";

// https://vite.dev/config/
export default defineConfig({
  define: {
    __BASE_PATH__: JSON.stringify(base),
  },

  plugins: [
    react(),

    AutoImport({
      imports: [
        {
          react: [
            ["default", "React"],
            "useState",
            "useEffect",
            "useContext",
            "useReducer",
            "useCallback",
            "useMemo",
            "useRef",
            "useImperativeHandle",
            "useLayoutEffect",
            "useDebugValue",
            "useDeferredValue",
            "useId",
            "useInsertionEffect",
            "useSyncExternalStore",
            "useTransition",
            "startTransition",
            "lazy",
            "memo",
            "forwardRef",
            "createContext",
            "createElement",
            "cloneElement",
            "isValidElement",
          ],
        },

        {
          "react-router-dom": [
            "useNavigate",
            "useLocation",
            "useParams",
            "useSearchParams",
            "Link",
            "NavLink",
            "Navigate",
            "Outlet",
          ],
        },

        {
          "react-i18next": [
            "useTranslation",
            "Trans",
          ],
        },
      ],

      dts: true,
    }),
  ],

  base,

  build: {
    sourcemap: false,
    outDir: "dist",
  },

  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
      "@frontend": resolve(import.meta.dirname, "./src/frontend"),
      "@admin": resolve(import.meta.dirname, "./src/admin"),
      "@shared": resolve(import.meta.dirname, "./src/shared"),
    },
  },

  server: {
    port: 3000,
    host: "0.0.0.0",
  },
});