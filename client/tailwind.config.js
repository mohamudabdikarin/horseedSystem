/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // This tells Tailwind to scan all your component files
  ],
  theme: {
    extend: {
      colors: {
        // Here is our custom color palette
        primary: {
          DEFAULT: '#2B6CB0', // Our main button blue
          light: '#EBF4FF',  // A light hover or background
          dark: '#254E70',   // A dark hover (used in sidebar)
        },
        text: {
          DEFAULT: '#1A202C', // Our main text color
          secondary: '#718096', // Lighter text for subheadings
        },
        background: {
          light: '#F8FAFC', // Very light gray for page backgrounds
          DEFAULT: '#FFFFFF', // Main content background (white)
        },
        accent: {
          border: '#CBD5E1', // Borders
          danger: '#E53E3E', // Errors and delete buttons
        },
      },
    },
  },
  plugins: [],
}