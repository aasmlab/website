---
title: Fluid–Structure Interaction Group
short: Fluid–Structure Interaction
order: 5
areas: [computational-fluid-dynamics, finite-element-analysis]
motif: mesh
summary: >-
  Where flow and structure move each other: soft robotic actuators and blood flow through
  diseased arteries.
projects:
  - title: Soft robotics actuator
    summary: >-
      Transient two-way fluid–structure interaction of soft pneumatic bending actuators: how
      silicone material and pressure waveform shape their bending, stress and tip displacement.
    details: |-
      The dynamic behaviour of soft pneumatic bending actuators, investigated with transient two-way fluid–structure interaction (FSI) in ANSYS. The study compares two hyperelastic silicone materials, Ecoflex 00-50 and Elastosil M4601, under four pressure waveforms: sinusoidal, trapezoidal, Gaussian pulse and stair-type. The computational model was validated against published results with a bending-angle error of only 2%.

      The findings show that material selection and pressure waveform significantly influence stress distribution, bending response and tip displacement, giving design insights for actuator durability, control precision and biomedical robotic applications.
    status: Accepted for oral presentation at BSME ICTE 2026
    statusDate: 2026-12-01
    team: [Khondokar Shahriar Shanto, Arijit Sen Dipto, Sajin Mahbuba, Mahathir Masood Bijoy]
    tools: [ANSYS]
  - title: Blood flow through stenosis and drafting
    summary: >-
      How bypass graft geometry affects coronary artery hemodynamics under 80% and 90% stenosis,
      with pulsatile non-Newtonian CFD.
    details: |-
      The influence of bypass graft geometry on coronary artery hemodynamics under 80% and 90% stenosis, investigated with computational fluid dynamics (CFD) in ANSYS Fluent. The study uses a non-Newtonian Carreau blood viscosity model under pulsatile flow, comparing two graft angles (30° and 60°) and two graft diameters (1.5 and 2.5 mm). Velocity, pressure and wall shear stress (WSS) are analysed throughout the cardiac cycle.

      Preliminary findings indicate that narrower graft angles and smaller diameters restore near-healthy hemodynamic conditions, while wider angles and larger diameters produce elevated peak velocities and wall shear stress at the anastomosis. The research provides insights into graft geometry optimization and patient-specific coronary revascularization planning.
    status: Ongoing (validation)
    team: [Khondokar Shahriar Shanto, Tanvir Ahasan]
    tools: [ANSYS Fluent]
---

The group couples fluid and structural solvers, for problems where a flow deforms a structure
and the deforming structure changes the flow in turn.
