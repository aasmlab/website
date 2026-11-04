---
title: Computational Fluid Dynamics
short: CFD
order: 1
summary: >-
  Numerical solution of the conservation laws of mass, momentum and energy to predict how
  liquids and gases move, mix and transfer heat.
scale: { from: -5, to: 2 }
topics:
  - title: Turbulence modeling
    text: >-
      Turbulence modeling is a mathematical approach used in CFD to represent the complex,
      chaotic behavior of turbulent flows. Since directly resolving all turbulent scales (DNS)
      requires extremely high computational power, turbulence models provide simplified
      equations to approximate their effects. Most real-life engineering flows, such as airflow
      over wings or flow inside pipes, are turbulent, and turbulence models give accurate
      predictions at a practical computational cost.
    image: ./img/cfd-jupiter-turbulence.jpg
    caption: Turbulence in Jupiter's atmosphere, imaged by NASA's Juno spacecraft.
    source: https://www.forbes.com/sites/bridaineparnell/2018/06/25/nasas-juno-spacecraft-captures-extraordinary-views-of-jupiters-swirling-storms/
  - title: High-speed aerodynamics
    text: >-
      High-speed aerodynamics studies fluid behavior in the transonic, supersonic and hypersonic
      regimes, where compressibility, shock waves and strong temperature variations become
      significant. Flow physics becomes highly nonlinear and small design changes can drastically
      affect lift, drag, heating and stability. Because wind-tunnel and flight testing are
      expensive and limited, simulation is essential for predicting shock interactions,
      aerodynamic heating and performance in aerospace and high-speed vehicle design.
    caption: Supersonic flow over an airfoil.
    source: https://ckg.ethz.ch/research/high-speed-compressible-flows.html
  - title: Multiphase flows
    text: >-
      Multiphase flows involve the simultaneous flow of two or more distinct phases, such as
      liquid–gas, liquid–solid or gas–solid systems: droplet evaporation, bubbly flows, sprays
      and boiling. The interaction between phases, including interface dynamics, phase change and
      mass transfer, is difficult to capture experimentally, and modeling it lets engineers
      predict and optimize systems in energy, aerospace, chemical and environmental engineering.
    caption: Deformation of a falling water droplet.
  - title: Fluid–structure interaction
    text: >-
      Fluid–structure interaction (FSI) is the two-way coupling between a fluid flow and a solid
      structure: the fluid deforms the structure, and the structural response in turn changes
      the flow. It matters for aircraft wings, turbine blades, bridges and biomedical devices,
      where neglecting deformation leads to inaccurate predictions of stress, vibration or
      failure.
    caption: Flapping-wing simulation, a classic FSI case.
  - title: Biolocomotion
    text: >-
      Biolocomotion is the movement of living organisms through air or water: swimming, flying
      and microscopic propulsion. CFD resolves the complex flow around wings, fins and flexible
      bodies that is hard to measure experimentally, and informs bio-inspired designs such as
      drones, underwater vehicles and micro-robots.
    caption: Hummingbird flapping locomotion.
    source: https://youtu.be/PCj-82oYgUs
---

Computational Fluid Dynamics (CFD) is the branch of fluid mechanics that uses numerical methods
and computers to simulate and predict the behavior of liquids and gases. It is built on the
governing equations of conservation of mass, momentum and energy, and lets us analyze fluid flow,
heat transfer, mass transfer and chemical reactions without relying solely on physical experiments.

The most common commercial solvers are ANSYS Fluent, COMSOL Multiphysics and STAR-CCM+. Robust
open-source tools such as OpenFOAM and SU2 are widely used as well, and our members train on both.
