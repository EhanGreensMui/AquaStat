// ============================================================================
// TAILWIND CSS CONFIGURATION
// File: tailwind.config.js
// 
// This file configures Tailwind CSS for the Seawater Check application.
// Tailwind is a utility-first CSS framework that generates classes based
// on this configuration.
//
// Key sections:
// - content: Which files Tailwind should scan for class names
// - theme.extend: Custom colors, fonts, animations added to defaults
// - plugins: Additional Tailwind plugins (none currently)
//
// Reference: https://tailwindcss.com/docs/configuration
// ============================================================================

/** @type {import('tailwindcss').Config} */
module.exports = {
  // --------------------------------------------------------------------------
  // CONTENT
  // --------------------------------------------------------------------------
  // 
  // Tailwind scans these files to find which utility classes are used.
  // Only classes found in these files are included in the final CSS.
  // This keeps the production CSS bundle small.
  //
  // The glob patterns match:
  // - All .js, .ts, .jsx, .tsx, .mdx files
  // - In src/pages, src/components, and src/app directories
  // --------------------------------------------------------------------------
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  
  // --------------------------------------------------------------------------
  // THEME
  // --------------------------------------------------------------------------
  // 
  // The theme section customizes Tailwind's default design system.
  // Using 'extend' adds to the defaults rather than replacing them.
  // --------------------------------------------------------------------------
  theme: {
    extend: {
      // ----------------------------------------------------------------------
      // CUSTOM COLORS
      // ----------------------------------------------------------------------
      // 
      // These colors supplement Tailwind's default palette.
      // Usage: bg-teal-500, text-ocean-blue, etc.
      //
      // We define semantic color groups for our application:
      // - teal: Primary brand color (healthy water status)
      // - ocean: Alternative blue tones
      // - sand: Warm accent color
      // ----------------------------------------------------------------------
      colors: {
        // Teal palette - Primary brand colors
        // These are used for healthy status, primary buttons, links
        teal: {
          50: '#f0fdfa',   // Very light teal - backgrounds
          100: '#ccfbf1',  // Light teal
          200: '#99f6e4',  // 
          300: '#5eead4',  //
          400: '#2dd4bf',  // Lighter accent - hover states
          500: '#14b8a6',  // Primary teal - main brand color
          600: '#0d9488',  // Darker - active states
          700: '#0f766e',  //
          800: '#115e59',  //
          900: '#134e4a',  // Very dark teal
          950: '#042f2e',  // Darkest
        },
        
        // Ocean palette - Secondary blues
        // Used for variety and complementary accents
        ocean: {
          blue: '#2c5f8d',   // Deep ocean blue
          dark: '#1a3d5c',   // Darker shade
          light: '#4a8bc2',  // Lighter shade
        },
        
        // Sand palette - Warm accent
        // Could be used for beach-related visuals
        sand: {
          beige: '#d4c5a9',
          light: '#e8dcc8',
          dark: '#b8a78a',
        },
      },
      
      // ----------------------------------------------------------------------
      // CUSTOM FONTS
      // ----------------------------------------------------------------------
      // 
      // Font family definitions with fallback stacks.
      // Usage: font-sans (default), font-display
      // ----------------------------------------------------------------------
      fontFamily: {
        // Sans-serif stack - used for body text
        // Inter is loaded via Google Fonts in layout.js
        sans: [
          'Inter',           // Primary font
          '-apple-system',   // macOS/iOS system font
          'BlinkMacSystemFont',
          'Segoe UI',        // Windows system font
          'Roboto',          // Android system font
          'Oxygen',
          'Ubuntu',
          'Cantarell',
          'Fira Sans',
          'Droid Sans',
          'Helvetica Neue',
          'sans-serif',
        ],
      },
      
      // ----------------------------------------------------------------------
      // CUSTOM ANIMATIONS
      // ----------------------------------------------------------------------
      // 
      // Named animations that can be applied with animate-{name} classes.
      // The actual keyframes are defined in globals.css.
      // ----------------------------------------------------------------------
      animation: {
        // Fade in with slight upward movement
        'fadeIn': 'fadeIn 0.4s ease-out',
        
        // Slide in from left side
        'slideIn': 'slideIn 0.3s ease-out',
        
        // Slide up from bottom (for mobile sheets)
        'slideUp': 'slideUp 0.3s ease-out',
        
        // Slow pulse effect for attention
        'pulse-slow': 'pulse 2s ease-in-out infinite',
      },
      
      // ----------------------------------------------------------------------
      // CUSTOM KEYFRAMES
      // ----------------------------------------------------------------------
      // 
      // Keyframe definitions for animations.
      // These match the animations defined above.
      // ----------------------------------------------------------------------
      keyframes: {
        fadeIn: {
          '0%': { 
            opacity: '0', 
            transform: 'translateY(10px)' 
          },
          '100%': { 
            opacity: '1', 
            transform: 'translateY(0)' 
          },
        },
        slideIn: {
          '0%': { 
            transform: 'translateX(-100%)', 
            opacity: '0' 
          },
          '100%': { 
            transform: 'translateX(0)', 
            opacity: '1' 
          },
        },
        slideUp: {
          '0%': { 
            transform: 'translateY(100%)', 
            opacity: '0' 
          },
          '100%': { 
            transform: 'translateY(0)', 
            opacity: '1' 
          },
        },
      },
      
      // ----------------------------------------------------------------------
      // CUSTOM BOX SHADOWS
      // ----------------------------------------------------------------------
      // 
      // Extended shadow options beyond Tailwind defaults.
      // Usage: shadow-soft, shadow-glow
      // ----------------------------------------------------------------------
      boxShadow: {
        // Soft, diffuse shadow for cards
        'soft': '0 4px 20px rgba(0, 0, 0, 0.1)',
        
        // Larger shadow for elevated elements
        'elevated': '0 10px 40px rgba(0, 0, 0, 0.15)',
        
        // Teal glow effect for primary elements
        'glow': '0 0 20px rgba(20, 184, 166, 0.3)',
        
        // Inner shadow for inputs
        'inner-sm': 'inset 0 1px 2px rgba(0, 0, 0, 0.1)',
      },
      
      // ----------------------------------------------------------------------
      // CUSTOM BORDER RADIUS
      // ----------------------------------------------------------------------
      // 
      // Additional border radius values.
      // Usage: rounded-xl2, rounded-xl3
      // ----------------------------------------------------------------------
      borderRadius: {
        'xl2': '1rem',    // 16px
        'xl3': '1.5rem',  // 24px
      },
      
      // ----------------------------------------------------------------------
      // CUSTOM SPACING
      // ----------------------------------------------------------------------
      // 
      // Additional spacing values for margin, padding, gap, etc.
      // Usage: p-18, m-22, gap-18
      // ----------------------------------------------------------------------
      spacing: {
        '18': '4.5rem',   // 72px
        '22': '5.5rem',   // 88px
      },
      
      // ----------------------------------------------------------------------
      // CUSTOM Z-INDEX
      // ----------------------------------------------------------------------
      // 
      // Z-index values for layering elements.
      // Usage: z-60, z-70
      // ----------------------------------------------------------------------
      zIndex: {
        '60': '60',
        '70': '70',
        '80': '80',
        '90': '90',
        '100': '100',
      },
    },
  },
  
  // --------------------------------------------------------------------------
  // PLUGINS
  // --------------------------------------------------------------------------
  // 
  // Tailwind plugins add additional utilities, components, or variants.
  // Common plugins include:
  // - @tailwindcss/forms: Better form styling
  // - @tailwindcss/typography: Prose styling
  // - @tailwindcss/aspect-ratio: Aspect ratio utilities
  //
  // Currently we don't use any plugins.
  // --------------------------------------------------------------------------
  plugins: [],
}