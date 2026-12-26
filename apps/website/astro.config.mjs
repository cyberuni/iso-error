// @ts-check
import starlight from '@astrojs/starlight'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'

// The pull request preview builds under another base path.
const base = process.env.SITE_BASE ?? '/iso-error/'

export default defineConfig({
	site: 'https://cyberuni.github.io',
	base,
	server: { open: base },
	vite: { plugins: [tailwindcss()] },
	integrations: [
		starlight({
			title: 'iso-error',
			description: 'Errors that survive serialization between a server and a client.',
			favicon: '/img/logo.svg',
			logo: {
				light: './src/assets/logo-light.svg',
				dark: './src/assets/logo-dark.svg',
				alt: 'iso-error'
			},
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/cyberuni/iso-error' }],
			customCss: ['./src/styles/global.css'],
			sidebar: [
				{ label: 'Overview', link: '/' },
				{ label: 'API reference', slug: 'reference' },
				{ label: 'What crosses the wire', slug: 'serialization' },
				{
					label: 'Other packages',
					items: [
						{ label: 'iso-error-web', slug: 'iso-error-web' },
						{ label: 'google-cloud-api', slug: 'google-cloud-api' },
						{ label: 'iso-error-google-cloud-api', slug: 'iso-error-google-cloud-api' }
					]
				}
			]
		})
	]
})
