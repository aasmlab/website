// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Old Google Sites addresses, so links shared before the move keep working.
const redirects = {
  '/home': '/',
  '/research/focus-area': '/research/areas',
  '/research/focus-area/computational-fluid-dynamics': '/research/computational-fluid-dynamics',
  '/research/focus-area/thermofluid-systems': '/research/thermofluid-systems',
  '/research/focus-area/finite-element-analysis-fea': '/research/finite-element-analysis',
  '/research/focus-area/renewable-energy': '/research/renewable-energy',
  '/research/focus-area/molecular-dynamics-md-and-dft-modeling': '/research/molecular-dynamics-dft',
  '/research/focus-area/additive-manufacturing-and-materials-modeling': '/research/additive-manufacturing-materials',
  '/research/focus-area/robotics-and-system-design': '/research/robotics-system-design',
  '/research/research-groups': '/research/groups',
  '/research/research-groups/flow-physics-and-thermofluids-modeling-group': '/research/groups/flow-physics-thermofluids',
  '/research/research-groups/nextgen-energy-systems-group': '/research/groups/nextgen-aero-energy',
  '/research/research-groups/molecular-dynamics-simulation-group': '/research/groups/molecular-dynamics',
  '/research/research-groups/multiscale-materials-modeling-group': '/research/groups/multiscale-materials',
  '/research/publications': '/publications',
  '/recent-events': '/events',
  '/recent-events/aasml-insight-manuscript-challenge': '/events/insight-manuscript-challenge',
  '/recent-events/beyond-the-continuum-season-2': '/events/beyond-the-continuum-season-2',
  '/recent-events/building-strong-profiles-for-higher-studies-with-full-funding': '/events/building-strong-profiles',
  '/recent-events/starccm-workshop-the-fundamentals-of-cfd-with-rafnan-rezwan': '/events/starccm-workshop',
  '/resources/openfoam': '/resources/guides',
  '/resources/lammps-and-ovito': '/resources/guides',
  '/resources/blog/the-story-of-turbulence-from-worms-to-exascale-simulations': '/blog/the-story-of-turbulence',
  '/resources/blog/from-atoms-to-continuum-why-molecular-dynamics-is-the-new-microscope-for-m': '/blog/from-atoms-to-continuum',
  '/resources/blog/understanding-yukawa-potential-with-lammps': '/blog/yukawa-potential-with-lammps',
  '/resources/blog/the-quantum-architect-how-we-build-the-future-in-a-virtual-universe': '/blog/the-quantum-architect',
  '/resources/blog/from-feynmans-vision-to-quantum-ai-bridging-qm-md-and-machine-learning': '/blog/from-feynmans-vision-to-quantum-ai',
  '/resources/blog/understanding-gimbal-lock-and-its-critical-role-in-spacecraft-navigation': '/blog/gimbal-lock-in-spacecraft-navigation',
  '/resources/blog/beyond-the-break-extending-component-life-via-self-healing-polymers': '/blog/self-healing-polymers',
  '/why-join-aasml': '/join',
};

export default defineConfig({
  site: 'https://www.aasmlab.org',
  trailingSlash: 'ignore',
  redirects,
  integrations: [sitemap({ filter: (page) => !Object.keys(redirects).some((r) => page.endsWith(r) || page.endsWith(r + '/')) })],
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  devToolbar: { enabled: false },
  image: { responsiveStyles: true },
});
