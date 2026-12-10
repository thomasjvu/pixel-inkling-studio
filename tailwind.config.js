/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#0a0c14",
        panel: "#121624",
        panelLight: "#181e30",
        edge: "#252d45",
      },
    },
  },
  plugins: [],
};
