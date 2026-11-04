---
title: Molecular Dynamics and DFT
short: MD and DFT
order: 5
summary: >-
  Atom-by-atom simulation of materials and interfaces, from nanowire deformation to adsorption
  and transport across membranes.
scale: { from: -10, to: -7 }
topics:
  - title: Protein and cellulose modeling
    text: >-
      Atomic-level simulations of biological macromolecules reveal their conformations, folding
      and intermolecular interactions in solvated environments, predicting mechanical properties,
      thermal stability and binding affinity for bioengineering, drug delivery and sustainable
      biomaterials.
  - title: Solid-state materials
    text: >-
      Computational modeling of crystalline and amorphous solids explores structure,
      thermodynamic stability and mechanical behavior. Studying lattice dynamics, defects and
      phase transitions enables the design of nanomaterials, semiconductors and alloys for
      extreme operating conditions.
    caption: Solid-state bonding between surface-nanostructured Cu and Au.
    source: https://www.nature.com/articles/s41598-022-17119-w/figures/1
  - title: Monte Carlo methods
    text: >-
      Monte Carlo methods use stochastic sampling and statistical mechanics to explore the
      conformational space of complex systems. Rather than following deterministic time
      evolution, they predict phase equilibria, adsorption and thermodynamic properties where
      time-dependent simulation would be too costly.
    caption: Molecular simulation methods across length and time scales.
    source: https://www.mdpi.com/2077-0375/9/8/98
  - title: Non-equilibrium molecular dynamics
    text: >-
      NEMD drives a system out of equilibrium with controlled thermal, velocity or stress
      gradients to measure transport coefficients such as thermal conductivity, shear viscosity
      and mass diffusion, which are critical for thermal management and fluidic design.
    image: ./img/md-nemd-membrane.png
    caption: NEMD setup for pressure-driven flow through a membrane.
    source: https://www.sciencedirect.com/science/article/abs/pii/S0376738816300527
  - title: Density functional theory
    text: >-
      DFT is a quantum mechanical method that computes electron density from first principles to
      predict chemical bonding, reaction kinetics, band gaps and catalytic behavior without
      empirical parameters.
---

Where the continuum assumption breaks down, we follow atoms instead. Using LAMMPS for molecular
dynamics and OVITO for visualization, our members study how nanowires stretch and fail, how
pollutants adsorb onto carbon nanotubes, and how machine-learned potentials can make atomistic
simulation faster.
