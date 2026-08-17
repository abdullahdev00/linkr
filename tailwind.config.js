"use strict";
/** @type {import('tailwindcss').Config} */
module.exports = {
    // NOTE: Update this to include the paths to all of your component files.
    content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
    presets: [require("nativewind/preset")],
    theme: {
        extend: {
            colors: {
                primary: {
                    deepPurple: "#4A3FCF",
                    violet: "#6C5CE7",
                    lavender: "#9B8FFF",
                    DEFAULT: "#4A3FCF",
                },
                bg: {
                    white: "#FFFFFF",
                    offWhite: "#F5F5FA",
                },
                text: {
                    onDark: "#FFFFFF",
                    onLight: "#1A1A2E",
                    muted: "#8A8A9E",
                },
                accent: {
                    success: "#2ECC71",
                    danger: "#E74C3C",
                    teal: "#00CFC1",
                },
            },
            fontFamily: {
                sans: ["Poppins_400Regular"],
                medium: ["Poppins_500Medium"],
                semibold: ["Poppins_600SemiBold"],
                bold: ["Poppins_700Bold"],
            },
            borderRadius: {
                '2xl': '20px',
                '3xl': '24px',
                'full': '9999px',
            }
        },
    },
    plugins: [],
};
