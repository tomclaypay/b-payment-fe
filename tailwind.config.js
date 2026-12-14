module.exports = {
  content: ['./app/**/*.jsx', './components/**/*.jsx'],
  theme: {
    extend: {
      colors: {
        ink: '#072B45', // text, buttons: the logo's darkest blue
        flame: '#22A4FB', // brand panel: the logo's light blue
        mist: '#E3F3FF', // quiet controls
        mark: '#FFE45C', // highlighter, only for text that must match exactly
        muted: '#48637A',
        paid: '#0A7D59',
        failed: '#C22F2F',
      },
      fontFamily: {
        'league': ['LeagueSpartan', 'sans-serif']
      },
    },
  },
  corePlugins: {
  },
  plugins: [
  ],
}
