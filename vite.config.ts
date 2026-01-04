import { defineConfig } from 'vite'

export default defineConfig({
    base: './',
    // infinite-debugger-loop workaround
    server: {
        hmr: {
            overlay: false,
        }
    }
})
