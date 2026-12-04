/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        alabaster: "#FAF9F6",
        ink: "#1C1917",
        stoneborder: "#E7E5E4",
      },
    },
  },
  plugins: [],
};
