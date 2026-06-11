/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#064E3B", // Emerald Green
          light: "#0A5C46",
          dark: "#043B2C",
        },
        secondary: {
          DEFAULT: "#D4AF37", // Royal Gold
          light: "#E5C158",
          dark: "#B38F24",
        },
        accent: {
          gold: "#D4AF37",
          emerald: "#064E3B",
        },
        background: {
          DEFAULT: "#0A0A0A", // Luxury Black
          elevated: "#121212",
        },
        surface: {
          DEFAULT: "#141414",
          card: "rgba(20, 20, 20, 0.8)",
        },
      },
      fontFamily: {
        arabic: ["var(--font-arabic, 'Cairo')", "var(--font-arabic-alt, 'Tajawal')", "sans-serif"],
        english: ["var(--font-english, 'Poppins')", "var(--font-english-alt, 'Montserrat')", "sans-serif"],
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
}
