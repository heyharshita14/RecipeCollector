/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        midnight: "#101216",
        charcoal: "#171A21",
        card: "#1D222B",
        elevated: "#252B35",
        lime: "#C5F467",
        lavender: "#A99BFA",
        foreground: "#F4F5F7",
        muted: "#9CA3AF",
        border: "#303642",
        success: "#75D69C",
        danger: "#F07878",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        display: ["Space Grotesk", "sans-serif"],
      },
    },
  },
  plugins: [],
};
