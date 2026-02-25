## Packages
react-markdown | Rendering lesson instructions with formatting
remark-gfm | GitHub flavored markdown support for tables and code blocks
@tailwindcss/typography | Styling markdown content beautifully

## Notes
- Tailwind Config: needs `theme.extend.fontFamily` configured with `display: ['Outfit', 'sans-serif']`, `body: ['Inter', 'sans-serif']`, and `mono: ['JetBrains Mono', 'monospace']`.
- The application forces a premium Dark Mode aesthetic by default to match the "university LMS dark mode" requirement.
- User identity is handled anonymously via a UUID generated and stored in localStorage on first visit.
