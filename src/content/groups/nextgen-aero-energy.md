---
title: NextGen Aero-Energy Core
short: NextGen Aero-Energy
order: 2
areas: [computational-fluid-dynamics, thermofluid-systems, renewable-energy]
motif: mesh
cover: ./img/nextgen-cover.webp
coverCaption: "Pressure contours around a crew module in hypersonic flow, from the atmospheric re-entry vehicle project."
summary: >-
  Hypersonic aerothermodynamics and energy conversion: re-entry vehicles, scramjet inlets and
  fuel cells.
projects:
  - title: Atmospheric re-entry vehicle
    summary: >-
      Optimizing a hypersonic Crew Exploration Vehicle (CEV) by adding sinusoidal undulations to
      its after-body. CFD at Mach 3 and Mach 7 systematically varies the amplitude and wavelength
      of the undulations to evaluate their aerodynamic and aerothermodynamic effects.
    details: >-
      At the current stage, this project focuses on optimizing the design of a hypersonic Crew
      Exploration Vehicle (CEV) by manipulating sinusoidal undulations on the vehicle's after-body.
      Using Computational Fluid Dynamics (CFD) simulations at hypersonic velocities, the study
      systematically alters the amplitude and wavelength of these surface undulations to evaluate
      their aerodynamic and aerothermodynamic impacts.
    status: Accepted for oral presentation at BSME ICTE 2026
    statusDate: 2026-12-01
    team: [Prithul Das, Ananya Jahan Chowdhury, Abdur Rahman Alif, Mahir Labib Chowdhury, Nowroze Farhan Ifraj]
    tools: [ANSYS Fluent, OpenFOAM, "[HISA](https://hisa.gitlab.io/)"]
    figures:
      - image: ./img/reentry-mesh.webp
        caption: >-
          Computational mesh around the crew module: a tetrahedral core with prism (inflation)
          layers along the walls to resolve the boundary layer, shown in detail at the shoulder.
      - image: ./img/reentry-pressure.webp
        caption: Pressure contours around the crew module in hypersonic flow, highest behind the bow shock at the heat shield.
      - image: ./img/reentry-temperature.webp
        caption: Temperature contours around the crew module.
      - image: ./img/reentry-velocity.webp
        caption: Velocity contours around the crew module.
  - title: Scramjet
    summary: >-
      Steady and transient aerothermal behaviour of a three-ramp axisymmetric scramjet intake at
      Mach 7.7–10: shock-wave/boundary-layer interaction, surface heating and leading-edge
      geometry.
    details: |-
      A computational investigation of the steady and transient aerothermal behaviour of a three-ramp axisymmetric scramjet intake across Mach numbers 7.7–10. Using compressible RANS simulations with the SST k–ω turbulence model, the study examines shock-wave/boundary-layer interactions, surface heating, and leading-edge geometry. The computational model achieved below 4% validation error in inlet exit temperature.

      Parametric investigations of wall temperatures from 300 to 900 K and varying leading-edge radii revealed important trade-offs between stagnation heating, shock stand-off distance, and internal compression efficiency, providing insights into hypersonic intake performance.
    status: Accepted for oral presentation at BSME ICTE 2026
    statusDate: 2026-12-01
    team: [Arijit Sen Dipto, Khondokar Shahriar Shanto, Sajin Mahbuba]
    tools: [RANS, SST k–ω]
  - title: Wave energy converter reduced-order modeling
    summary: >-
      How wave energy converters can be modeled for specific sea-state conditions.
    details: How wave energy converters can be modeled based on specific sea-state conditions.
    status: Early-stage literature review
    team: [Misbah-Ul-Haque]
  - title: PEM fuel cell
    summary: >-
      Modeling of proton-exchange membrane fuel cells. Project details coming soon.
  - title: Solar adsorption system
    summary: >-
      Solar-driven adsorption cooling and storage. Project details coming soon.
---

The group works at the extremes of speed and temperature, where shock waves, heating and
compressibility dominate, and on the energy systems that power next-generation vehicles.
