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
    paper:
      title: >-
        Effects of a Parametric Sinusoidal Heat-Shield Profile on the Aerodynamic and
        Aerothermodynamic Characteristics of the Orion Reentry Vehicle
      authors: [Prithul Das, Ananya Jahan Chowdhury, Abdur Rahman Alif, Mahir Labib Chowdhury, Nowroze Farhan Ifraj]
      id: "281"
      abstract: >-
        The heat-shield geometry of a re-entry capsule sets both its heating and the drag that fixes
        the entry corridor. Forward-facing concavities push the bow shock upstream at the cost of lip
        heating, but a parametrically controlled sinusoidal waviness on the heat shield itself has not
        been examined. Eight sinusoidal profiles on the Orion crew module are compared with the smooth
        shield at Mach 6 and zero incidence with a density-based RANS solver and the SST k–ω model,
        validated to a mean error of 6.73% in baseline shock standoff. Amplitude is varied from 15 to
        60 mm at one and at three waves, and the wave count, which for a fixed shield extent is
        equivalent to the angular frequency, from one to four at 60 mm. With the wall held at 300 K as
        in the reference study, the shock standoff distance rises monotonically with amplitude at both
        wave counts, from 0.87 to 1.49 m at N = 1 and from 0.95 to 1.72 m at N = 3, and along both
        amplitude sweeps the peak shield heat flux falls as the standoff grows (r = −0.94 and −0.98).
        At N = 1 the area-averaged flux also falls, by up to 11.9%, whereas at N = 3 it is unchanged up
        to 30 mm and falls by 6.8% at 60 mm. At fixed amplitude, more waves raise the standoff by up to
        49.8% while the averaged flux varies non-monotonically (−6.8% to −20.9%) and the peak rises by
        up to 30.9%, so the standoff indicates the heating trend only when amplitude changes. Every
        profile raises the drag coefficient, by 3.9–16.5%. Because the waves add wetted area, the
        integrated shield heat-transfer rate changes by only −3.9% to +9.9%. The single-wave 60 mm
        profile is the most effective configuration for a peak-limited thermal protection system,
        lowering the peak flux by 12.5% and the averaged flux by 11.9% and raising the drag
        coefficient by 16.5%.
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
