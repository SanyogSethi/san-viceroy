/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Bebas Neue', 'Orbitron', 'sans-serif'],
        'display-vice': ['Bebas Neue', 'sans-serif'],
        body: ['Rajdhani', 'sans-serif'],
      },
      colors: {
        void: '#0a0612',
        charcoal: '#1a1225',
        midnight: '#120a1a',
        surface: '#1e1328',
        border: '#2d1f3d',
        neon: {
          cyan: '#00e5ff',
          magenta: '#ff00d4',
          amber: '#ff9f00',
          green: '#00ff88',
          red: '#ff3366',
        },
        haze: 'rgba(0, 229, 255, 0.08)',
        bleed: 'rgba(255, 0, 212, 0.12)',
        vice: {
          sunset: '#ff6b35',
          pink: '#ff00d4',
          teal: '#00e5ff',
          purple: '#9d4edd',
          palm: '#00ff88',
          night: '#1a0a2e',
          coral: '#ff8c69',
        },
      },
      animation: {
        'pulse-slow': 'pulse-slow 4s ease-in-out infinite',
        'glitch': 'glitch 0.3s ease-in-out infinite',
        'scan': 'scan 8s linear infinite',
        'grid-drift': 'grid-drift 60s linear infinite',
        'zone-panic': 'zone-panic 2s ease-in-out infinite',
        'zone-coop': 'zone-coop 3s ease-in-out infinite',
        'zone-storm': 'zone-storm 4s ease-in-out infinite',
      },
      keyframes: {
        'pulse-slow': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
        'glitch': {
          '0%': { transform: 'translate(0)' },
          '20%': { transform: 'translate(-2px, 2px)' },
          '40%': { transform: 'translate(2px, -2px)' },
          '60%': { transform: 'translate(-2px, -2px)' },
          '80%': { transform: 'translate(2px, 2px)' },
          '100%': { transform: 'translate(0)' },
        },
        'scan': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        'grid-drift': {
          '0%': { transform: 'translate(0, 0)' },
          '100%': { transform: 'translate(2%, 2%)' },
        },
        'zone-panic': {
          '0%, 100%': { opacity: '0.5', boxShadow: '0 0 20px rgba(255, 51, 102, 0.4)' },
          '50%': { opacity: '1', boxShadow: '0 0 40px rgba(255, 51, 102, 0.7)' },
        },
        'zone-coop': {
          '0%, 100%': { opacity: '0.7', boxShadow: '0 0 15px rgba(0, 255, 136, 0.3)' },
          '50%': { opacity: '1', boxShadow: '0 0 30px rgba(0, 255, 136, 0.5)' },
        },
        'zone-storm': {
          '0%': { filter: 'hue-rotate(0deg)' },
          '25%': { filter: 'hue-rotate(5deg)' },
          '50%': { filter: 'hue-rotate(-5deg)' },
          '75%': { filter: 'hue-rotate(3deg)' },
          '100%': { filter: 'hue-rotate(0deg)' },
        },
      },
      boxShadow: {
        'hud': '0 0 20px rgba(0, 245, 255, 0.15), inset 0 0 60px rgba(0, 245, 255, 0.03)',
        'hud-magenta': '0 0 20px rgba(255, 0, 170, 0.12), inset 0 0 40px rgba(255, 0, 170, 0.02)',
        'glow-cyan': '0 0 30px rgba(0, 245, 255, 0.4)',
        'glow-amber': '0 0 25px rgba(255, 184, 0, 0.3)',
      },
      backgroundImage: {
        'grid-pattern': 'linear-gradient(rgba(0, 229, 255, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 229, 255, 0.04) 1px, transparent 1px)',
        'vice-sunset': 'linear-gradient(180deg, #1a0a2e 0%, #2d1a4a 40%, #1a0a2e 100%)',
        'vice-radial': 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(255, 107, 53, 0.15) 0%, transparent 50%)',
      },
      backgroundSize: {
        'grid': '48px 48px',
      },
    },
  },
  plugins: [],
}
