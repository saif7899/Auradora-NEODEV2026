// Set per theme in src/index.css.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: { colors: { ink: v('ink'), panel: v('panel'), fg: v('fg'), gold: v('gold'), danger: v('danger'), accent: '#f9c50b', onaccent: '#262624' } } },
}
