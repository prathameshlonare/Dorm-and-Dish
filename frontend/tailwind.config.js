module.exports = {
  darkMode: ["class"],
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        // Navin HSL colors sathi CSS variables vapru, jeणेकरून ekach thikani HSL value asel
        'custom-green': {
          500: 'rgb(22, 163, 74)',
          600: 'rgb(16, 128, 55)',
        },
        // 1. Sidebar Colors (Used Directly)
        'sidebar-dark': 'hsl(168 59% 14%)',      // Dark Green
        'sidebar-accent': 'hsl(95 24% 51%)',     // Light Green/Moss Green

        // 2. Main Color Palette (Mapping to Shadcn Variables)
        // Primary: Main Action Color (Moss Green)
        'primary': {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        // Secondary: Accent/Highlight Color (Gold/Yellow)
        'secondary': {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        // Destructive: Standard Red
        'destructive': {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },

        // 3. SHADCN BASE COLORS (Mapping to variables)
        'background': 'hsl(var(--background))',
        'foreground': 'hsl(var(--foreground))',
        'card': 'hsl(var(--card))',
        'border': 'hsl(var(--border))',
        'input': 'hsl(var(--input))',
        'ring': 'hsl(var(--ring))',
        'muted': 'hsl(var(--muted))',
        'accent': 'hsl(var(--accent))',
        'popover': 'hsl(var(--popover))',
        'card-foreground': 'hsl(var(--card-foreground))',
        'muted-foreground': 'hsl(var(--muted-foreground))',
        'accent-foreground': 'hsl(var(--accent-foreground))',
        'popover-foreground': 'hsl(var(--popover-foreground))',
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};