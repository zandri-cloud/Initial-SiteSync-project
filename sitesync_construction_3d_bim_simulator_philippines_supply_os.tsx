import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import * as THREE from 'three';

/* ============================================================================
   SITESYNC — PHILIPPINE CONSTRUCTION BIM, 3D WALKTHROUGH & SUPPLY OS
   Complete Single-File React Application (App.jsx)
   ============================================================================ */

const STORAGE_KEYS = {
  USERS: 'sitesync_users_v5',
  SESSION: 'sitesync_session_v5',
  THREADS: 'sitesync_threads_v5',
  TEMPLATE: 'sitesync_house_template_v5',
  LOT_PIN: 'sitesync_ph_lot_pin_v5',
  REQUISITIONS: 'sitesync_requisitions_v5',
  INVENTORY: 'sitesync_inventory_v5',
};

// ----------------------------------------------------------------------------
// 1. SEEDED FIRM ACCOUNTS & ROLE DEFINITIONS
// ----------------------------------------------------------------------------
const SEEDED_USERS = [
  {
    id: 'usr-client-01',
    name: 'Rafael Mendoza',
    email: 'client@sitesync.ph',
    password: 'password123',
    role: 'client',
    firmId: 'CLIENT-8821',
    license: 'Verified Lot Owner',
    specialty: 'Residential Lot Owner • Davao City & Metro Manila',
    experience: 'Active Client',
    rating: '5.0',
    activeProjects: 1,
    rateLabel: 'Homeowner Account',
  },
  {
    id: 'usr-eng-01',
    name: 'Engr. Mateo Reyes, CE',
    email: 'mateo@sitesync.ph',
    password: 'password123',
    role: 'engineer',
    firmId: 'SS-ENG-104',
    license: 'PRC Civil Eng. #0148920',
    specialty: 'Structural Concrete, Seismic Zone 4 Framing & BOQ Control',
    experience: '11 yrs',
    rating: '4.9',
    activeProjects: 4,
    rateLabel: '₱2,800 / consult',
  },
  {
    id: 'usr-arch-01',
    name: 'Ar. Sofia Alcantara, UAP',
    email: 'sofia@sitesync.ph',
    password: 'password123',
    role: 'architect',
    firmId: 'SS-ARC-209',
    license: 'PRC Architect #0039412',
    specialty: 'Tropical Modernism, Passive Cooling & 3D Residential BIM',
    experience: '9 yrs',
    rating: '5.0',
    activeProjects: 5,
    rateLabel: '₱3,200 / consult',
  },
  {
    id: 'usr-eng-02',
    name: 'Engr. Paolo Dizon, CE',
    email: 'paolo@sitesync.ph',
    password: 'password123',
    role: 'engineer',
    firmId: 'SS-ENG-118',
    license: 'PRC Civil Eng. #0156304',
    specialty: 'Coastal Foundations, Typhoon-Rated Trusses & MEP Systems',
    experience: '8 yrs',
    rating: '4.9',
    activeProjects: 3,
    rateLabel: '₱2,600 / consult',
  },
  {
    id: 'usr-arch-02',
    name: 'Ar. Camille Navarro, UAP',
    email: 'camille@sitesync.ph',
    password: 'password123',
    role: 'architect',
    firmId: 'SS-ARC-215',
    license: 'PRC Architect #0044188',
    specialty: 'Split-Massing Urban Homes, Interior Fit-Out & Lighting',
    experience: '7 yrs',
    rating: '4.8',
    activeProjects: 4,
    rateLabel: '₱2,900 / consult',
  },
  {
    id: 'usr-admin-01',
    name: 'Clara Santos, COO',
    email: 'admin@sitesync.ph',
    password: 'password123',
    role: 'admin',
    firmId: 'SS-ADM-001',
    license: 'Managing Director',
    specialty: 'Philippine Fleet Dispatch, Warehouse & Financials',
    experience: '14 yrs',
    rating: '5.0',
    activeProjects: 12,
    rateLabel: 'Firm HQ',
  },
];

const ROLE_META = {
  client: {
    label: 'Client / Homeowner',
    shortLabel: 'Client',
    badgeClass: 'bg-sky-50 text-[#0958A6] border-sky-200',
  },
  engineer: {
    label: 'Site Engineer',
    shortLabel: 'Engineer',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  architect: {
    label: 'Architect',
    shortLabel: 'Architect',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  admin: {
    label: 'Firm Admin',
    shortLabel: 'Admin',
    badgeClass: 'bg-lime-100 text-slate-900 border-lime-300',
  },
};

// ----------------------------------------------------------------------------
// 2. HOUSE TEMPLATES & REAL-TIME PHILIPPINE PESO (₱) BOQ COST ENGINE
// ----------------------------------------------------------------------------
const HOUSE_TEMPLATES = [
  {
    id: 'alabang',
    code: 'TPL-01',
    name: 'Modern Cantilevered Residence',
    tag: 'Alabang Flagship • Cantilever Concrete & Glass',
    baseSqm: 185,
    defaultStoreys: 2,
    defaultRoof: 'flat',
    defaultStructure: 'seismic',
    defaultCladding: 'stucco',
    defaultAddons: { solar: true, pool: false, smartMep: true },
  },
  {
    id: 'lanang',
    code: 'TPL-02',
    name: 'Tropical Coastal Pavilion Villa',
    tag: 'Lanang Resort • Wide Overhangs & Lap Pool',
    baseSqm: 220,
    defaultStoreys: 2,
    defaultRoof: 'hipped',
    defaultStructure: 'typhoon',
    defaultCladding: 'cedar',
    defaultAddons: { solar: true, pool: true, smartMep: true },
  },
  {
    id: 'banilad',
    code: 'TPL-03',
    name: 'Contemporary Split-Massing Duplex',
    tag: 'Banilad Urban • Clerestory & Dual Volume',
    baseSqm: 240,
    defaultStoreys: 2,
    defaultRoof: 'shed',
    defaultStructure: 'standard',
    defaultCladding: 'basalt',
    defaultAddons: { solar: false, pool: false, smartMep: true },
  },
  {
    id: 'tagaytay',
    code: 'TPL-04',
    name: 'Tagaytay Ridge A-Frame Cabin',
    tag: 'Highland Retreat • Steep Truss & Timber',
    baseSqm: 135,
    defaultStoreys: 2,
    defaultRoof: 'aframe',
    defaultStructure: 'typhoon',
    defaultCladding: 'cedar',
    defaultAddons: { solar: true, pool: false, smartMep: false },
  },
];

const STRUCTURAL_GRADES = [
  { id: 'standard', name: 'Standard (NSCP Baseline)', cementFactor: 2.15, rebarFactor: 1.55, mult: 1.0 },
  { id: 'seismic', name: 'Seismic Enhanced (Zone 4)', cementFactor: 2.6, rebarFactor: 2.05, mult: 1.12 },
  { id: 'typhoon', name: 'Typhoon+ (280 kph Rated)', cementFactor: 2.85, rebarFactor: 2.35, mult: 1.2 },
];

const CLADDING_GRADES = [
  { id: 'stucco', name: 'Smooth Stucco', ratePerSqm: 4400 },
  { id: 'cedar', name: 'Warm Cedar Timber', ratePerSqm: 6850 },
  { id: 'basalt', name: 'Basalt Stone', ratePerSqm: 7600 },
];

const ROOF_PROFILES = [
  { id: 'flat', label: 'Flat Concrete Deck', multiplier: 1.08 },
  { id: 'hipped', label: 'Tropical Hipped', multiplier: 1.0 },
  { id: 'aframe', label: 'Steep A-Frame', multiplier: 1.14 },
  { id: 'shed', label: 'Clerestory Shed', multiplier: 1.04 },
];

const ADDONS_LIST = [
  { id: 'solar', label: 'Solar Roof Array (5kW Hybrid)', cost: 245000 },
  { id: 'pool', label: 'Lap Pool & Timber Sun Deck', cost: 480000 },
  { id: 'smartMep', label: 'Smart Home MEP & LiFePO4 Backup', cost: 175000 },
];

function formatPeso(amount) {
  return '₱' + Math.round(Number(amount) || 0).toLocaleString('en-PH');
}

function calculateBoqEstimate(config) {
  const sqm = Math.max(60, Math.min(320, Number(config.sqm) || 185));
  const storeys = Math.max(1, Math.min(3, Number(config.storeys) || 2));
  const struct = STRUCTURAL_GRADES.find((s) => s.id === config.structure) || STRUCTURAL_GRADES[1];
  const clad = CLADDING_GRADES.find((c) => c.id === config.cladding) || CLADDING_GRADES[0];
  const roof = ROOF_PROFILES.find((r) => r.id === config.roof) || ROOF_PROFILES[0];

  const storeyFactor = storeys === 1 ? 0.94 : storeys === 2 ? 1.0 : 1.09;

  const cementBags = Math.round(sqm * struct.cementFactor * storeyFactor);
  const cementCost = cementBags * 265;

  const rebarBars = Math.round(sqm * struct.rebarFactor * storeyFactor);
  const rebarCost = rebarBars * 345;

  const aggregatesCuM = Math.round(sqm * 0.48 * storeyFactor);
  const concreteCost = aggregatesCuM * 3950;

  const roofArea = Math.round((sqm / storeys) * 1.25);
  const roofFramingCost = Math.round(roofArea * 4150 * roof.multiplier * struct.mult);

  const glazingDoorsCost = Math.round(sqm * clad.ratePerSqm);

  const mepCost = Math.round(sqm * 3150) + (config.addons?.smartMep ? 175000 : 0);
  const addonsExtra =
    (config.addons?.solar ? 245000 : 0) + (config.addons?.pool ? 480000 : 0);

  const materialsSubtotal =
    cementCost + rebarCost + concreteCost + roofFramingCost + glazingDoorsCost + mepCost + addonsExtra;

  const laborCost = Math.round(materialsSubtotal * 0.25);
  const contingencyCost = Math.round((materialsSubtotal + laborCost) * 0.06);
  const grandTotal = materialsSubtotal + laborCost + contingencyCost;

  return {
    grandTotal,
    materialsSubtotal,
    laborCost,
    contingencyCost,
    costPerSqm: Math.round(grandTotal / sqm),
    items: [
      {
        code: 'BOQ-01',
        name: 'Portland Cement (Holcim 40kg)',
        detail: `${cementBags.toLocaleString()} bags @ ₱265`,
        cost: cementCost,
      },
      {
        code: 'BOQ-02',
        name: 'Deformed Rebar (SteelAsia G60)',
        detail: `${rebarBars.toLocaleString()} bars @ ₱345`,
        cost: rebarCost,
      },
      {
        code: 'BOQ-03',
        name: 'Ready-Mix Concrete & Aggregates',
        detail: `${aggregatesCuM.toLocaleString()} cu.m vibro sand & gravel`,
        cost: concreteCost,
      },
      {
        code: 'BOQ-04',
        name: `Roofing & Framing (${roof.label})`,
        detail: `${roofArea} sqm roof • ${struct.name}`,
        cost: roofFramingCost,
      },
      {
        code: 'BOQ-05',
        name: `Glazing, Doors & ${clad.name}`,
        detail: `${sqm} sqm GFA envelope`,
        cost: glazingDoorsCost,
      },
      {
        code: 'BOQ-06',
        name: 'Water & Electric MEP Rough-In',
        detail: config.addons?.smartMep ? 'PPR, THHN + Smart Home Backup' : 'PPR Water & 230V Panel',
        cost: mepCost,
      },
      ...(addonsExtra > 0
        ? [
            {
              code: 'BOQ-07',
              name: 'Solar Array & Lap Pool Add-Ons',
              detail: [
                config.addons?.solar ? '5kW Solar' : '',
                config.addons?.pool ? 'Lap Pool' : '',
              ]
                .filter(Boolean)
                .join(' + '),
              cost: addonsExtra,
            },
          ]
        : []),
      {
        code: 'BOQ-08',
        name: 'Skilled Labor & Engineering Supervision',
        detail: '25% licensed site crew allocation',
        cost: laborCost,
      },
      {
        code: 'BOQ-09',
        name: 'Contingency & Site Mobilization',
        detail: '6% Philippine build buffer',
        cost: contingencyCost,
      },
    ],
  };
}

// ----------------------------------------------------------------------------
// 3. PHILIPPINES ARCHIPELAGO MAP DATA & GEOGRAPHIC HELPERS
// ----------------------------------------------------------------------------
const PH_CITY_PRESETS = [
  {
    id: 'davao',
    city: 'Davao City',
    province: 'Davao del Sur • Region XI',
    lotDefault: 'Lanang Coastal Ridge Lot 14-B, Davao City',
    lat: 7.1907,
    lng: 125.4553,
    zoom: 2.7,
    soilAdvisory: 'Coral Limestone & Alluvial Clay (220 kPa) • Seismic Zone 4',
    seismicZone: 'Zone 4 (0.4g)',
  },
  {
    id: 'manila',
    city: 'Metro Manila',
    province: 'National Capital Region (NCR)',
    lotDefault: 'Alabang Hills Village Blk 8 Lot 12, Muntinlupa',
    lat: 14.5995,
    lng: 120.9842,
    zoom: 2.7,
    soilAdvisory: 'Guadalupe Tuff Bedrock (310 kPa) • Seismic Zone 4',
    seismicZone: 'Zone 4 (0.4g)',
  },
  {
    id: 'cebu',
    city: 'Cebu City',
    province: 'Cebu Province • Region VII',
    lotDefault: 'Maria Luisa Highland Terrace Lot 7, Banilad Cebu',
    lat: 10.3157,
    lng: 123.8854,
    zoom: 2.7,
    soilAdvisory: 'Carcar Limestone & Marl (265 kPa) • Seismic Zone 4',
    seismicZone: 'Zone 4 (0.4g)',
  },
  {
    id: 'tagaytay',
    city: 'Tagaytay',
    province: 'Cavite • CALABARZON (Region IV-A)',
    lotDefault: 'Tagaytay Ridge Panorama Lot 3-A, Cavite',
    lat: 14.1153,
    lng: 120.9621,
    zoom: 3.0,
    soilAdvisory: 'Volcanic Tephra & Basalt Tuff (245 kPa) • High Wind Zone',
    seismicZone: 'Zone 4 (0.4g)',
  },
  {
    id: 'baguio',
    city: 'Baguio',
    province: 'Benguet • Cordillera (CAR)',
    lotDefault: 'Outlook Drive Pine Ridge Lot 19, Baguio City',
    lat: 16.4023,
    lng: 120.596,
    zoom: 3.0,
    soilAdvisory: 'Klondyke Conglomerate & Slope Loam (255 kPa) • Pier Spec',
    seismicZone: 'Zone 4 (0.4g)',
  },
];

const PH_REFERENCE_CITIES = [
  ...PH_CITY_PRESETS,
  {
    id: 'cdo',
    city: 'Cagayan de Oro',
    province: 'Misamis Oriental • Region X',
    lotDefault: 'Uptown Xavier Estates Lot 9, Cagayan de Oro',
    lat: 8.4542,
    lng: 124.6319,
    zoom: 2.5,
    soilAdvisory: 'Alluvial Terrace & Basalt Gravel (235 kPa) • Seismic Zone 4',
    seismicZone: 'Zone 4 (0.4g)',
  },
  {
    id: 'iloilo',
    city: 'Iloilo City',
    province: 'Iloilo • Western Visayas (Region VI)',
    lotDefault: 'Mandurriao Garden Lots Blk 4, Iloilo City',
    lat: 10.7202,
    lng: 122.5621,
    zoom: 2.5,
    soilAdvisory: 'Panay Silty Sand & Clay (215 kPa) • Seismic Zone 4',
    seismicZone: 'Zone 4 (0.4g)',
  },
  {
    id: 'palawan',
    city: 'Puerto Princesa',
    province: 'Palawan • MIMAROPA (Region IV-B)',
    lotDefault: 'Bancao-Bancao Coastal Lot 5, Palawan',
    lat: 9.7392,
    lng: 118.7353,
    zoom: 2.5,
    soilAdvisory: 'Palawan Ophiolite & Coral Sand (230 kPa) • Seismic Zone 2',
    seismicZone: 'Zone 2 (0.2g)',
  },
];

const SITESYNC_PH_DEPOTS = [
  { id: 'depot-manila', name: 'Manila Central Hub (SLEX Paranaque)', lat: 14.482, lng: 121.031 },
  { id: 'depot-cebu', name: 'Cebu Mandaue Hub (North Reclamation)', lat: 10.331, lng: 123.941 },
  { id: 'depot-davao', name: 'Davao Lanang Depot (JP Laurel Logistics)', lat: 7.114, lng: 125.635 },
];

const PH_ISLAND_SHAPES = [
  {
    id: 'luzon',
    points: [
      [18.55, 121.35], [18.45, 122.25], [17.45, 122.22], [16.3, 122.18], [15.65, 121.62],
      [14.8, 121.65], [14.15, 122.35], [14.08, 123.02], [13.78, 123.82], [13.22, 124.18],
      [12.62, 124.12], [12.56, 123.88], [13.05, 123.35], [13.52, 122.95], [13.38, 122.52],
      [13.92, 121.82], [13.72, 121.05], [14.08, 120.62], [14.48, 120.96], [14.78, 120.92],
      [14.45, 120.48], [14.85, 120.08], [16.05, 119.78], [16.22, 120.32], [17.55, 120.38],
      [18.22, 120.56],
    ],
  },
  {
    id: 'mindoro',
    points: [[13.52, 120.95], [13.15, 121.48], [12.35, 121.42], [12.22, 121.02], [12.88, 120.72], [13.42, 120.48]],
  },
  {
    id: 'palawan',
    points: [[11.42, 119.52], [11.05, 119.62], [10.22, 119.25], [9.55, 118.72], [8.75, 117.85], [8.35, 117.22], [8.62, 117.08], [9.35, 118.02], [10.15, 118.82], [11.12, 119.28]],
  },
  {
    id: 'panay',
    points: [[11.92, 121.95], [11.62, 122.72], [11.35, 123.15], [10.72, 122.65], [10.42, 122.02], [11.15, 122.02]],
  },
  {
    id: 'negros',
    points: [[10.98, 123.22], [10.78, 123.58], [9.85, 123.18], [9.08, 123.12], [9.18, 122.62], [10.12, 122.85], [10.72, 122.95]],
  },
  {
    id: 'cebu',
    points: [[11.28, 124.04], [10.85, 124.06], [10.32, 123.95], [9.45, 123.38], [9.48, 123.28], [10.28, 123.68], [11.15, 123.92]],
  },
  {
    id: 'bohol',
    points: [[10.15, 124.15], [10.02, 124.58], [9.62, 124.42], [9.65, 123.85], [9.98, 123.88]],
  },
  {
    id: 'samar',
    points: [[12.58, 124.42], [12.42, 125.32], [11.45, 125.68], [11.05, 125.65], [11.28, 124.92], [11.82, 124.75], [12.18, 124.38]],
  },
  {
    id: 'leyte',
    points: [[11.55, 124.38], [11.35, 124.98], [10.55, 125.18], [10.02, 125.15], [10.15, 124.78], [10.85, 124.68], [11.25, 124.32]],
  },
  {
    id: 'mindanao',
    points: [
      [9.82, 125.48], [9.35, 126.22], [8.35, 126.38], [7.35, 126.58], [6.32, 126.22],
      [6.68, 125.88], [7.28, 125.68], [7.05, 125.48], [6.12, 125.68], [5.58, 125.32],
      [6.02, 124.65], [6.65, 124.02], [7.35, 124.18], [7.85, 123.62], [7.35, 122.85],
      [6.92, 122.02], [7.38, 121.95], [8.18, 122.85], [8.65, 123.58], [8.22, 124.12],
      [8.52, 124.68], [9.02, 124.85], [8.98, 125.45],
    ],
  },
];

function haversineKm(lat1, lon1, lat2, lon2) {
  const rad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function analyzePhilippinePin(lat, lng, sqm = 185) {
  let nearestCity = PH_REFERENCE_CITIES[0];
  let bestCityDist = Infinity;
  for (const c of PH_REFERENCE_CITIES) {
    const d = haversineKm(lat, lng, c.lat, c.lng);
    if (d < bestCityDist) {
      bestCityDist = d;
      nearestCity = c;
    }
  }

  let nearestDepot = SITESYNC_PH_DEPOTS[0];
  let bestDepotDist = Infinity;
  for (const dep of SITESYNC_PH_DEPOTS) {
    const d = haversineKm(lat, lng, dep.lat, dep.lng);
    if (d < bestDepotDist) {
      bestDepotDist = d;
      nearestDepot = dep;
    }
  }

  const routeKm = Math.max(4.5, Number((bestDepotDist * 1.28).toFixed(1)));
  const leadTime =
    routeKm < 35
      ? 'Same-Day Flatbed (4–6 hrs)'
      : routeKm < 140
        ? 'Next-Day Regional Dispatch (24 hrs)'
        : 'Inter-Island RORO Convoy (48–72 hrs)';

  const truckloads = Math.max(2, Math.ceil((Number(sqm) || 185) / 65));
  const freightCost = Math.round((4800 + routeKm * 135) * truckloads);

  const locationLabel =
    bestCityDist < 22
      ? `${nearestCity.city} (${nearestCity.province})`
      : `Near ${nearestCity.city} (${Math.round(bestCityDist)} km) • ${nearestCity.province}`;

  return {
    nearestCity: nearestCity.city,
    province: nearestCity.province,
    locationLabel,
    nearestDepot: nearestDepot.name,
    routeKm,
    leadTime,
    freightCost,
    soilAdvisory: nearestCity.soilAdvisory,
    seismicZone: nearestCity.seismicZone,
  };
}

function formatLatLng(lat, lng) {
  return `${Number(lat).toFixed(4)}°N, ${Number(lng).toFixed(4)}°E`;
}

function latLngToSvg(lat, lng) {
  const x = 40 + ((lng - 116.5) / 10.5) * 720;
  const y = 40 + ((21.5 - lat) / 17.0) * 920;
  return { x, y };
}

function svgToLatLng(x, y) {
  const lng = 116.5 + ((x - 40) / 720) * 10.5;
  const lat = 21.5 - ((y - 40) / 920) * 17.0;
  return {
    lat: Number(Math.max(4.6, Math.min(21.2, lat)).toFixed(4)),
    lng: Number(Math.max(116.8, Math.min(126.8, lng)).toFixed(4)),
  };
}

// ----------------------------------------------------------------------------
// 4. WAREHOUSE INVENTORY & REQUISITION SEED DATA
// ----------------------------------------------------------------------------
const INITIAL_INVENTORY = [
  { id: 'INV-01', sku: 'CEM-40KG', name: 'Holcim Portland Cement (40kg)', depot: 'Davao Lanang Depot', stock: 420, minThreshold: 500, unit: 'bags', unitCost: 265 },
  { id: 'INV-02', sku: 'REB-G60-16', name: 'SteelAsia Deformed Rebar 16mm G60', depot: 'Manila Central Hub', stock: 1480, minThreshold: 800, unit: 'bars', unitCost: 345 },
  { id: 'INV-03', sku: 'CHB-4IN', name: 'Load-Bearing CHB 4" Masonry', depot: 'Cebu Mandaue Hub', stock: 2100, minThreshold: 3000, unit: 'pcs', unitCost: 18 },
  { id: 'INV-04', sku: 'PLY-MAR12', name: 'Phenolic Marine Plywood 1/2"', depot: 'Davao Lanang Depot', stock: 310, minThreshold: 200, unit: 'sheets', unitCost: 980 },
];

const INITIAL_REQUISITIONS = [
  {
    id: 'REQ-2026-01',
    engineerName: 'Engr. Mateo Reyes, CE',
    firmId: 'SS-ENG-104',
    materialName: 'Holcim Portland Cement (40kg)',
    qty: 350,
    unit: 'bags',
    destination: 'Lanang Coastal Ridge Lot 14-B, Davao City',
    estimatedCost: 92750,
    status: 'Pending',
    createdAt: 'Today, 09:42 AM',
  },
];

// ----------------------------------------------------------------------------
// 5. INLINE SVG ICONS (ZERO EMOJIS, ZERO EXTERNAL ICON LIBRARIES)
// ----------------------------------------------------------------------------
function RoleSvgIcon({ role, className = 'w-4 h-4' }) {
  if (role === 'client') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V9.5z" />
      </svg>
    );
  }
  if (role === 'engineer') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M2 15h20" />
        <path d="M5 15a7 7 0 0 1 14 0" />
        <path d="M12 4v4" />
        <path d="M6 19h12" />
      </svg>
    );
  }
  if (role === 'architect') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 3L4 21" />
        <path d="M12 3l8 18" />
        <path d="M6.5 15h11" />
        <circle cx="12" cy="7" r="1.5" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 2l7 4v6c0 5-3.5 9-7 10-3.5-1-7-5-7-10V6l7-4z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

function PinIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function CubeIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
      <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" />
      <path d="M12 22V12" />
      <path d="M12 12L3 7" />
      <path d="M12 12l9-5" />
    </svg>
  );
}

function ChatBubbleIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

function LockIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

// ----------------------------------------------------------------------------
// 6. REACT ERROR BOUNDARY FOR THREE.JS 3D SIMULATOR
// ----------------------------------------------------------------------------
class ThreeErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'WebGL rendering interrupted.' };
  }

  componentDidCatch() {
    // Error captured cleanly in state for fallback UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-[24px] bg-[#0B192C] border border-slate-700 p-8 text-center text-white space-y-3">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#D9F95F] text-[#0F172A] mx-auto">
            <CubeIcon className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-extrabold">3D WebGL Viewport Fallback</h3>
          <p className="text-xs text-slate-300 max-w-md mx-auto">
            {this.state.message} You can reload the 3D simulator or continue editing your house specs in Build Studio.
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="px-5 py-2.5 rounded-full bg-[#D9F95F] text-[#0F172A] text-xs font-extrabold"
          >
            Reload 3D Simulator
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ----------------------------------------------------------------------------
// 7. SKETCHUP ISOMETRIC HOUSE BLUEPRINT SVG PREVIEW (BUILD STUDIO)
// ----------------------------------------------------------------------------
function SketchUpHouseViewport({ config }) {
  const storeys = Math.max(1, Math.min(3, Number(config.storeys) || 2));
  const roof = config.roof || 'flat';
  const cladding = config.cladding || 'stucco';
  const hasSolar = Boolean(config.addons?.solar);
  const hasPool = Boolean(config.addons?.pool);
  const hasSmartMep = Boolean(config.addons?.smartMep);

  const wallLeft =
    cladding === 'cedar' ? '#D97706' : cladding === 'basalt' ? '#94A3B8' : '#FFFFFF';
  const wallRight =
    cladding === 'cedar' ? '#B45309' : cladding === 'basalt' ? '#64748B' : '#E2E8F0';
  const accentBand = cladding === 'cedar' ? '#1E293B' : '#0958A6';

  const baseY = 215;
  const floorH = 34;

  return (
    <div className="rounded-2xl bg-[#0B192C] border border-slate-800 p-4 overflow-hidden select-none">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-code text-sky-300 mb-2">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#D9F95F]" />
          ISOMETRIC CAD BLUEPRINT: {config.sqm} SQM • {storeys} STOREYS
        </span>
        <span className="text-slate-400">LIVE SYNCED TO 3D</span>
      </div>

      <svg viewBox="0 0 460 265" className="w-full h-56 sm:h-64">
        <defs>
          <pattern id="cadGridV5" width="22" height="22" patternUnits="userSpaceOnUse">
            <path d="M 22 0 L 0 0 0 22" fill="none" stroke="#38BDF8" strokeOpacity="0.14" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="460" height="265" fill="url(#cadGridV5)" rx="12" />

        <polygon
          points="230,248 424,174 230,104 36,174"
          fill="#0F294A"
          stroke="#38BDF8"
          strokeOpacity="0.42"
          strokeWidth="1.2"
        />

        {hasPool && (
          <g>
            <polygon points="286,216 378,181 344,167 252,202" fill="#B45309" stroke="#111318" strokeWidth="1" />
            <polygon points="296,210 368,182 344,172 272,200" fill="#06B6D4" stroke="#E0F2FE" strokeWidth="1.2" />
          </g>
        )}

        {hasSmartMep && (
          <g>
            <polygon points="82,175 106,184 106,168 82,159" fill="#334155" stroke="#0F172A" strokeWidth="1" />
            <polygon points="124,175 106,184 106,168 124,159" fill="#1E293B" stroke="#0F172A" strokeWidth="1" />
            <polygon points="103,151 124,159 106,168 82,159" fill="#D9F95F" stroke="#0F172A" strokeWidth="1" />
          </g>
        )}

        {Array.from({ length: storeys }).map((_, idx) => {
          const yBottom = baseY - idx * floorH;
          const yTop = yBottom - floorH;
          const cantilever = idx > 0 ? 10 : 0;
          const leftX = 122 - cantilever;
          const midX = 225;
          const rightX = 328 + cantilever;

          return (
            <g key={idx}>
              <polygon
                points={`${leftX},${yBottom - 36} ${midX},${yBottom} ${midX},${yTop} ${leftX},${yTop - 36}`}
                fill={wallLeft}
                stroke="#0F172A"
                strokeWidth="1.3"
              />
              <polygon
                points={`${rightX},${yBottom - 36} ${midX},${yBottom} ${midX},${yTop} ${rightX},${yTop - 36}`}
                fill={wallRight}
                stroke="#0F172A"
                strokeWidth="1.3"
              />
              <polygon
                points={`${leftX + 14},${yBottom - 31} ${leftX + 44},${yBottom - 20} ${leftX + 44},${yTop - 20} ${leftX + 14},${yTop - 31}`}
                fill={accentBand}
                fillOpacity="0.88"
              />
              <polygon
                points={`${leftX + 52},${yBottom - 19} ${midX - 10},${yBottom - 5} ${midX - 10},${yTop - 5} ${leftX + 52},${yTop - 19}`}
                fill="#38BDF8"
                fillOpacity="0.72"
                stroke="#0958A6"
                strokeWidth="0.9"
              />
              <polygon
                points={`${midX + 12},${yBottom - 6} ${rightX - 16},${yBottom - 26} ${rightX - 16},${yTop - 26} ${midX + 12},${yTop - 6}`}
                fill="#0EA5E9"
                fillOpacity="0.65"
                stroke="#0958A6"
                strokeWidth="0.9"
              />
            </g>
          );
        })}

        {(() => {
          const roofBaseY = baseY - storeys * floorH;
          const lx = 108;
          const mx = 225;
          const rx = 342;

          if (roof === 'aframe') {
            return (
              <g>
                <polygon points={`${lx},${roofBaseY - 36} ${mx},${roofBaseY + 2} ${mx},${roofBaseY - 68}`} fill="#1E293B" stroke="#D9F95F" strokeWidth="1.4" />
                <polygon points={`${rx},${roofBaseY - 36} ${mx},${roofBaseY + 2} ${mx},${roofBaseY - 68}`} fill="#334155" stroke="#D9F95F" strokeWidth="1.4" />
              </g>
            );
          }

          if (roof === 'hipped') {
            return (
              <g>
                <polygon points={`${lx},${roofBaseY - 36} ${mx},${roofBaseY + 4} ${mx},${roofBaseY - 36}`} fill="#1E293B" stroke="#38BDF8" strokeWidth="1.2" />
                <polygon points={`${rx},${roofBaseY - 36} ${mx},${roofBaseY + 4} ${mx},${roofBaseY - 36}`} fill="#334155" stroke="#38BDF8" strokeWidth="1.2" />
                <polygon points={`${lx},${roofBaseY - 36} ${mx},${roofBaseY - 72} ${rx},${roofBaseY - 36} ${mx},${roofBaseY - 36}`} fill="#0F172A" stroke="#38BDF8" strokeWidth="1.2" />
              </g>
            );
          }

          if (roof === 'shed') {
            return (
              <g>
                <polygon points={`${mx},${roofBaseY - 82} ${rx},${roofBaseY - 32} ${mx},${roofBaseY + 4} ${lx},${roofBaseY - 46}`} fill="#111318" stroke="#D9F95F" strokeWidth="1.4" />
                {hasSolar && (
                  <polygon points={`${mx - 6},${roofBaseY - 64} ${mx + 56},${roofBaseY - 33} ${mx + 22},${roofBaseY - 19} ${mx - 40},${roofBaseY - 50}`} fill="#1D8FE1" stroke="#D9F95F" strokeWidth="1.2" />
                )}
              </g>
            );
          }

          return (
            <g>
              <polygon points={`${mx},${roofBaseY - 72} ${rx},${roofBaseY - 36} ${mx},${roofBaseY + 2} ${lx},${roofBaseY - 36}`} fill="#111318" stroke="#38BDF8" strokeWidth="1.4" />
              {hasSolar && (
                <polygon points={`${mx - 6},${roofBaseY - 56} ${mx + 56},${roofBaseY - 33} ${mx + 22},${roofBaseY - 20} ${mx - 40},${roofBaseY - 43}`} fill="#1D8FE1" stroke="#D9F95F" strokeWidth="1.2" />
              )}
            </g>
          );
        })()}

        <line x1="112" y1="224" x2="225" y2="260" stroke="#D9F95F" strokeWidth="1.2" strokeDasharray="4 3" />
        <text x="148" y="253" fill="#D9F95F" fontFamily="JetBrains Mono" fontSize="10" fontWeight="600">
          {config.sqm} SQM GFA
        </text>
      </svg>
    </div>
  );
}

// ----------------------------------------------------------------------------
// 8. FEATURE 4: INTERACTIVE THREE.JS 3D HOUSE SIMULATOR
//    (PURE THREE.JS MATH • ORBIT + 1ST-PERSON WALK • 0-100% BUILD • FULL MEP)
// ----------------------------------------------------------------------------
const BUILD_MILESTONES = [
  { pct: 20, label: '20% Foundation & Slab', stage: 'Excavation, Footings & Ground Slab' },
  { pct: 40, label: '40% Columns & Frame', stage: 'RC Columns, Tie Beams & Stairs' },
  { pct: 65, label: '65% Walls & Roof', stage: 'Cladding Walls & Roof System' },
  { pct: 85, label: '85% MEP & Glazing', stage: 'Water/Electric Lines, Glass & Solar' },
  { pct: 100, label: '100% Finished & Furnished', stage: 'Interior Fit-Out, Pool & Yard' },
];

const INSPECTION_MODES = [
  { id: 'complete', label: 'Complete Model', activeCls: 'bg-[#D9F95F] text-[#0F172A]' },
  { id: 'xray', label: 'X-Ray Structural', activeCls: 'bg-[#F97316] text-white' },
  { id: 'water', label: 'Water Lines', activeCls: 'bg-[#0EA5E9] text-white' },
  { id: 'electric', label: 'Electric Lines', activeCls: 'bg-[#F59E0B] text-slate-950' },
  { id: 'mep', label: 'Water + Electric (Full MEP)', activeCls: 'bg-[#10B981] text-slate-950' },
];

function ThreeHouseSimulatorInner({
  config,
  boqEstimate,
  proposedOffer,
  pinnedLot,
  recipientName,
  onSend3dToChat,
  onOpenTemplateEditor,
}) {
  const mountRef = useRef(null);
  const [webglError, setWebglError] = useState('');

  // Simulator Controls State
  const [cameraMode, setCameraMode] = useState('orbit'); // 'orbit' | 'walk'
  const [autoRotate, setAutoRotate] = useState(false);
  const [inspectionMode, setInspectionMode] = useState('complete');
  const [buildProgress, setBuildProgress] = useState(100);
  const [isPlaying, setIsPlaying] = useState(false);
  const [simSpeed, setSimSpeed] = useState(1);
  const [activeViewLabel, setActiveViewLabel] = useState('Isometric Overview');

  // Mutable Simulation Refs for 60fps Three.js loop without re-creating WebGL context
  const simRef = useRef({
    cameraMode: 'orbit',
    autoRotate: false,
    inspectionMode: 'complete',
    buildProgress: 100,
    orbit: { theta: 0.72, phi: 0.96, radius: 19.5, targetX: 0, targetY: 2.3, targetZ: 0 },
    walk: { x: 0, y: 1.65, z: 7.4, yaw: 0, pitch: -0.02, bobPhase: 0 },
    keys: {},
    pad: { forward: 0, strafe: 0, turn: 0 },
    pointer: { active: false, button: 0, shift: false, lastX: 0, lastY: 0 },
  });

  const groupsRef = useRef({
    foundation: null,
    frame: null,
    wallsRoof: null,
    glazingSolar: null,
    water: null,
    electric: null,
    furnitureLand: null,
    ghostableMaterials: [],
    structuralMaterials: [],
    waterPulses: [],
    electricPulses: [],
  });

  useEffect(() => {
    simRef.current.cameraMode = cameraMode;
  }, [cameraMode]);

  useEffect(() => {
    simRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    simRef.current.inspectionMode = inspectionMode;
  }, [inspectionMode]);

  useEffect(() => {
    simRef.current.buildProgress = buildProgress;
  }, [buildProgress]);

  // Build Progress Auto-Play Timer
  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(() => {
      setBuildProgress((prev) => {
        if (prev >= 100) {
          setIsPlaying(false);
          return 100;
        }
        return Math.min(100, Number((prev + 0.65 * simSpeed).toFixed(1)));
      });
    }, 50);
    return () => clearInterval(timer);
  }, [isPlaying, simSpeed]);

  // Physical House Dimensions from Active Template Config
  const dims = useMemo(() => {
    const sqm = Math.max(60, Math.min(320, Number(config.sqm) || 185));
    const storeys = Math.max(1, Math.min(3, Number(config.storeys) || 2));
    const footprint = sqm / storeys;
    const w = Math.max(7.4, Math.min(14.2, Math.sqrt(footprint * 1.24)));
    const d = Math.max(6.4, Math.min(11.8, footprint / w));
    return { w, d, storeys, storeyH: 3.1 };
  }, [config.sqm, config.storeys]);

  // WASD / Arrow Keyboard Controls for 1st-Person Walk
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (simRef.current.cameraMode === 'walk' && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      simRef.current.keys[e.code] = true;
    };
    const onKeyUp = (e) => {
      simRef.current.keys[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Orbit Camera Presets
  const applyOrbitPreset = (preset) => {
    setCameraMode('orbit');
    setAutoRotate(false);
    const { w, d, storeys } = dims;
    const midY = storeys * 3.1 * 0.45;
    if (preset === 'iso') {
      simRef.current.orbit = { theta: 0.72, phi: 0.96, radius: 19.5, targetX: 0, targetY: midY, targetZ: 0 };
      setActiveViewLabel('Isometric Overview');
    } else if (preset === 'front') {
      simRef.current.orbit = { theta: 0.0, phi: 1.32, radius: 17.5, targetX: 0, targetY: midY, targetZ: 0 };
      setActiveViewLabel('Front Elevation');
    } else if (preset === 'top') {
      simRef.current.orbit = { theta: 0.01, phi: 0.14, radius: 22.5, targetX: 0, targetY: 0.5, targetZ: 0 };
      setActiveViewLabel('Top Plan View');
    } else if (preset === 'interior') {
      simRef.current.orbit = {
        theta: 0.44,
        phi: 1.26,
        radius: Math.max(4.4, w * 0.48),
        targetX: -w * 0.1,
        targetY: 1.45,
        targetZ: d * 0.06,
      };
      setActiveViewLabel('Interior Living Room');
    }
  };

  // First-Person Room Quick-Teleport Presets
  const teleportToRoom = (roomKey) => {
    setCameraMode('walk');
    setAutoRotate(false);
    const { w, d } = dims;
    if (roomKey === 'entry') {
      simRef.current.walk = { x: 0, y: 1.65, z: d / 2 + 2.5, yaw: 0, pitch: -0.02, bobPhase: 0 };
      setActiveViewLabel('Front Entry Porch');
    } else if (roomKey === 'living') {
      simRef.current.walk = { x: -w * 0.15, y: 1.65, z: d * 0.16, yaw: 0.25, pitch: -0.03, bobPhase: 0 };
      setActiveViewLabel('Interior Living Room');
    } else if (roomKey === 'kitchen') {
      simRef.current.walk = { x: w * 0.18, y: 1.65, z: -d * 0.08, yaw: -0.35, pitch: -0.04, bobPhase: 0 };
      setActiveViewLabel('Kitchen Island & Dining');
    } else if (roomKey === 'deck') {
      simRef.current.walk = { x: 0, y: 1.65, z: -d / 2 - 2.3, yaw: Math.PI, pitch: -0.03, bobPhase: 0 };
      setActiveViewLabel('Back Deck & Pool');
    } else if (roomKey === 'yard') {
      simRef.current.walk = { x: w * 0.68, y: 1.65, z: d * 0.65, yaw: 0.72, pitch: -0.04, bobPhase: 0 };
      setActiveViewLabel('Exterior Landscaped Yard');
    }
  };

  // Three.js Scene Creation & Disposal
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch (err) {
      setWebglError(err?.message || 'WebGL context could not be initialized on this device.');
      return undefined;
    }

    setWebglError('');
    const initW = container.clientWidth > 0 ? container.clientWidth : 760;
    const initH = container.clientHeight > 0 ? container.clientHeight : 460;

    renderer.setSize(initW, initH);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0B192C');
    scene.fog = new THREE.FogExp2('#0B192C', 0.015);

    const camera = new THREE.PerspectiveCamera(50, initW / initH, 0.15, 140);

    // Warm Architectural Daylight Lighting
    const hemiLight = new THREE.HemisphereLight('#E0F2FE', '#1E3A2F', 0.98);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#FFF7ED', 1.48);
    sunLight.position.set(16, 24, 18);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 65;
    sunLight.shadow.camera.left = -18;
    sunLight.shadow.camera.right = 18;
    sunLight.shadow.camera.top = 18;
    sunLight.shadow.camera.bottom = -18;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight('#38BDF8', 0.45);
    rimLight.position.set(-14, 10, -14);
    scene.add(rimLight);

    const { w, d, storeys, storeyH } = dims;
    const ghostableMaterials = [];
    const structuralMaterials = [];
    const waterPulses = [];
    const electricPulses = [];

    const registerGhost = (mat) => {
      mat.userData.origOpacity = mat.opacity ?? 1;
      mat.userData.origTransparent = Boolean(mat.transparent);
      ghostableMaterials.push(mat);
      return mat;
    };

    const registerStructural = (mat, baseColorHex) => {
      mat.userData.baseColorHex = baseColorHex;
      structuralMaterials.push(mat);
      return mat;
    };

    // ------------------------------------------------------------------------
    // BASE LOT GROUND & BLUEPRINT GRID (ALWAYS VISIBLE)
    // ------------------------------------------------------------------------
    const lotGroup = new THREE.Group();
    const lawn = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.3, 30),
      new THREE.MeshStandardMaterial({ color: '#2D6A3E', roughness: 0.9 })
    );
    lawn.position.set(0, -0.25, 0);
    lawn.receiveShadow = true;
    lotGroup.add(lawn);

    const grid = new THREE.GridHelper(28, 28, '#38BDF8', '#1E3A5F');
    grid.position.y = -0.09;
    grid.material.transparent = true;
    grid.material.opacity = 0.24;
    lotGroup.add(grid);

    // Concrete Front Driveway & Entry Walkway
    const driveway = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.08, 7.6),
      new THREE.MeshStandardMaterial({ color: '#64748B', roughness: 0.8 })
    );
    driveway.position.set(0, -0.06, d / 2 + 3.8);
    driveway.receiveShadow = true;
    lotGroup.add(driveway);

    // Perimeter Concrete Yard Wall
    const fenceMat = new THREE.MeshStandardMaterial({ color: '#CBD5E1', roughness: 0.72 });
    const addBox = (parent, sx, sy, sz, x, y, z, mat, cast = false) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = cast;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };

    addBox(lotGroup, 26, 1.4, 0.24, 0, 0.6, -13.5, fenceMat);
    addBox(lotGroup, 0.24, 1.4, 27, -13, 0.6, 0, fenceMat);
    addBox(lotGroup, 0.24, 1.4, 27, 13, 0.6, 0, fenceMat);
    addBox(lotGroup, 10, 1.4, 0.24, -8, 0.6, 13.5, fenceMat);
    addBox(lotGroup, 10, 1.4, 0.24, 8, 0.6, 13.5, fenceMat);

    // Rear Timber Sun Deck
    const deckMat = new THREE.MeshStandardMaterial({ color: '#92400E', roughness: 0.68 });
    addBox(lotGroup, w + 1.4, 0.16, 3.2, 0, -0.02, -d / 2 - 1.6, deckMat);

    scene.add(lotGroup);

    // ------------------------------------------------------------------------
    // PHASE 1 (0–20%): FOUNDATION FOOTINGS & TILED GROUND SLAB
    // ------------------------------------------------------------------------
    const foundationGroup = new THREE.Group();
    const footingMat = registerStructural(
      new THREE.MeshStandardMaterial({ color: '#64748B', roughness: 0.85 }),
      '#64748B'
    );
    const tileFloorMat = new THREE.MeshStandardMaterial({ color: '#E2E8F0', roughness: 0.55 });

    addBox(foundationGroup, w + 0.5, 0.26, d + 0.5, 0, 0.03, 0, tileFloorMat);

    // Subtle interior floor tile lines
    const tileGrid = new THREE.GridHelper(Math.min(w, d) - 0.6, 10, '#94A3B8', '#CBD5E1');
    tileGrid.position.set(0, 0.17, 0);
    tileGrid.material.transparent = true;
    tileGrid.material.opacity = 0.45;
    foundationGroup.add(tileGrid);

    const colGridX = [-w / 2 + 0.22, 0, w / 2 - 0.22];
    const colGridZ = [-d / 2 + 0.22, 0, d / 2 - 0.22];
    colGridX.forEach((gx) => {
      colGridZ.forEach((gz) => {
        addBox(foundationGroup, 1.08, 0.36, 1.08, gx, -0.1, gz, footingMat);
      });
    });
    scene.add(foundationGroup);

    // ------------------------------------------------------------------------
    // PHASE 2 (20–40%): RC COLUMNS, TIE BEAMS, UPPER SLABS & INTERIOR STAIRS
    // ------------------------------------------------------------------------
    const frameGroup = new THREE.Group();
    const baseFrameHex = config.structure === 'typhoon' ? '#334155' : '#94A3B8';
    const frameMat = registerStructural(
      new THREE.MeshStandardMaterial({ color: baseFrameHex, roughness: 0.55, metalness: 0.2 }),
      baseFrameHex
    );
    const slabMat = new THREE.MeshStandardMaterial({ color: '#CBD5E1', roughness: 0.68 });
    const stairTreadMat = new THREE.MeshStandardMaterial({ color: '#92400E', roughness: 0.6 });

    for (let s = 0; s < storeys; s += 1) {
      const yBase = 0.16 + s * storeyH;
      const topY = yBase + storeyH;

      // Perimeter & Side Columns (center column omitted for open walkthrough living space)
      colGridX.forEach((gx) => {
        colGridZ.forEach((gz) => {
          if (Math.abs(gx) < 0.1 && Math.abs(gz) < 0.1) return;
          addBox(frameGroup, 0.34, storeyH, 0.34, gx, yBase + storeyH / 2, gz, frameMat, true);
        });
      });

      // Structural Tie Beams
      addBox(frameGroup, w + 0.32, 0.32, 0.32, 0, topY - 0.16, d / 2 - 0.15, frameMat);
      addBox(frameGroup, w + 0.32, 0.32, 0.32, 0, topY - 0.16, -d / 2 + 0.15, frameMat);
      addBox(frameGroup, 0.32, 0.32, d + 0.32, -w / 2 + 0.15, topY - 0.16, 0, frameMat);
      addBox(frameGroup, 0.32, 0.32, d + 0.32, w / 2 - 0.15, topY - 0.16, 0, frameMat);

      if (s < storeys - 1) {
        addBox(frameGroup, w + 0.24, 0.22, d + 0.24, 0, topY, 0, slabMat);

        // Open-riser interior staircase along right side
        const steps = 10;
        for (let st = 0; st < steps; st += 1) {
          addBox(
            frameGroup,
            1.15,
            0.09,
            0.3,
            w / 2 - 0.95,
            yBase + ((st + 1) / steps) * storeyH,
            -d * 0.22 + st * 0.28,
            stairTreadMat
          );
        }
      }
    }
    scene.add(frameGroup);

    // ------------------------------------------------------------------------
    // PHASE 3 (40–65%): EXTERIOR CLADDING WALLS (OPEN DOORWAY) & ROOF PROFILE
    // ------------------------------------------------------------------------
    const wallsRoofGroup = new THREE.Group();
    const claddingHex =
      config.cladding === 'cedar' ? '#B45309' : config.cladding === 'basalt' ? '#475569' : '#F8FAFC';

    const wallMat = registerGhost(
      new THREE.MeshStandardMaterial({
        color: claddingHex,
        roughness: config.cladding === 'stucco' ? 0.55 : 0.72,
      })
    );
    const accentMat = registerGhost(
      new THREE.MeshStandardMaterial({
        color: config.cladding === 'cedar' ? '#1E293B' : '#0958A6',
        roughness: 0.48,
      })
    );

    for (let s = 0; s < storeys; s += 1) {
      const yBase = 0.16 + s * storeyH;
      const wallH = storeyH - 0.28;
      const wallMidY = yBase + wallH / 2;
      const cantileverZ = s > 0 && config.templateId === 'alabang' ? 0.55 : 0;

      // FRONT WALL with wide 2.6m open walk-in front doorway
      const doorHalfW = 1.3;
      const sidePierW = Math.max(1.2, (w - doorHalfW * 2) / 2);
      const frontZ = d / 2 - 0.15 + cantileverZ;
      const lintelH = Math.max(0.35, wallH - 2.35);

      addBox(wallsRoofGroup, sidePierW, wallH, 0.22, -doorHalfW - sidePierW / 2, wallMidY, frontZ, wallMat, true);
      addBox(wallsRoofGroup, sidePierW, wallH, 0.22, doorHalfW + sidePierW / 2, wallMidY, frontZ, wallMat, true);
      addBox(wallsRoofGroup, doorHalfW * 2, lintelH, 0.26, 0, yBase + 2.35 + lintelH / 2, frontZ, accentMat);

      // REAR WALL with wide 2.8m patio opening to back deck & pool
      const patioHalfW = 1.4;
      const backPierW = Math.max(1.2, (w - patioHalfW * 2) / 2);
      const backZ = -d / 2 + 0.15;

      addBox(wallsRoofGroup, backPierW, wallH, 0.22, -patioHalfW - backPierW / 2, wallMidY, backZ, wallMat, true);
      addBox(wallsRoofGroup, backPierW, wallH, 0.22, patioHalfW + backPierW / 2, wallMidY, backZ, wallMat, true);
      addBox(wallsRoofGroup, patioHalfW * 2, lintelH, 0.26, 0, yBase + 2.35 + lintelH / 2, backZ, accentMat);

      // SIDE WALLS with panoramic window openings
      const kneeH = 0.85;
      const topBandH = 0.55;
      [-w / 2 + 0.15, w / 2 - 0.15].forEach((sx) => {
        addBox(wallsRoofGroup, 0.22, kneeH, d - 0.3, sx, yBase + kneeH / 2, 0, wallMat);
        addBox(wallsRoofGroup, 0.22, topBandH, d - 0.3, sx, yBase + wallH - topBandH / 2, 0, wallMat);
        addBox(wallsRoofGroup, 0.24, wallH, 1.05, sx, wallMidY, d / 2 - 0.65, accentMat);
        addBox(wallsRoofGroup, 0.24, wallH, 1.05, sx, wallMidY, -d / 2 + 0.65, accentMat);
      });

      // Interior Bathroom/Utility Partition Wall (rear-left)
      addBox(wallsRoofGroup, w * 0.28, wallH, 0.16, -w * 0.34, wallMidY, -d * 0.18, wallMat);
    }

    // ROOF PROFILES
    const roofY = 0.16 + storeys * storeyH;
    const roofDarkMat = registerGhost(new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.52 }));
    const roofSoffitMat = registerGhost(new THREE.MeshStandardMaterial({ color: '#92400E', roughness: 0.68 }));

    if (config.roof === 'hipped') {
      addBox(wallsRoofGroup, w + 1.5, 0.22, d + 1.5, 0, roofY + 0.08, 0, roofSoffitMat);
      const hipCap = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 2.2, 4), roofDarkMat);
      hipCap.rotation.y = Math.PI / 4;
      hipCap.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
      hipCap.position.set(0, roofY + 1.25, 0);
      hipCap.castShadow = true;
      wallsRoofGroup.add(hipCap);
    } else if (config.roof === 'aframe') {
      const gableShape = new THREE.Shape();
      gableShape.moveTo(-w / 2 - 0.6, 0);
      gableShape.lineTo(w / 2 + 0.6, 0);
      gableShape.lineTo(0, 3.2);
      gableShape.closePath();
      const gableMesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(gableShape, { depth: d + 1.2, bevelEnabled: false }),
        roofDarkMat
      );
      gableMesh.position.set(0, roofY, -(d + 1.2) / 2);
      gableMesh.castShadow = true;
      wallsRoofGroup.add(gableMesh);
    } else if (config.roof === 'shed') {
      const shedSlab = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 0.28, d + 1.2), roofDarkMat);
      shedSlab.position.set(0, roofY + 0.78, 0);
      shedSlab.rotation.z = 0.16;
      shedSlab.castShadow = true;
      wallsRoofGroup.add(shedSlab);
    } else {
      addBox(wallsRoofGroup, w + 1.1, 0.34, d + 1.3, 0, roofY + 0.14, 0.15, roofDarkMat, true);
      addBox(wallsRoofGroup, w + 1.16, 0.42, d + 1.36, 0, roofY + 0.45, 0.15, accentMat);
    }
    scene.add(wallsRoofGroup);

    // ------------------------------------------------------------------------
    // PHASE 4A (65–85%): ARCHITECTURAL GLAZING & SOLAR ROOF ARRAY
    // ------------------------------------------------------------------------
    const glazingSolarGroup = new THREE.Group();
    const glassMat = new THREE.MeshStandardMaterial({
      color: '#38BDF8',
      emissive: '#0284C7',
      emissiveIntensity: 0.15,
      transparent: true,
      opacity: 0.34,
      roughness: 0.1,
    });
    const mullionMat = new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.4 });

    for (let s = 0; s < storeys; s += 1) {
      const yBase = 0.16 + s * storeyH;
      const winH = storeyH - 0.28 - 0.85 - 0.55;
      const winY = yBase + 0.85 + winH / 2;
      [-w / 2 + 0.15, w / 2 - 0.15].forEach((sx) => {
        addBox(glazingSolarGroup, 0.05, winH, d - 2.3, sx, winY, 0, glassMat);
        [-d * 0.22, 0, d * 0.22].forEach((mz) => {
          addBox(glazingSolarGroup, 0.1, winH, 0.08, sx, winY, mz, mullionMat);
        });
      });
    }

    if (config.addons?.solar) {
      const solarMat = new THREE.MeshStandardMaterial({
        color: '#0F294A',
        emissive: '#0958A6',
        emissiveIntensity: 0.42,
        roughness: 0.22,
        metalness: 0.72,
      });
      const panelGroup = new THREE.Group();
      for (let p = -1; p <= 1; p += 1) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.08, 2.3), solarMat);
        panel.position.set(p * 1.9, 0, 0);
        panel.rotation.x = 0.22;
        panelGroup.add(panel);
      }
      panelGroup.position.set(0, roofY + (config.roof === 'flat' ? 0.85 : 1.6), 0);
      glazingSolarGroup.add(panelGroup);
    }
    scene.add(glazingSolarGroup);

    // Helper for 3D Pipe / Conduit Cylinders
    const addPipe = (parent, p1, p2, radius, mat) => {
      const v1 = new THREE.Vector3(...p1);
      const v2 = new THREE.Vector3(...p2);
      const dist = v1.distanceTo(v2);
      if (dist < 0.01) return;
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, dist, 10), mat);
      mesh.position.copy(v1).add(v2).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v2.clone().sub(v1).normalize());
      parent.add(mesh);
    };

    // ------------------------------------------------------------------------
    // PHASE 4B: 3D WATER LINES (COLD CYAN, HOT CORAL, ROOF TANK, EMERALD DRAIN)
    // ------------------------------------------------------------------------
    const waterGroup = new THREE.Group();
    const coldMat = new THREE.MeshStandardMaterial({ color: '#0EA5E9', emissive: '#0284C7', emissiveIntensity: 0.85, roughness: 0.22 });
    const hotMat = new THREE.MeshStandardMaterial({ color: '#FB7185', emissive: '#F43F5E', emissiveIntensity: 0.8, roughness: 0.22 });
    const drainMat = new THREE.MeshStandardMaterial({ color: '#10B981', emissive: '#059669', emissiveIntensity: 0.75, roughness: 0.3 });

    const utilX = -w * 0.35;
    const utilZ = -d * 0.26;
    const kitchX = w * 0.22;
    const kitchZ = -d * 0.14;
    const tankY = roofY + 0.78;

    // Street Water Meter Box
    addBox(waterGroup, 0.55, 0.35, 0.45, -w / 2 - 0.65, 0.15, d / 2 + 1.8, coldMat);
    // Cold Supply PPR Main -> Utility Riser -> Rooftop Water Storage Tank
    addPipe(waterGroup, [-w / 2 - 0.65, 0.14, d / 2 + 1.8], [utilX, 0.14, d / 2 + 1.8], 0.06, coldMat);
    addPipe(waterGroup, [utilX, 0.14, d / 2 + 1.8], [utilX, 0.14, utilZ], 0.06, coldMat);
    addPipe(waterGroup, [utilX, 0.14, utilZ], [utilX, tankY, utilZ], 0.065, coldMat);
    // Cold Kitchen Branch
    addPipe(waterGroup, [utilX, 0.28, utilZ], [kitchX, 0.28, utilZ], 0.048, coldMat);
    addPipe(waterGroup, [kitchX, 0.28, utilZ], [kitchX, 0.28, kitchZ], 0.048, coldMat);
    addPipe(waterGroup, [kitchX, 0.28, kitchZ], [kitchX, 0.96, kitchZ], 0.044, coldMat);

    // Rooftop Pressurized Water Storage Tank
    const roofTank = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.38, 16), coldMat);
    roofTank.position.set(utilX, tankY + 0.55, utilZ);
    waterGroup.add(roofTank);

    // Hot Water Heater & Warm-Coral Hot Water Lines
    const heater = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.85, 12), hotMat);
    heater.position.set(utilX + 0.46, 1.85, utilZ);
    waterGroup.add(heater);
    addPipe(waterGroup, [utilX + 0.46, 1.45, utilZ], [utilX + 0.46, 0.36, utilZ], 0.042, hotMat);
    addPipe(waterGroup, [utilX + 0.46, 0.36, utilZ], [kitchX + 0.14, 0.36, utilZ], 0.042, hotMat);
    addPipe(waterGroup, [kitchX + 0.14, 0.36, utilZ], [kitchX + 0.14, 0.96, kitchZ], 0.04, hotMat);

    // Emerald Sanitary Drainage / Sewer Stack
    addPipe(waterGroup, [utilX - 0.26, storeys * storeyH - 0.3, utilZ], [utilX - 0.26, -0.05, utilZ], 0.075, drainMat);
    addPipe(waterGroup, [kitchX - 0.14, 0.86, kitchZ], [kitchX - 0.14, -0.05, kitchZ], 0.06, drainMat);
    addPipe(waterGroup, [kitchX - 0.14, -0.05, kitchZ], [utilX - 0.26, -0.05, utilZ], 0.068, drainMat);
    addPipe(waterGroup, [utilX - 0.26, -0.05, utilZ], [utilX - 0.26, -0.05, -d / 2 - 2.6], 0.082, drainMat);

    [
      [utilX, 1.4, utilZ, coldMat],
      [kitchX, 0.62, kitchZ, coldMat],
      [utilX + 0.46, 1.05, utilZ, hotMat],
      [utilX - 0.26, 0.82, utilZ, drainMat],
    ].forEach(([px, py, pz, pMat], idx) => {
      const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), pMat);
      pulse.position.set(px, py, pz);
      pulse.userData = { baseY: py, phase: idx * 1.4 };
      waterGroup.add(pulse);
      waterPulses.push(pulse);
    });
    scene.add(waterGroup);

    // ------------------------------------------------------------------------
    // PHASE 4C: 3D ELECTRIC LINES (MDP, LIME CONDUITS, AMBER DROPS & SOLAR FEED)
    // ------------------------------------------------------------------------
    const electricGroup = new THREE.Group();
    const limeWireMat = new THREE.MeshStandardMaterial({ color: '#D9F95F', emissive: '#A3E635', emissiveIntensity: 0.9, roughness: 0.22 });
    const amberWireMat = new THREE.MeshStandardMaterial({ color: '#F59E0B', emissive: '#D97706', emissiveIntensity: 0.85, roughness: 0.22 });
    const mdpMat = new THREE.MeshStandardMaterial({ color: '#111318', emissive: '#D9F95F', emissiveIntensity: 0.45 });

    const mdpX = w / 2 - 0.28;
    const mdpZ = d * 0.26;
    addBox(electricGroup, 0.22, 0.88, 0.56, mdpX, 1.55, mdpZ, mdpMat);

    // Outdoor Service Feeder -> MDP
    addPipe(electricGroup, [w / 2 + 0.85, 3.1, mdpZ], [w / 2 + 0.1, 2.2, mdpZ], 0.052, amberWireMat);
    addPipe(electricGroup, [w / 2 + 0.1, 2.2, mdpZ], [mdpX, 1.9, mdpZ], 0.052, amberWireMat);

    // Solar Inverter Conduit Feed down to MDP (when Solar enabled)
    if (config.addons?.solar) {
      addPipe(electricGroup, [0, roofY + 0.8, 0], [mdpX, roofY + 0.8, mdpZ], 0.048, amberWireMat);
      addPipe(electricGroup, [mdpX, roofY + 0.8, mdpZ], [mdpX, 1.9, mdpZ], 0.048, amberWireMat);
    }

    for (let s = 0; s < storeys; s += 1) {
      const ceilY = 0.16 + (s + 1) * storeyH - 0.34;
      const floorY = 0.16 + s * storeyH;

      addPipe(electricGroup, [mdpX, 1.9, mdpZ], [mdpX, ceilY, mdpZ], 0.046, limeWireMat);
      addPipe(electricGroup, [mdpX, ceilY, mdpZ], [-w * 0.24, ceilY, mdpZ], 0.038, limeWireMat);
      addPipe(electricGroup, [-w * 0.24, ceilY, mdpZ], [-w * 0.24, ceilY, -d * 0.24], 0.038, limeWireMat);
      addPipe(electricGroup, [-w * 0.24, ceilY, -d * 0.24], [w * 0.24, ceilY, -d * 0.24], 0.038, limeWireMat);
      addPipe(electricGroup, [w * 0.24, ceilY, -d * 0.24], [mdpX, ceilY, mdpZ], 0.038, limeWireMat);

      [
        [-w * 0.22, ceilY, d * 0.2],
        [w * 0.2, ceilY, -d * 0.18],
        [-w * 0.22, ceilY, -d * 0.22],
      ].forEach(([jx, jy, jz], idx) => {
        const node = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 12), limeWireMat);
        node.position.set(jx, jy, jz);
        electricGroup.add(node);
        electricPulses.push(node);

        const wallDropX = idx === 1 ? w / 2 - 0.24 : -w / 2 + 0.24;
        addPipe(electricGroup, [jx, jy, jz], [wallDropX, jy, jz], 0.03, amberWireMat);
        addPipe(electricGroup, [wallDropX, jy, jz], [wallDropX, floorY + 0.45, jz], 0.03, amberWireMat);
        addBox(electricGroup, 0.12, 0.18, 0.14, wallDropX, floorY + 0.45, jz, amberWireMat);
      });
    }
    scene.add(electricGroup);

    // ------------------------------------------------------------------------
    // PHASE 5 (85–100%): INTERIOR FURNITURE, TREES & LAP POOL WATER
    // ------------------------------------------------------------------------
    const furnitureLandGroup = new THREE.Group();
    const rugMat = new THREE.MeshStandardMaterial({ color: '#E2E8F0', roughness: 0.9 });
    const sofaMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.78 });
    const oakMat = new THREE.MeshStandardMaterial({ color: '#B45309', roughness: 0.6 });
    const quartzMat = new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.35 });

    // Living Room Sectional & Coffee Table
    addBox(furnitureLandGroup, w * 0.34, 0.03, d * 0.32, -w * 0.22, 0.18, d * 0.18, rugMat);
    addBox(furnitureLandGroup, 2.25, 0.44, 0.92, -w * 0.24, 0.39, d * 0.28, sofaMat, true);
    addBox(furnitureLandGroup, 2.25, 0.44, 0.24, -w * 0.24, 0.75, d * 0.28 + 0.34, sofaMat);
    addBox(furnitureLandGroup, 1.24, 0.36, 0.68, -w * 0.22, 0.34, d * 0.12, oakMat);

    // Kitchen Island & Counter + Dining Set
    addBox(furnitureLandGroup, 2.1, 0.88, 0.94, w * 0.22, 0.6, -d * 0.14, sofaMat);
    addBox(furnitureLandGroup, 2.22, 0.08, 1.06, w * 0.22, 1.06, -d * 0.14, quartzMat);
    addBox(furnitureLandGroup, 1.65, 0.08, 0.95, w * 0.22, 0.88, d * 0.2, oakMat);
    addBox(furnitureLandGroup, 0.35, 0.72, 0.35, w * 0.22, 0.52, d * 0.2, sofaMat);

    // Upper Floor Bed when Storeys >= 2
    if (storeys >= 2) {
      const y2 = 0.16 + storeyH;
      addBox(furnitureLandGroup, 2.1, 0.44, 2.25, -w * 0.2, y2 + 0.24, d * 0.14, oakMat);
      addBox(furnitureLandGroup, 1.94, 0.24, 2.1, -w * 0.2, y2 + 0.56, d * 0.14, quartzMat);
    }

    // Optional Lap Pool behind Back Deck
    if (config.addons?.pool) {
      addBox(furnitureLandGroup, w * 0.78, 0.18, 3.0, 0, -0.03, -d / 2 - 4.9, quartzMat);
      const poolWaterMat = new THREE.MeshStandardMaterial({
        color: '#06B6D4',
        emissive: '#0284C7',
        emissiveIntensity: 0.32,
        roughness: 0.12,
      });
      addBox(furnitureLandGroup, w * 0.72, 0.22, 2.55, 0, -0.01, -d / 2 - 4.9, poolWaterMat);
    }

    // Stylized Perimeter Trees
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#78350F', roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#15803D', roughness: 0.75 });
    [
      [-10.2, -10.5],
      [10.4, -10.2],
      [-10.5, 4.2],
      [10.6, 5.8],
      [-9.8, 10.6],
    ].forEach(([tx, tz]) => {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 2.2, 8), trunkMat);
      trunk.position.y = 1.0;
      trunk.castShadow = true;
      tree.add(trunk);

      const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45, 1), leafMat);
      crown1.position.y = 2.7;
      crown1.castShadow = true;
      tree.add(crown1);

      const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 1), leafMat);
      crown2.position.set(0.5, 3.5, 0.3);
      tree.add(crown2);

      tree.position.set(tx, -0.1, tz);
      furnitureLandGroup.add(tree);
    });
    scene.add(furnitureLandGroup);

    groupsRef.current = {
      foundation: foundationGroup,
      frame: frameGroup,
      wallsRoof: wallsRoofGroup,
      glazingSolar: glazingSolarGroup,
      water: waterGroup,
      electric: electricGroup,
      furnitureLand: furnitureLandGroup,
      ghostableMaterials,
      structuralMaterials,
      waterPulses,
      electricPulses,
    };

    // ResizeObserver with explicit zero-dimension guard
    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      if (nw <= 0 || nh <= 0) return;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    const resizeObs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    if (resizeObs) resizeObs.observe(container);

    // Main Render Loop
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();
      const st = simRef.current;
      const grp = groupsRef.current;

      // 1. Construction Progress Stage Growth (0% to 100%)
      const p = st.buildProgress;
      const lerpStage = (lo, hi) => Math.max(0, Math.min(1, (p - lo) / (hi - lo)));

      if (grp.foundation) {
        const f = lerpStage(0, 20);
        grp.foundation.visible = f > 0.01;
        grp.foundation.scale.y = Math.max(0.05, f);
      }
      if (grp.frame) {
        const f = lerpStage(20, 40);
        grp.frame.visible = f > 0.01;
        grp.frame.scale.y = Math.max(0.05, f);
      }
      if (grp.wallsRoof) {
        const f = lerpStage(40, 65);
        grp.wallsRoof.visible = f > 0.01;
        grp.wallsRoof.scale.y = Math.max(0.05, f);
      }
      if (grp.glazingSolar) {
        grp.glazingSolar.visible = p >= 66;
      }
      if (grp.furnitureLand) {
        const f = lerpStage(85, 100);
        grp.furnitureLand.visible = f > 0.01;
        grp.furnitureLand.scale.y = Math.max(0.15, f);
      }

      // 2. Inspection Modes (Complete, X-Ray Structural, Water, Electric, Full MEP)
      const mode = st.inspectionMode;
      const isGhost = mode !== 'complete';
      grp.ghostableMaterials.forEach((m) => {
        if (isGhost) {
          m.transparent = true;
          m.opacity = mode === 'xray' ? 0.16 : 0.12;
          m.depthWrite = false;
        } else {
          m.transparent = m.userData.origTransparent;
          m.opacity = m.userData.origOpacity;
          m.depthWrite = true;
        }
      });

      // Highlight Structural Steel/Concrete Columns & Beams in Steel-Orange during X-Ray Mode
      grp.structuralMaterials.forEach((m) => {
        if (mode === 'xray') {
          m.color.set('#F97316');
          m.emissive.set('#EA580C');
          m.emissiveIntensity = 0.5;
        } else {
          m.color.set(m.userData.baseColorHex);
          m.emissive.set('#000000');
          m.emissiveIntensity = 0;
        }
      });

      if (grp.water) {
        grp.water.visible = (mode === 'water' || mode === 'mep') && p >= 65;
      }
      if (grp.electric) {
        grp.electric.visible = (mode === 'electric' || mode === 'mep') && p >= 65;
      }

      // Subtle MEP pulse animations
      grp.waterPulses.forEach((pulse) => {
        pulse.position.y = pulse.userData.baseY + Math.sin(elapsed * 3.4 + pulse.userData.phase) * 0.26;
      });
      grp.electricPulses.forEach((node, idx) => {
        const s = 1 + Math.sin(elapsed * 4.2 + idx) * 0.14;
        node.scale.set(s, 1, s);
      });

      // 3. Camera Controller (Pure Three.js Math)
      if (st.cameraMode === 'orbit') {
        if (st.autoRotate && !st.pointer.active) {
          st.orbit.theta += dt * 0.3;
        }
        const { theta, phi, radius, targetX, targetY, targetZ } = st.orbit;
        const safePhi = Math.max(0.12, Math.min(Math.PI / 2 - 0.04, phi));
        camera.position.set(
          targetX + radius * Math.sin(safePhi) * Math.sin(theta),
          targetY + radius * Math.cos(safePhi),
          targetZ + radius * Math.sin(safePhi) * Math.cos(theta)
        );
        camera.lookAt(targetX, targetY, targetZ);
      } else {
        const moveSpeed = 4.5 * dt;
        const turnSpeed = 1.9 * dt;

        let fwd = st.pad.forward;
        let str = st.pad.strafe;
        let trn = st.pad.turn;

        if (st.keys.KeyW || st.keys.ArrowUp) fwd += 1;
        if (st.keys.KeyS || st.keys.ArrowDown) fwd -= 1;
        if (st.keys.KeyD) str += 1;
        if (st.keys.KeyA) str -= 1;
        if (st.keys.KeyQ || st.keys.ArrowLeft) trn += 1;
        if (st.keys.KeyE || st.keys.ArrowRight) trn -= 1;

        st.walk.yaw += trn * turnSpeed;
        const sinY = Math.sin(st.walk.yaw);
        const cosY = Math.cos(st.walk.yaw);

        const dx = (-sinY * fwd + cosY * str) * moveSpeed;
        const dz = (-cosY * fwd - sinY * str) * moveSpeed;

        st.walk.x = Math.max(-12.2, Math.min(12.2, st.walk.x + dx));
        st.walk.z = Math.max(-12.5, Math.min(12.5, st.walk.z + dz));

        const moving = Math.abs(fwd) > 0.01 || Math.abs(str) > 0.01;
        if (moving) st.walk.bobPhase += dt * 11;
        const bob = moving ? Math.sin(st.walk.bobPhase) * 0.04 : 0;

        camera.position.set(st.walk.x, st.walk.y + bob, st.walk.z);
        const lookAtVec = new THREE.Vector3(
          st.walk.x - Math.sin(st.walk.yaw) * Math.cos(st.walk.pitch),
          st.walk.y + bob + Math.sin(st.walk.pitch),
          st.walk.z - Math.cos(st.walk.yaw) * Math.cos(st.walk.pitch)
        );
        camera.lookAt(lookAtVec);
      }

      renderer.render(scene, camera);
    };

    animate();

    // Clean Geometry, Material & Renderer Disposal
    return () => {
      cancelAnimationFrame(rafId);
      if (resizeObs) resizeObs.disconnect();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [dims, config.roof, config.structure, config.cladding, config.addons, config.templateId]);

  // Pointer Drag Orbit / Shift+Pan / 1st-Person Look-Around
  const handlePointerDown = (e) => {
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    simRef.current.pointer = {
      active: true,
      button: e.button || 0,
      shift: Boolean(e.shiftKey),
      lastX: cx,
      lastY: cy,
    };
  };

  const handlePointerMove = (e) => {
    const ptr = simRef.current.pointer;
    if (!ptr.active) return;
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    const dx = cx - ptr.lastX;
    const dy = cy - ptr.lastY;
    ptr.lastX = cx;
    ptr.lastY = cy;

    if (simRef.current.cameraMode === 'orbit') {
      if (ptr.shift || ptr.button === 2) {
        simRef.current.orbit.targetX -= dx * 0.02;
        simRef.current.orbit.targetY = Math.max(0.2, simRef.current.orbit.targetY + dy * 0.02);
      } else {
        simRef.current.orbit.theta -= dx * 0.0085;
        simRef.current.orbit.phi = Math.max(
          0.12,
          Math.min(Math.PI / 2 - 0.04, simRef.current.orbit.phi - dy * 0.0085)
        );
      }
    } else {
      simRef.current.walk.yaw -= dx * 0.0055;
      simRef.current.walk.pitch = Math.max(-0.65, Math.min(0.65, simRef.current.walk.pitch - dy * 0.0045));
    }
  };

  const handlePointerUp = () => {
    simRef.current.pointer.active = false;
  };

  const handleWheelZoom = (e) => {
    e.preventDefault();
    if (simRef.current.cameraMode === 'orbit') {
      simRef.current.orbit.radius = Math.max(4.2, Math.min(34, simRef.current.orbit.radius + e.deltaY * 0.014));
    } else {
      simRef.current.walk.z -= Math.cos(simRef.current.walk.yaw) * (-e.deltaY * 0.008);
      simRef.current.walk.x -= Math.sin(simRef.current.walk.yaw) * (-e.deltaY * 0.008);
    }
  };

  const setPadHold = (axis, val) => {
    simRef.current.pad[axis] = val;
  };

  const tapPadStep = (axis, val) => {
    simRef.current.pad[axis] = val;
    setTimeout(() => {
      simRef.current.pad[axis] = 0;
    }, 180);
  };

  const activeMilestone = useMemo(() => {
    for (let i = BUILD_MILESTONES.length - 1; i >= 0; i -= 1) {
      if (buildProgress >= BUILD_MILESTONES[i].pct - 10) return BUILD_MILESTONES[i];
    }
    return BUILD_MILESTONES[0];
  }, [buildProgress]);

  const activeInspection =
    INSPECTION_MODES.find((m) => m.id === inspectionMode) || INSPECTION_MODES[0];

  return (
    <div className="space-y-5">
      {/* Top Simulator Control Header */}
      <div className="rounded-[24px] bg-white border border-slate-200/90 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono-code font-bold uppercase tracking-wider text-[#0EA5E9]">
                Three.js 3D BIM Simulator • {config.sqm} SQM • {config.storeys} Storeys
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#111318] text-[#D9F95F] font-mono-code text-[10px] font-extrabold">
                {Math.round(buildProgress)}% BUILT
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-1">
              {config.customTitle} • Interactive 3D Walkthrough &amp; MEP Inspector
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-1 rounded-full bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => applyOrbitPreset('iso')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all ${
                  cameraMode === 'orbit'
                    ? 'bg-[#111318] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Orbit Overview
              </button>
              <button
                type="button"
                onClick={() => teleportToRoom('entry')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all ${
                  cameraMode === 'walk'
                    ? 'bg-[#D9F95F] text-[#0F172A] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                1st-Person Walk
              </button>
            </div>

            {onOpenTemplateEditor && (
              <button
                type="button"
                onClick={onOpenTemplateEditor}
                className="px-3.5 py-2 rounded-full bg-sky-50 hover:bg-sky-100 text-[#0958A6] text-xs font-extrabold transition-colors"
              >
                Edit Template
              </button>
            )}
          </div>
        </div>

        {/* Dedicated 3D Inspection Mode Buttons + Share Button */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            {INSPECTION_MODES.map((m) => {
              const active = inspectionMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setInspectionMode(m.id);
                    if ((m.id === 'water' || m.id === 'electric' || m.id === 'mep') && buildProgress < 75) {
                      setBuildProgress(85);
                    }
                  }}
                  className={`px-3.5 py-2 rounded-full text-xs font-extrabold transition-all ${
                    active
                      ? `${m.activeCls} shadow-xs`
                      : 'bg-[#F8FAFC] border border-slate-200 text-slate-700 hover:border-slate-400'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              onSend3dToChat({
                buildProgress: Math.round(buildProgress),
                milestoneLabel: activeMilestone.stage,
                inspectionLabel: activeInspection.label,
              })
            }
            className="px-4 py-2 rounded-full bg-[#111318] hover:bg-[#0958A6] text-[#D9F95F] hover:text-white text-xs font-extrabold transition-colors"
          >
            Send 3D Model &amp; Specs to Engineer
          </button>
        </div>
      </div>

      {/* 12-Col Layout: 3D Canvas (8 cols) + Construction Progress & Telemetry (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 rounded-[24px] bg-[#0B192C] border border-slate-800 shadow-lg overflow-hidden">
          {/* Sub-Bar: Orbit Angle Presets OR Room Teleport Pills */}
          <div className="px-4 py-2.5 bg-[#111318] text-white border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
            {cameraMode === 'orbit' ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'iso', label: 'Isometric' },
                  { id: 'front', label: 'Front Elevation' },
                  { id: 'top', label: 'Top Plan' },
                  { id: 'interior', label: 'Interior View' },
                ].map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyOrbitPreset(preset.id)}
                    className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-bold text-slate-200"
                  >
                    {preset.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setAutoRotate((r) => !r)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-mono-code font-bold ${
                    autoRotate ? 'bg-[#D9F95F] text-[#0F172A]' : 'bg-white/10 text-slate-300'
                  }`}
                >
                  Auto-Orbit: {autoRotate ? 'ON' : 'OFF'}
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-mono-code uppercase text-[#D9F95F] mr-1">
                  Room Teleport:
                </span>
                {[
                  { id: 'entry', label: 'Front Entry' },
                  { id: 'living', label: 'Living Room' },
                  { id: 'kitchen', label: 'Kitchen' },
                  { id: 'deck', label: 'Back Deck / Pool' },
                  { id: 'yard', label: 'Exterior Yard' },
                ].map((rm) => (
                  <button
                    key={rm.id}
                    type="button"
                    onClick={() => teleportToRoom(rm.id)}
                    className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-[#D9F95F] hover:text-[#0F172A] text-[11px] font-bold text-slate-200 transition-colors"
                  >
                    {rm.label}
                  </button>
                ))}
              </div>
            )}
            <span className="text-[11px] font-mono-code text-sky-300">{activeViewLabel}</span>
          </div>

          {/* Explicit Height WebGL Viewport */}
          <div className="relative w-full min-h-[460px] h-[460px] sm:h-[500px]">
            {webglError ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white space-y-2">
                <div className="text-sm font-extrabold text-[#D9F95F]">WebGL Unavailable</div>
                <p className="text-xs text-slate-300 max-w-sm">{webglError}</p>
              </div>
            ) : (
              <div
                ref={mountRef}
                onMouseDown={handlePointerDown}
                onMouseMove={handlePointerMove}
                onMouseUp={handlePointerUp}
                onMouseLeave={handlePointerUp}
                onTouchStart={handlePointerDown}
                onTouchMove={handlePointerMove}
                onTouchEnd={handlePointerUp}
                onWheel={handleWheelZoom}
                onContextMenu={(e) => e.preventDefault()}
                className="w-full min-h-[460px] h-full cursor-grab active:cursor-grabbing select-none"
              />
            )}

            {/* Color-Coded MEP / X-Ray Legend Overlay */}
            {inspectionMode !== 'complete' && (
              <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#111318]/92 border border-white/15 text-[10px] font-mono-code text-white">
                {inspectionMode === 'xray' && (
                  <span className="flex items-center gap-1.5 text-orange-300">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F97316]" />
                    Reinforced Columns, Footings &amp; Tie Beams
                  </span>
                )}
                {(inspectionMode === 'water' || inspectionMode === 'mep') && (
                  <>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#0EA5E9]" />
                      Cold PPR &amp; Roof Tank
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FB7185]" />
                      Hot Water
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                      Drain / Sewer
                    </span>
                  </>
                )}
                {(inspectionMode === 'electric' || inspectionMode === 'mep') && (
                  <>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#D9F95F]" />
                      MDP &amp; Ceiling Conduits
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
                      Wall Drops &amp; Solar Feed
                    </span>
                  </>
                )}
              </div>
            )}

            {/* On-Screen Directional Walk Pad in 1st-Person Walk Mode */}
            {cameraMode === 'walk' && (
              <div className="absolute bottom-3 right-3 rounded-2xl bg-[#111318]/92 backdrop-blur-md border border-white/15 p-2.5 text-white select-none">
                <div className="text-[9px] font-mono-code uppercase text-[#D9F95F] text-center mb-1.5">
                  Walk Pad • WASD / Drag Look
                </div>
                <div className="grid grid-cols-3 gap-1.5 w-36">
                  <button
                    type="button"
                    onMouseDown={() => setPadHold('turn', 1)}
                    onMouseUp={() => setPadHold('turn', 0)}
                    onMouseLeave={() => setPadHold('turn', 0)}
                    onTouchStart={() => setPadHold('turn', 1)}
                    onTouchEnd={() => setPadHold('turn', 0)}
                    onClick={() => tapPadStep('turn', 1)}
                    className="py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[10px] font-mono-code font-bold"
                  >
                    Turn L
                  </button>
                  <button
                    type="button"
                    onMouseDown={() => setPadHold('forward', 1)}
                    onMouseUp={() => setPadHold('forward', 0)}
                    onMouseLeave={() => setPadHold('forward', 0)}
                    onTouchStart={() => setPadHold('forward', 1)}
                    onTouchEnd={() => setPadHold('forward', 0)}
                    onClick={() => tapPadStep('forward', 1)}
                    className="py-2 rounded-xl bg-[#D9F95F] text-[#0F172A] text-[10px] font-mono-code font-extrabold"
                  >
                    Fwd
                  </button>
                  <button
                    type="button"
                    onMouseDown={() => setPadHold('turn', -1)}
                    onMouseUp={() => setPadHold('turn', 0)}
                    onMouseLeave={() => setPadHold('turn', 0)}
                    onTouchStart={() => setPadHold('turn', -1)}
                    onTouchEnd={() => setPadHold('turn', 0)}
                    onClick={() => tapPadStep('turn', -1)}
                    className="py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[10px] font-mono-code font-bold"
                  >
                    Turn R
                  </button>
                  <button
                    type="button"
                    onMouseDown={() => setPadHold('strafe', -1)}
                    onMouseUp={() => setPadHold('strafe', 0)}
                    onMouseLeave={() => setPadHold('strafe', 0)}
                    onTouchStart={() => setPadHold('strafe', -1)}
                    onTouchEnd={() => setPadHold('strafe', 0)}
                    onClick={() => tapPadStep('strafe', -1)}
                    className="py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[10px] font-mono-code font-bold"
                  >
                    Left
                  </button>
                  <button
                    type="button"
                    onMouseDown={() => setPadHold('forward', -1)}
                    onMouseUp={() => setPadHold('forward', 0)}
                    onMouseLeave={() => setPadHold('forward', 0)}
                    onTouchStart={() => setPadHold('forward', -1)}
                    onTouchEnd={() => setPadHold('forward', 0)}
                    onClick={() => tapPadStep('forward', -1)}
                    className="py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[10px] font-mono-code font-bold"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onMouseDown={() => setPadHold('strafe', 1)}
                    onMouseUp={() => setPadHold('strafe', 0)}
                    onMouseLeave={() => setPadHold('strafe', 0)}
                    onTouchStart={() => setPadHold('strafe', 1)}
                    onTouchEnd={() => setPadHold('strafe', 0)}
                    onClick={() => tapPadStep('strafe', 1)}
                    className="py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[10px] font-mono-code font-bold"
                  >
                    Right
                  </button>
                </div>
              </div>
            )}

            {/* Navigation Hint Pill */}
            <div className="pointer-events-none absolute bottom-3 left-3 px-3 py-1.5 rounded-full bg-[#111318]/88 border border-white/10 text-[10px] font-mono-code text-slate-300">
              {cameraMode === 'orbit'
                ? 'Drag to Orbit • Scroll to Zoom • Shift+Drag to Pan'
                : 'Eye-Level 1.65m • Drag to Look Around • WASD / Walk Pad'}
            </div>
          </div>
        </div>

        {/* Right 4 Columns: Real-Time Construction Progress Timeline */}
        <aside className="lg:col-span-4 rounded-[24px] bg-white border border-slate-200/90 p-5 shadow-sm space-y-4">
          <div>
            <span className="text-[11px] font-mono-code font-bold uppercase tracking-wider text-[#0EA5E9]">
              Real-Time Construction Timeline
            </span>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
              Build Progress (0% to 100%)
            </h3>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#111318] text-white space-y-3">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  if (buildProgress >= 100 && !isPlaying) setBuildProgress(4);
                  setIsPlaying((prev) => !prev);
                }}
                className="px-4 py-2 rounded-full bg-[#D9F95F] hover:bg-[#CEF441] text-[#0F172A] text-xs font-extrabold transition-colors"
              >
                {isPlaying ? 'Pause Build' : buildProgress >= 100 ? 'Replay 0%–100%' : 'Play Build Sim'}
              </button>

              <div className="inline-flex bg-white/10 p-0.5 rounded-full">
                {[1, 2, 4].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setSimSpeed(spd)}
                    className={`px-2.5 py-1 rounded-full font-mono-code text-[10px] font-bold ${
                      simSpeed === spd ? 'bg-white text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-mono-code mb-1.5">
                <span className="text-slate-300">Completion</span>
                <span className="text-[#D9F95F] font-extrabold">{Math.round(buildProgress)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={buildProgress}
                onChange={(e) => {
                  setIsPlaying(false);
                  setBuildProgress(Number(e.target.value));
                }}
                className="w-full accent-[#D9F95F] cursor-pointer"
              />
              <div className="text-[11px] text-sky-300 font-semibold mt-1">
                Phase: {activeMilestone.stage}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[10px] font-mono-code font-bold uppercase text-slate-400">
              Clickable Phase Milestones
            </div>
            {BUILD_MILESTONES.map((ms) => {
              const reached = buildProgress >= ms.pct;
              return (
                <button
                  key={ms.pct}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setBuildProgress(ms.pct);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs transition-all flex items-center justify-between gap-2 ${
                    reached
                      ? 'bg-[#F8FAFC] border-slate-300 text-slate-900 font-extrabold'
                      : 'bg-white border-slate-200/80 text-slate-500 hover:border-slate-400'
                  }`}
                >
                  <span>{ms.label}</span>
                  <span className={`w-2.5 h-2.5 rounded-full ${reached ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                </button>
              );
            })}
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-1.5 text-xs">
            <div className="flex items-center justify-between font-mono-code">
              <span className="text-slate-500">ESTIMATED BOQ</span>
              <span className="font-extrabold text-slate-900">{formatPeso(boqEstimate.grandTotal)}</span>
            </div>
            <div className="flex items-center justify-between font-mono-code">
              <span className="text-slate-500">PROPOSED OFFER</span>
              <span className="font-extrabold text-[#0958A6]">{formatPeso(proposedOffer)}</span>
            </div>
            <div className="pt-1.5 border-t border-slate-200/80 text-[11px] text-slate-600">
              <span className="font-bold text-slate-800">Pinned Lot:</span> {pinnedLot.lotName}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onSend3dToChat({
                buildProgress: Math.round(buildProgress),
                milestoneLabel: activeMilestone.stage,
                inspectionLabel: activeInspection.label,
              })
            }
            className="w-full py-3 px-4 rounded-full bg-[#D9F95F] hover:bg-[#CEF441] text-[#0F172A] text-xs font-extrabold shadow-sm transition-colors"
          >
            Send 3D Model &amp; Specs to {recipientName.split(',')[0]}
          </button>
        </aside>
      </div>
    </div>
  );
}

function ThreeHouseSimulator(props) {
  return (
    <ThreeErrorBoundary>
      <ThreeHouseSimulatorInner {...props} />
    </ThreeErrorBoundary>
  );
}

// ----------------------------------------------------------------------------
// 9. FEATURE 3: CLIENT-EXCLUSIVE PHILIPPINES SATELLITE MAP LOT PIN-DROPPER
// ----------------------------------------------------------------------------
function PhilippinesArchipelagoMap({
  pinnedLot,
  canPin,
  houseSqm,
  onUpdateDraftPin,
  onSavePin,
  onAttachPinToChat,
}) {
  const svgRef = useRef(null);
  const [mapLayer, setMapLayer] = useState('hybrid'); // 'satellite' | 'hybrid' | 'topo'
  const [zoom, setZoom] = useState(1.15);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [lotTitle, setLotTitle] = useState(pinnedLot.lotName);
  const [hoverCoord, setHoverCoord] = useState(null);

  const dragRef = useRef({
    active: false,
    mode: 'pan',
    moved: false,
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
  });

  useEffect(() => {
    setLotTitle(pinnedLot.lotName);
  }, [pinnedLot.lotName]);

  const clientToBaseSvg = useCallback(
    (clientX, clientY) => {
      const el = svgRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;

      const scale = Math.min(rect.width / 800, rect.height / 1000);
      const offsetX = (rect.width - 800 * scale) / 2;
      const offsetY = (rect.height - 1000 * scale) / 2;

      const vbX = (clientX - rect.left - offsetX) / scale;
      const vbY = (clientY - rect.top - offsetY) / scale;

      return {
        x: (vbX - (400 + pan.x)) / zoom + 400,
        y: (vbY - (500 + pan.y)) / zoom + 500,
      };
    },
    [pan, zoom]
  );

  const flyToPreset = (preset) => {
    const pt = latLngToSvg(preset.lat, preset.lng);
    const nextZoom = preset.zoom;
    setZoom(nextZoom);
    setPan({ x: (400 - pt.x) * nextZoom, y: (500 - pt.y) * nextZoom });
    if (canPin) {
      setLotTitle(preset.lotDefault);
      onUpdateDraftPin({ lat: preset.lat, lng: preset.lng, lotName: preset.lotDefault });
    }
  };

  const handlePointerDown = (e) => {
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    dragRef.current = {
      active: true,
      mode: 'pan',
      moved: false,
      startX: cx,
      startY: cy,
      startPanX: pan.x,
      startPanY: pan.y,
    };
  };

  const handlePinDragStart = (e) => {
    if (!canPin) return;
    e.stopPropagation();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    dragRef.current = {
      active: true,
      mode: 'pin',
      moved: false,
      startX: cx,
      startY: cy,
      startPanX: pan.x,
      startPanY: pan.y,
    };
  };

  const handlePointerMove = (e) => {
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    const basePt = clientToBaseSvg(cx, cy);
    if (basePt) setHoverCoord(svgToLatLng(basePt.x, basePt.y));

    if (!dragRef.current.active) return;
    const dx = cx - dragRef.current.startX;
    const dy = cy - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragRef.current.moved = true;

    if (dragRef.current.mode === 'pin' && canPin && basePt) {
      const coord = svgToLatLng(basePt.x, basePt.y);
      onUpdateDraftPin({ lat: coord.lat, lng: coord.lng, lotName: lotTitle });
    } else if (dragRef.current.mode === 'pan' && dragRef.current.moved) {
      setPan({ x: dragRef.current.startPanX + dx * 1.15, y: dragRef.current.startPanY + dy * 1.15 });
    }
  };

  const handlePointerUp = (e) => {
    if (!dragRef.current.active) return;
    const wasClick = !dragRef.current.moved && dragRef.current.mode === 'pan';
    dragRef.current.active = false;

    if (wasClick && canPin) {
      const cx = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
      const cy = e.changedTouches ? e.changedTouches[0].clientY : e.clientY;
      const basePt = clientToBaseSvg(cx, cy);
      if (basePt) {
        const coord = svgToLatLng(basePt.x, basePt.y);
        onUpdateDraftPin({ lat: coord.lat, lng: coord.lng, lotName: lotTitle });
      }
    }
  };

  const handleWheel = (e) => {
    e.preventDefault();
    setZoom((z) => Number(Math.max(1.0, Math.min(4.8, e.deltaY < 0 ? z * 1.18 : z / 1.18)).toFixed(2)));
  };

  const pinPos = latLngToSvg(pinnedLot.lat, pinnedLot.lng);
  const analysis = useMemo(
    () => analyzePhilippinePin(pinnedLot.lat, pinnedLot.lng, houseSqm),
    [pinnedLot.lat, pinnedLot.lng, houseSqm]
  );

  const invScale = 1 / zoom;
  const lotSize = Math.max(12, Math.sqrt(Number(houseSqm) || 185) * 0.9);

  return (
    <div className="space-y-5">
      {/* Header & 5 Philippine Quick-Fly Presets */}
      <div className="rounded-[24px] bg-white border border-slate-200/90 p-4 sm:p-5 shadow-sm space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono-code font-bold uppercase tracking-wider text-[#0EA5E9]">
                Philippines Archipelago Map (4.5°N–21.5°N • 116.5°E–127.0°E)
              </span>
              {canPin ? (
                <span className="px-2.5 py-0.5 rounded-full bg-[#D9F95F] text-[#0F172A] font-mono-code text-[10px] font-extrabold">
                  CLIENT PINNING ENABLED
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#111318] text-[#D9F95F] font-mono-code text-[10px] font-extrabold">
                  <LockIcon className="w-3 h-3" />
                  <span>Pinned by Client • Read-Only Site Telemetry</span>
                </span>
              )}
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 mt-1">
              {canPin
                ? 'Click Anywhere on the Philippine Islands or Drag the Pin to Place Your Build Lot'
                : 'Client Pinned Build Location & Philippine Logistics Telemetry'}
            </h2>
          </div>

          <span className="px-3 py-1.5 rounded-full bg-[#111318] text-[#D9F95F] font-mono-code text-xs font-bold self-start sm:self-auto">
            {formatLatLng(pinnedLot.lat, pinnedLot.lng)}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {PH_CITY_PRESETS.map((preset) => {
            const selected =
              Math.abs(pinnedLot.lat - preset.lat) < 0.25 && Math.abs(pinnedLot.lng - preset.lng) < 0.25;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => flyToPreset(preset)}
                className={`text-left p-3 rounded-2xl border transition-all ${
                  selected
                    ? 'bg-[#111318] text-white border-[#111318] shadow-sm'
                    : 'bg-[#F8FAFC] text-slate-800 border-slate-200/80 hover:border-[#0EA5E9]'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono-code">
                  <span className={selected ? 'text-[#D9F95F] font-bold' : 'text-[#0958A6] font-bold'}>
                    {canPin ? 'FLY & PIN' : 'INSPECT'}
                  </span>
                  <span className="opacity-70">{preset.lat.toFixed(1)}°N</span>
                </div>
                <div className="text-xs font-extrabold mt-0.5">{preset.city}</div>
                <div className={`text-[10px] truncate ${selected ? 'text-slate-300' : 'text-slate-500'}`}>
                  {preset.province}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Map + Telemetry Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 rounded-[24px] bg-[#07192E] border border-slate-800 shadow-lg overflow-hidden">
          <div className="px-4 py-3 bg-[#111318] text-white border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex bg-slate-900 p-1 rounded-full border border-slate-700">
              {[
                { id: 'satellite', label: 'Satellite Terrain' },
                { id: 'hybrid', label: 'Hybrid Roads + Cities' },
                { id: 'topo', label: 'Topographic Grid' },
              ].map((layer) => (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setMapLayer(layer.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                    mapLayer === layer.id ? 'bg-[#D9F95F] text-[#0F172A]' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {layer.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setZoom(1.08);
                  setPan({ x: 0, y: 0 });
                }}
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-mono-code font-bold text-[#D9F95F]"
              >
                Reset PH View
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1.0, Number((z / 1.25).toFixed(2))))}
                aria-label="Zoom out"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 font-mono-code font-bold text-sm"
              >
                -
              </button>
              <span className="px-1 font-mono-code text-[11px] text-slate-300">{zoom.toFixed(1)}x</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(4.8, Number((z * 1.25).toFixed(2))))}
                aria-label="Zoom in"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 font-mono-code font-bold text-sm"
              >
                +
              </button>
            </div>
          </div>

          <div
            onMouseDown={handlePointerDown}
            onMouseMove={handlePointerMove}
            onMouseUp={handlePointerUp}
            onMouseLeave={handlePointerUp}
            onTouchStart={handlePointerDown}
            onTouchMove={handlePointerMove}
            onTouchEnd={handlePointerUp}
            onWheel={handleWheel}
            className={`relative w-full h-[460px] sm:h-[520px] overflow-hidden select-none ${
              canPin ? 'cursor-crosshair' : 'cursor-grab'
            }`}
          >
            <svg ref={svgRef} viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full block">
              <defs>
                <radialGradient id="phOceanV5" cx="50%" cy="48%" r="65%">
                  <stop offset="0%" stopColor={mapLayer === 'topo' ? '#0C243C' : '#0B3359'} />
                  <stop offset="60%" stopColor={mapLayer === 'topo' ? '#081829' : '#07223E'} />
                  <stop offset="100%" stopColor="#041222" />
                </radialGradient>
                <linearGradient id="phLandV5" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={mapLayer === 'topo' ? '#1E3A2F' : '#2E6F40'} />
                  <stop offset="55%" stopColor={mapLayer === 'topo' ? '#162D24' : '#245834'} />
                  <stop offset="100%" stopColor={mapLayer === 'topo' ? '#10221B' : '#1B4328'} />
                </linearGradient>
              </defs>

              <rect width="800" height="1000" fill="url(#phOceanV5)" />

              <g transform={`translate(${400 + pan.x}, ${500 + pan.y}) scale(${zoom}) translate(-400, -500)`}>
                {/* Bathymetry & Coordinate Graticule */}
                {[6, 8, 10, 12, 14, 16, 18, 20].map((lat) => {
                  const p = latLngToSvg(lat, 116.5);
                  return (
                    <g key={`lat-${lat}`}>
                      <line
                        x1="20"
                        y1={p.y}
                        x2="780"
                        y2={p.y}
                        stroke="#38BDF8"
                        strokeOpacity={mapLayer === 'topo' ? '0.28' : '0.13'}
                        strokeWidth={0.8 * invScale}
                        strokeDasharray={`${4 * invScale} ${4 * invScale}`}
                      />
                      <text x="26" y={p.y - 4 * invScale} fill="#7DD3FC" fillOpacity="0.65" fontFamily="JetBrains Mono" fontSize={10 * invScale}>
                        {lat}°N
                      </text>
                    </g>
                  );
                })}
                {[118, 120, 122, 124, 126].map((lng) => {
                  const p = latLngToSvg(21.5, lng);
                  return (
                    <g key={`lng-${lng}`}>
                      <line
                        x1={p.x}
                        y1="20"
                        x2={p.x}
                        y2="980"
                        stroke="#38BDF8"
                        strokeOpacity={mapLayer === 'topo' ? '0.28' : '0.13'}
                        strokeWidth={0.8 * invScale}
                        strokeDasharray={`${4 * invScale} ${4 * invScale}`}
                      />
                      <text x={p.x + 4 * invScale} y="34" fill="#7DD3FC" fillOpacity="0.65" fontFamily="JetBrains Mono" fontSize={10 * invScale}>
                        {lng}°E
                      </text>
                    </g>
                  );
                })}

                {/* Philippine Island Landmasses */}
                {PH_ISLAND_SHAPES.map((island) => {
                  const pts = island.points
                    .map(([la, ln]) => {
                      const pt = latLngToSvg(la, ln);
                      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                    })
                    .join(' ');
                  return (
                    <polygon
                      key={island.id}
                      points={pts}
                      fill="url(#phLandV5)"
                      stroke={mapLayer === 'topo' ? '#D9F95F' : '#7DD3FC'}
                      strokeOpacity={mapLayer === 'topo' ? '0.7' : '0.88'}
                      strokeWidth={1.3 * invScale}
                      strokeLinejoin="round"
                    />
                  );
                })}

                {/* Pan-Philippine Maharlika Highway Corridor */}
                {mapLayer !== 'satellite' && (
                  <polyline
                    points={[
                      [18.2, 120.6], [16.4, 120.6], [14.6, 121.0], [13.6, 123.2],
                      [12.5, 124.5], [11.2, 125.0], [9.8, 125.5], [8.5, 124.7], [7.19, 125.46],
                    ]
                      .map(([la, ln]) => {
                        const p = latLngToSvg(la, ln);
                        return `${p.x},${p.y}`;
                      })
                      .join(' ')}
                    fill="none"
                    stroke="#FACC15"
                    strokeOpacity="0.72"
                    strokeWidth={1.6 * invScale}
                    strokeDasharray={`${5 * invScale} ${3 * invScale}`}
                  />
                )}

                {/* SiteSync Supply Hubs */}
                {SITESYNC_PH_DEPOTS.map((dep) => {
                  const pt = latLngToSvg(dep.lat, dep.lng);
                  return (
                    <g key={dep.id} transform={`translate(${pt.x}, ${pt.y}) scale(${invScale})`}>
                      <rect x="-5" y="-5" width="10" height="10" rx="2" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="1.5" />
                    </g>
                  );
                })}

                {/* Reference City Markers */}
                {PH_REFERENCE_CITIES.map((cityObj) => {
                  const pt = latLngToSvg(cityObj.lat, cityObj.lng);
                  return (
                    <g key={cityObj.id} transform={`translate(${pt.x}, ${pt.y}) scale(${invScale})`} className="pointer-events-none">
                      <circle r="3.4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
                      {mapLayer !== 'satellite' && (
                        <g transform="translate(7, -6)">
                          <rect x="-3" y="-8" width={cityObj.city.length * 6.3 + 8} height="14" rx="4" fill="rgba(15,23,42,0.78)" />
                          <text x="1" y="2" fill="#F8FAFC" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" fontWeight="700">
                            {cityObj.city}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* Client Build Lot Pin + Scaled Footprint Polygon */}
                <g
                  transform={`translate(${pinPos.x}, ${pinPos.y}) scale(${invScale})`}
                  onMouseDown={handlePinDragStart}
                  onTouchStart={handlePinDragStart}
                  style={{ cursor: canPin ? 'grab' : 'default' }}
                >
                  <rect
                    x={-lotSize}
                    y={-lotSize * 0.75}
                    width={lotSize * 2}
                    height={lotSize * 1.5}
                    fill="rgba(217, 249, 95, 0.24)"
                    stroke="#D9F95F"
                    strokeWidth="1.6"
                    strokeDasharray="4 2"
                    rx="3"
                  />
                  <circle r="24" fill="rgba(217, 249, 95, 0.22)">
                    <animate attributeName="r" values="12;32;12" dur="2.2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.7;0.1;0.7" dur="2.2s" repeatCount="indefinite" />
                  </circle>
                  <path
                    d="M 0 -38 C -11 -38 -19 -30 -19 -19 C -19 -7 0 0 0 0 C 0 0 19 -7 19 -19 C 19 -30 11 -38 0 -38 Z"
                    fill="#FF5F57"
                    stroke="#FFFFFF"
                    strokeWidth="2.2"
                  />
                  <circle cx="0" cy="-20" r="6" fill="#111318" />

                  <g transform="translate(22, -36)">
                    <rect x="0" y="0" width="174" height="38" rx="10" fill="rgba(17,19,24,0.94)" stroke="#D9F95F" strokeWidth="1.3" />
                    <text x="10" y="15" fill="#D9F95F" fontFamily="JetBrains Mono" fontSize="9.5" fontWeight="700">
                      {canPin ? 'CLIENT BUILD PIN' : 'LOCKED CLIENT PIN'}
                    </text>
                    <text x="10" y="28" fill="#FFFFFF" fontFamily="JetBrains Mono" fontSize="9.5">
                      {formatLatLng(pinnedLot.lat, pinnedLot.lng)}
                    </text>
                  </g>
                </g>
              </g>
            </svg>

            <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
              <div className="px-3 py-1.5 rounded-full bg-[#111318]/90 border border-white/15 text-[10px] font-mono-code text-slate-200 flex items-center gap-3">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
                  <span>Pinned Lot ({houseSqm} sqm)</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#0EA5E9]" />
                  <span>Supply Depot</span>
                </span>
              </div>
              <div className="px-3 py-1.5 rounded-full bg-[#111318]/90 border border-white/15 text-[10px] font-mono-code text-[#D9F95F]">
                {hoverCoord
                  ? `Cursor: ${formatLatLng(hoverCoord.lat, hoverCoord.lng)}`
                  : canPin
                    ? 'Click any island or drag pin • Scroll to zoom'
                    : 'Read-only map inspection'}
              </div>
            </div>
          </div>

          {canPin && (
            <div className="p-4 bg-[#F8FAFC] border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5">
              <div className="flex-1">
                <label className="block text-[10px] font-mono-code font-bold uppercase text-slate-500 mb-1">
                  Client Lot Title / Subdivision &amp; Barangay
                </label>
                <input
                  type="text"
                  value={lotTitle}
                  onChange={(e) => {
                    setLotTitle(e.target.value);
                    onUpdateDraftPin({ lat: pinnedLot.lat, lng: pinnedLot.lng, lotName: e.target.value });
                  }}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-900"
                />
              </div>
              <button
                type="button"
                onClick={() => onSavePin({ lat: pinnedLot.lat, lng: pinnedLot.lng, lotName: lotTitle })}
                className="px-4 py-2.5 rounded-full bg-[#111318] hover:bg-slate-800 text-white text-xs font-extrabold transition-colors"
              >
                Save Pinned Lot
              </button>
              <button
                type="button"
                onClick={() =>
                  onAttachPinToChat({ lat: pinnedLot.lat, lng: pinnedLot.lng, lotName: lotTitle, analysis })
                }
                className="px-4 py-2.5 rounded-full bg-[#D9F95F] hover:bg-[#CEF441] text-[#0F172A] text-xs font-extrabold transition-colors"
              >
                Attach Pinned Lot to Chat
              </button>
            </div>
          )}
        </div>

        {/* Right 4 Columns: Live Philippine Telemetry */}
        <aside className="lg:col-span-4 rounded-[24px] bg-white border border-slate-200/90 p-5 shadow-sm space-y-4">
          <div>
            <span className="text-[11px] font-mono-code font-bold uppercase tracking-wider text-[#0EA5E9]">
              Philippine Site &amp; Depot Telemetry
            </span>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">Pinned Build Lot Summary</h3>
          </div>

          <div className="p-4 rounded-2xl bg-[#111318] text-white space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono-code uppercase text-[#D9F95F]">Active Coordinates</span>
              <span className="text-[10px] font-mono-code text-slate-400">{analysis.seismicZone}</span>
            </div>
            <div className="text-sm font-extrabold leading-snug">{lotTitle}</div>
            <div className="text-xs font-mono-code text-sky-300">{formatLatLng(pinnedLot.lat, pinnedLot.lng)}</div>
            <div className="text-[11px] text-slate-300 pt-1">{analysis.locationLabel}</div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
              <div className="text-[10px] font-mono-code uppercase text-slate-400">Nearest SiteSync Supply Depot</div>
              <div className="font-extrabold text-slate-900 mt-0.5">{analysis.nearestDepot}</div>
              <div className="mt-2 pt-2 border-t border-slate-200/80 flex items-center justify-between font-mono-code text-[11px]">
                <span className="text-slate-600">Route: {analysis.routeKm} km</span>
                <span className="font-bold text-[#0958A6]">Freight: {formatPeso(analysis.freightCost)}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
              <div className="text-[10px] font-mono-code uppercase text-slate-400">Estimated Freight Lead Time</div>
              <div className="font-extrabold text-slate-900 mt-0.5">{analysis.leadTime}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Sized for {houseSqm} sqm gross floor area material dispatch
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
              <div className="text-[10px] font-mono-code uppercase text-slate-400">Soil &amp; Seismic Advisory</div>
              <div className="font-bold text-slate-900 mt-0.5">{analysis.soilAdvisory}</div>
            </div>
          </div>

          {canPin ? (
            <button
              type="button"
              onClick={() =>
                onAttachPinToChat({ lat: pinnedLot.lat, lng: pinnedLot.lng, lotName: lotTitle, analysis })
              }
              className="w-full py-3 px-4 rounded-full bg-[#111318] hover:bg-[#0958A6] text-white text-xs font-extrabold transition-colors"
            >
              Attach Pinned Lot to Chat
            </button>
          ) : (
            <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 text-[11px] font-semibold text-[#0958A6] flex items-center gap-2">
              <LockIcon className="w-4 h-4 shrink-0" />
              <span>Pinned by Client ({pinnedLot.pinnedBy}). Coordinates are read-only for firm staff.</span>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// 10. MAIN SITESYNC APPLICATION
// ----------------------------------------------------------------------------
export default function App() {
  // Users & Session State (Safely Persisted)
  const [users, setUsers] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.USERS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return SEEDED_USERS;
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  });

  // macOS/iOS Auth Subwindow State
  const [authOpen, setAuthOpen] = useState(false);
  const [authClosing, setAuthClosing] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [loginEmail, setLoginEmail] = useState('client@sitesync.ph');
  const [loginPassword, setLoginPassword] = useState('password123');
  const [authError, setAuthError] = useState('');

  // Sign Up Form State
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupRole, setSignupRole] = useState('client');
  const [signupLicense, setSignupLicense] = useState('');
  const [signupSpecialty, setSignupSpecialty] = useState('');

  // Client Tabs: 'walkthrough' | 'studio' | 'map' | 'specialists'
  const [clientTab, setClientTab] = useState('walkthrough');

  // Editable House Template State
  const [houseConfig, setHouseConfig] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TEMPLATE);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    const tpl = HOUSE_TEMPLATES[0];
    return {
      templateId: tpl.id,
      customTitle: tpl.name,
      sqm: tpl.baseSqm,
      storeys: tpl.defaultStoreys,
      roof: tpl.defaultRoof,
      structure: tpl.defaultStructure,
      cladding: tpl.defaultCladding,
      addons: { ...tpl.defaultAddons },
    };
  });

  const boqEstimate = useMemo(() => calculateBoqEstimate(houseConfig), [houseConfig]);
  const [proposedOffer, setProposedOffer] = useState(() =>
    Math.round(calculateBoqEstimate(houseConfig).grandTotal * 0.95)
  );

  // Client-Pinned Philippines Build Lot State
  const [pinnedLot, setPinnedLot] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.LOT_PIN);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    const def = PH_CITY_PRESETS[0];
    return {
      lat: def.lat,
      lng: def.lng,
      lotName: def.lotDefault,
      pinnedBy: 'Rafael Mendoza',
      confirmedAt: 'Today, 09:15 AM',
    };
  });

  // Floating Chat Subpanel & Bottom-Right Toast Notifications
  const [chatSubpanelOpen, setChatSubpanelOpen] = useState(false);
  const [chatRecipientId, setChatRecipientId] = useState('usr-eng-01');
  const [chatDraft, setChatDraft] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(1);
  const [incomingToasts, setIncomingToasts] = useState([]);
  const [systemNotices, setSystemNotices] = useState([]);

  const [threads, setThreads] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.THREADS);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {
      'usr-client-01__usr-eng-01': [
        {
          id: 'msg-seed-1',
          senderId: 'usr-eng-01',
          senderName: 'Engr. Mateo Reyes, CE',
          senderRole: 'engineer',
          type: 'text',
          text: 'Welcome to SiteSync! Explore your 3D house walkthrough, customize your template BOQ, or pin your Philippine build lot, then send it here to negotiate.',
          time: '09:30 AM',
        },
      ],
    };
  });

  // Engineer Requisitions & Warehouse Inventory
  const [inventory, setInventory] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.INVENTORY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return INITIAL_INVENTORY;
  });

  const [requisitions, setRequisitions] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.REQUISITIONS);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return INITIAL_REQUISITIONS;
  });

  const [reqMaterialId, setReqMaterialId] = useState('INV-01');
  const [reqQty, setReqQty] = useState(250);
  const subpanelEndRef = useRef(null);

  // Sync states to localStorage safely
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users)); } catch (_) {}
  }, [users]);

  useEffect(() => {
    try {
      if (currentUser) localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(currentUser));
      else localStorage.removeItem(STORAGE_KEYS.SESSION);
    } catch (_) {}
  }, [currentUser]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.TEMPLATE, JSON.stringify(houseConfig)); } catch (_) {}
  }, [houseConfig]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.LOT_PIN, JSON.stringify(pinnedLot)); } catch (_) {}
  }, [pinnedLot]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.THREADS, JSON.stringify(threads)); } catch (_) {}
  }, [threads]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inventory)); } catch (_) {}
  }, [inventory]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.REQUISITIONS, JSON.stringify(requisitions)); } catch (_) {}
  }, [requisitions]);

  // Inject Plus Jakarta Sans & JetBrains Mono Google Fonts
  useEffect(() => {
    const id = 'sitesync-fonts-v5';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  // ESC closes auth modal or chat subpanel
  const closeAuthWindow = useCallback(() => {
    setAuthClosing(true);
    setTimeout(() => {
      setAuthOpen(false);
      setAuthClosing(false);
    }, 220);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (authOpen) closeAuthWindow();
        else if (chatSubpanelOpen) setChatSubpanelOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [authOpen, chatSubpanelOpen, closeAuthWindow]);

  const specialistsList = useMemo(
    () => users.filter((u) => u.role === 'engineer' || u.role === 'architect'),
    [users]
  );

  const chatContacts = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'client') return specialistsList;
    return users.filter((u) => u.id !== currentUser.id);
  }, [currentUser, specialistsList, users]);

  useEffect(() => {
    if (!currentUser || chatContacts.length === 0) return;
    if (!chatContacts.some((c) => c.id === chatRecipientId)) {
      setChatRecipientId(chatContacts[0].id);
    }
  }, [currentUser, chatContacts, chatRecipientId]);

  const activeRecipient = useMemo(
    () => chatContacts.find((c) => c.id === chatRecipientId) || chatContacts[0] || SEEDED_USERS[1],
    [chatContacts, chatRecipientId]
  );

  const getThreadKey = (a, b) => [a, b].sort().join('__');
  const currentThreadKey = currentUser
    ? getThreadKey(currentUser.id, activeRecipient.id)
    : 'usr-client-01__usr-eng-01';
  const currentThreadMessages = threads[currentThreadKey] || [];

  useEffect(() => {
    if (chatSubpanelOpen) {
      subpanelEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [currentThreadMessages.length, chatSubpanelOpen]);

  // Notices & Incoming Bottom-Right Message Toasts
  const pushSystemNotice = (text) => {
    const id = `sys-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setSystemNotices((prev) => [...prev.slice(-2), { id, text }]);
    setTimeout(() => {
      setSystemNotices((prev) => prev.filter((n) => n.id !== id));
    }, 3600);
  };

  const triggerIncomingMessageToast = (msgObj, recipientIdToOpen) => {
    const toastId = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setIncomingToasts((prev) => [
      ...prev.slice(-2),
      {
        id: toastId,
        senderName: msgObj.senderName,
        senderRole: msgObj.senderRole,
        text: msgObj.text,
        time: msgObj.time,
        recipientIdToOpen,
      },
    ]);
    if (!chatSubpanelOpen) setUnreadCount((c) => c + 1);
    setTimeout(() => {
      setIncomingToasts((prev) => prev.filter((t) => t.id !== toastId));
    }, 6500);
  };

  const dismissIncomingToast = (id) => {
    setIncomingToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const openChatFromToast = (toast) => {
    dismissIncomingToast(toast.id);
    if (toast.recipientIdToOpen) setChatRecipientId(toast.recipientIdToOpen);
    setUnreadCount(0);
    setChatSubpanelOpen(true);
  };

  // Auth Actions
  const openAuthWindow = (mode = 'login') => {
    setAuthMode(mode);
    setAuthError('');
    setAuthClosing(false);
    setAuthOpen(true);
  };

  const handleDemoAutofill = (roleKey) => {
    const found = users.find((u) => u.role === roleKey);
    if (!found) return;
    setAuthMode('login');
    setLoginEmail(found.email);
    setLoginPassword(found.password);
    setAuthError('');
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const matched = users.find(
      (u) => u.email.toLowerCase() === loginEmail.trim().toLowerCase() && u.password === loginPassword
    );
    if (!matched) {
      setAuthError('Invalid email or password. Use a 1-tap demo role pill or create a new account.');
      return;
    }
    setCurrentUser(matched);
    closeAuthWindow();
    pushSystemNotice(`Signed in as ${matched.name} (${ROLE_META[matched.role].shortLabel}).`);
  };

  const handleSignupSubmit = (e) => {
    e.preventDefault();
    if (!signupName.trim() || !signupEmail.trim() || signupPassword.length < 6) {
      setAuthError('Provide your full name, valid email, and a password of at least 6 characters.');
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === signupEmail.trim().toLowerCase())) {
      setAuthError('An account with this email already exists. Switch to Sign In.');
      return;
    }

    const prefix =
      signupRole === 'engineer'
        ? 'SS-ENG'
        : signupRole === 'architect'
          ? 'SS-ARC'
          : signupRole === 'admin'
            ? 'SS-ADM'
            : 'CLIENT';
    const firmId = `${prefix}-${Math.floor(300 + Math.random() * 699)}`;

    const newUser = {
      id: `usr-${Date.now()}`,
      name: signupName.trim(),
      email: signupEmail.trim().toLowerCase(),
      password: signupPassword,
      role: signupRole,
      firmId,
      license:
        signupLicense.trim() ||
        (signupRole === 'engineer'
          ? 'PRC Civil Eng. (Firm Verified)'
          : signupRole === 'architect'
            ? 'PRC Architect (Firm Verified)'
            : signupRole === 'admin'
              ? 'Firm Operations'
              : 'Verified Lot Owner'),
      specialty:
        signupSpecialty.trim() ||
        (signupRole === 'engineer'
          ? 'Structural Concrete & Site BOQ Control'
          : signupRole === 'architect'
            ? 'Residential Architecture & Spatial BIM'
            : 'Verified SiteSync Member'),
      experience: '5 yrs',
      rating: '5.0',
      activeProjects: 1,
      rateLabel:
        signupRole === 'engineer'
          ? '₱2,600 / consult'
          : signupRole === 'architect'
            ? '₱3,000 / consult'
            : 'Verified Member',
    };

    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    closeAuthWindow();
    pushSystemNotice(`Registered ${newUser.name} under SiteSync Firm (${newUser.firmId}).`);
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    setChatSubpanelOpen(false);
    pushSystemNotice('Signed out securely. Returned to gatekept landing page.');
  };

  // Messaging, Negotiation & Quote Card Actions
  const appendMessage = (tKey, msg) => {
    setThreads((prev) => ({
      ...prev,
      [tKey]: [...(prev[tKey] || []), msg],
    }));
  };

  const simulatePeerReply = (recipient, tKey, context = '') => {
    if (!currentUser) return;
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const lower = context.toLowerCase();
      let replyText = `Noted on "${houseConfig.customTitle}". Reviewing the Philippine BOQ and structural requirements now.`;

      if (lower.includes('lot') || lower.includes('pin')) {
        const info = analyzePhilippinePin(pinnedLot.lat, pinnedLot.lng, houseConfig.sqm);
        replyText = `Pinned lot confirmed at ${pinnedLot.lotName} (${formatLatLng(pinnedLot.lat, pinnedLot.lng)}). Freight from ${info.nearestDepot} (${info.routeKm} km, ${info.leadTime}) is ready.`;
      } else if (lower.includes('quote') || lower.includes('offer') || lower.includes('3d')) {
        const counterVal = Math.round((boqEstimate.grandTotal + Number(proposedOffer)) / 2);
        replyText = `Reviewed your ${houseConfig.sqm} sqm specs & ${formatPeso(proposedOffer)} offer. We can meet in the middle at ${formatPeso(counterVal)} with SteelAsia Grade 60 rebar and Holcim bulk pricing.`;
      }

      const replyMsg = {
        id: `reply-${Date.now()}`,
        senderId: recipient.id,
        senderName: recipient.name,
        senderRole: recipient.role,
        type: 'text',
        text: replyText,
        time: now,
      };
      appendMessage(tKey, replyMsg);
      triggerIncomingMessageToast(replyMsg, recipient.id);
    }, 900);
  };

  const handleSendChatText = (e) => {
    e.preventDefault();
    const clean = chatDraft.trim();
    if (!clean || !currentUser || !activeRecipient) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const tKey = getThreadKey(currentUser.id, activeRecipient.id);

    appendMessage(tKey, {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      type: 'text',
      text: clean,
      time: now,
    });
    setChatDraft('');
    simulatePeerReply(activeRecipient, tKey, clean);
  };

  const handleQuoteCardAction = (msgId, statusLabel) => {
    setThreads((prev) => {
      const list = prev[currentThreadKey] || [];
      return {
        ...prev,
        [currentThreadKey]: list.map((m) =>
          m.id === msgId && m.quote ? { ...m, quote: { ...m.quote, status: statusLabel } } : m
        ),
      };
    });
    pushSystemNotice(`Quote status updated to "${statusLabel}".`);
  };

  const handlePresentTemplateOffer = (target = activeRecipient) => {
    if (!currentUser || !target) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const tKey = getThreadKey(currentUser.id, target.id);
    const structObj = STRUCTURAL_GRADES.find((s) => s.id === houseConfig.structure) || STRUCTURAL_GRADES[1];
    const roofObj = ROOF_PROFILES.find((r) => r.id === houseConfig.roof) || ROOF_PROFILES[0];

    appendMessage(tKey, {
      id: `tpl-${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      type: 'template_quote',
      quote: {
        title: houseConfig.customTitle,
        sqm: houseConfig.sqm,
        storeys: houseConfig.storeys,
        structure: structObj.name,
        roof: roofObj.label,
        boqTotal: boqEstimate.grandTotal,
        offerTotal: Number(proposedOffer) || boqEstimate.grandTotal,
        status: 'Pending Review',
      },
      text: `Presented edited house template "${houseConfig.customTitle}" (${houseConfig.sqm} sqm, ${houseConfig.storeys} storeys) with offer ${formatPeso(proposedOffer)}.`,
      time: now,
    });

    setChatRecipientId(target.id);
    setUnreadCount(0);
    setChatSubpanelOpen(true);
    pushSystemNotice(`Template quote sent to ${target.name}.`);
    simulatePeerReply(target, tKey, 'quote offer');
  };

  const handleSend3dModelToChat = ({ buildProgress, milestoneLabel, inspectionLabel }) => {
    const target = activeRecipient || specialistsList[0];
    if (!currentUser || !target) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const tKey = getThreadKey(currentUser.id, target.id);

    appendMessage(tKey, {
      id: `bim3d-${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      type: 'bim_3d_spec',
      bimSpec: {
        title: houseConfig.customTitle,
        sqm: houseConfig.sqm,
        storeys: houseConfig.storeys,
        buildProgress,
        milestoneLabel,
        inspectionLabel,
        boqTotal: boqEstimate.grandTotal,
        offerTotal: Number(proposedOffer) || boqEstimate.grandTotal,
        lotName: pinnedLot.lotName,
        coords: formatLatLng(pinnedLot.lat, pinnedLot.lng),
      },
      text: `Shared 3D BIM Walkthrough (${buildProgress}% • ${inspectionLabel}) for "${houseConfig.customTitle}" at ${pinnedLot.lotName}.`,
      time: now,
    });

    setChatRecipientId(target.id);
    setUnreadCount(0);
    setChatSubpanelOpen(true);
    pushSystemNotice(`3D Model & Specs sent to ${target.name}.`);
    simulatePeerReply(target, tKey, '3d quote');
  };

  // Client-Exclusive Philippines Map Pin Actions
  const handleUpdateDraftPin = ({ lat, lng, lotName }) => {
    if (!currentUser || currentUser.role !== 'client') return;
    setPinnedLot((prev) => ({
      ...prev,
      lat,
      lng,
      lotName: lotName !== undefined ? lotName : prev.lotName,
      pinnedBy: currentUser.name,
    }));
  };

  const handleSavePin = ({ lat, lng, lotName }) => {
    if (!currentUser || currentUser.role !== 'client') return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setPinnedLot({
      lat,
      lng,
      lotName,
      pinnedBy: currentUser.name,
      confirmedAt: `Today, ${now}`,
    });
    pushSystemNotice(`Saved build lot pin "${lotName}" (${formatLatLng(lat, lng)}).`);
  };

  const handleAttachPinToChat = ({ lat, lng, lotName, analysis }) => {
    if (!currentUser || currentUser.role !== 'client') return;
    handleSavePin({ lat, lng, lotName });
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const target = activeRecipient || specialistsList[0];
    const tKey = getThreadKey(currentUser.id, target.id);

    appendMessage(tKey, {
      id: `pin-${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: 'client',
      type: 'pinned_lot',
      pinData: {
        lotName,
        lat,
        lng,
        nearestDepot: analysis.nearestDepot,
        routeKm: analysis.routeKm,
        leadTime: analysis.leadTime,
        freightCost: analysis.freightCost,
      },
      text: `Attached pinned build lot: ${lotName} (${formatLatLng(lat, lng)}) • ${analysis.nearestDepot} (${analysis.routeKm} km).`,
      time: now,
    });

    setChatRecipientId(target.id);
    setUnreadCount(0);
    setChatSubpanelOpen(true);
    simulatePeerReply(target, tKey, 'pinned lot');
  };

  // Engineer Requisition & Firm Admin Actions
  const handleCreateRequisition = (e) => {
    e.preventDefault();
    if (!currentUser) return;
    const item = inventory.find((i) => i.id === reqMaterialId) || inventory[0];
    const qtyNum = Math.max(1, Number(reqQty) || 50);
    const newReq = {
      id: `REQ-2026-${Math.floor(10 + Math.random() * 89)}`,
      engineerName: currentUser.name,
      firmId: currentUser.firmId,
      materialName: item.name,
      qty: qtyNum,
      unit: item.unit,
      destination: pinnedLot.lotName,
      estimatedCost: qtyNum * item.unitCost,
      status: 'Pending',
      createdAt: `Today, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
    };
    setRequisitions((prev) => [newReq, ...prev]);
    pushSystemNotice(`Material requisition ${newReq.id} submitted to Firm Admin.`);
  };

  const handleApproveRequisition = (reqId) => {
    setRequisitions((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status: 'Approved & Dispatched' } : r))
    );
    pushSystemNotice(`Requisition ${reqId} approved for dispatch.`);
  };

  const handleRestockInventory = (invId) => {
    setInventory((prev) =>
      prev.map((item) => (item.id === invId ? { ...item, stock: item.stock + 600 } : item))
    );
    pushSystemNotice('Warehouse inventory replenished (+600 units).');
  };

  // ==========================================================================
  // RENDER APPLICATION
  // ==========================================================================
  return (
    <div
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
      className="min-h-screen bg-white text-slate-900 antialiased selection:bg-[#D9F95F] selection:text-[#0F172A]"
    >
      <style>{`
        .font-mono-code { font-family: 'JetBrains Mono', monospace; }
        @keyframes macSpringIn {
          0% { opacity: 0; transform: scale(0.92) translateY(16px); }
          70% { opacity: 1; transform: scale(1.01) translateY(-2px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes macSpringOut {
          0% { opacity: 1; transform: scale(1) translateY(0); }
          100% { opacity: 0; transform: scale(0.94) translateY(12px); }
        }
        @keyframes toastSlideUp {
          0% { opacity: 0; transform: translateY(18px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .mac-window-enter { animation: macSpringIn 0.34s cubic-bezier(0.22, 1.28, 0.36, 1) forwards; }
        .mac-window-exit { animation: macSpringOut 0.22s cubic-bezier(0.4, 0, 1, 1) forwards; }
        .toast-slide-in { animation: toastSlideUp 0.28s cubic-bezier(0.22, 1.28, 0.36, 1) forwards; }
        @media (prefers-reduced-motion: reduce) {
          .mac-window-enter, .mac-window-exit, .toast-slide-in { animation: none !important; }
        }
      `}</style>

      {/* ====================================================================
          FEATURE 1: GATEKEPT EDITORIAL-SAAS LANDING PAGE (LOGGED OUT)
          ==================================================================== */}
      {!currentUser && (
        <div className="bg-white">
          <div className="p-3 sm:p-5 lg:p-6">
            <section
              style={{
                background: 'linear-gradient(180deg, #0958A6 0%, #2484D6 48%, #79C0F7 78%, #E6F4FE 100%)',
              }}
              className="relative rounded-[28px] overflow-hidden text-white shadow-xl"
            >
              {/* Layered Radial-Gradient Clouds */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%]"
                style={{
                  background: `
                    radial-gradient(ellipse 36% 26% at 14% 76%, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0) 72%),
                    radial-gradient(ellipse 42% 30% at 38% 84%, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0) 75%),
                    radial-gradient(ellipse 44% 28% at 66% 80%, rgba(255,255,255,0.90) 0%, rgba(255,255,255,0) 74%),
                    radial-gradient(ellipse 38% 26% at 88% 74%, rgba(255,255,255,0.86) 0%, rgba(255,255,255,0) 72%),
                    linear-gradient(180deg, rgba(255,255,255,0) 25%, rgba(255,255,255,0.72) 88%, rgba(255,255,255,0.96) 100%)
                  `,
                }}
              />

              {/* Top Navigation */}
              <nav className="relative z-20 max-w-7xl mx-auto px-5 sm:px-8 pt-5 sm:pt-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-white">
                    <CubeIcon className="w-4 h-4" />
                  </div>
                  <span className="font-extrabold text-lg tracking-tight text-white">SiteSync</span>
                </div>

                <div className="hidden md:flex items-center gap-7 text-[11px] font-bold tracking-[0.14em] text-white/90">
                  <a href="#hero-top" className="hover:text-[#D9F95F] transition-colors">HOME</a>
                  <a href="#about-sitesync" className="hover:text-[#D9F95F] transition-colors">PLATFORM</a>
                  <a href="#bento-metrics" className="hover:text-[#D9F95F] transition-colors">METRICS</a>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openAuthWindow('login')}
                    className="px-3.5 sm:px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-[11px] font-bold tracking-wider uppercase text-white transition-all"
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthWindow('signup')}
                    className="hidden sm:inline-flex px-4 py-2 rounded-full bg-[#111318]/65 hover:bg-[#111318] border border-white/20 text-[11px] font-bold tracking-wider uppercase text-white transition-all"
                  >
                    Create Account
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthWindow('signup')}
                    className="px-4 sm:px-5 py-2 rounded-full bg-[#D9F95F] hover:bg-[#CEF441] text-[#0F172A] text-[11px] font-extrabold tracking-wider uppercase shadow-md transition-all"
                  >
                    Get Started
                  </button>
                </div>
              </nav>

              {/* Hero Display Headline & Dual CTAs */}
              <div id="hero-top" className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-8 text-center">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[11px] font-mono-code font-semibold tracking-wider uppercase text-white mb-5">
                  <span className="w-2 h-2 rounded-full bg-[#D9F95F]" />
                  Philippine Construction BIM, 3D Walkthrough &amp; Supply OS
                </div>

                <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] text-white drop-shadow-sm">
                  Building the future of
                  <br />
                  site and supply sync
                </h1>

                <p className="mt-4 sm:mt-5 text-sm sm:text-base lg:text-lg text-white/90 max-w-2xl mx-auto leading-relaxed font-medium">
                  Sign in to walk through live 3D house simulations, inspect water and electric MEP lines, pin your Philippine build lot, and negotiate BOQ quotes with licensed firm engineers.
                </p>

                <div className="mt-7 sm:mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                  <button
                    type="button"
                    onClick={() => openAuthWindow('login')}
                    className="px-6 py-3.5 rounded-full bg-[#094C8F]/75 hover:bg-[#094C8F] backdrop-blur-md border border-white/25 text-white text-xs font-extrabold tracking-widest uppercase transition-all"
                  >
                    Log In
                  </button>

                  <button
                    type="button"
                    onClick={() => openAuthWindow('signup')}
                    className="pl-6 pr-2.5 py-2 rounded-full bg-[#D9F95F] hover:bg-[#CEF441] text-[#0F172A] text-xs font-extrabold tracking-widest uppercase shadow-lg flex items-center gap-3 transition-all group"
                  >
                    <span>Get Started</span>
                    <span className="w-8 h-8 rounded-full bg-[#111318] text-white flex items-center justify-center group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
                        <path d="M7 17L17 7M7 7h10v10" />
                      </svg>
                    </span>
                  </button>
                </div>
              </div>

              {/* Curved 7-Card 3D Perspective Telemetry Fan */}
              <div className="relative z-10 max-w-[1280px] mx-auto px-3 sm:px-6 pt-2 pb-10 sm:pb-12">
                <div
                  style={{ perspective: '1200px' }}
                  className="flex items-center justify-start lg:justify-center gap-3 sm:gap-3.5 overflow-x-auto lg:overflow-visible pb-4 pt-2 px-2"
                >
                  {/* Card 1 */}
                  <div
                    onClick={() => openAuthWindow('login')}
                    style={{ transform: 'rotateY(22deg) translateY(16px)' }}
                    className="cursor-pointer shrink-0 w-40 sm:w-44 h-48 rounded-2xl bg-white/95 backdrop-blur-md text-slate-900 p-4 shadow-xl border border-white flex flex-col justify-between hover:-translate-y-1 transition-transform"
                  >
                    <div>
                      <div className="text-[11px] font-bold text-slate-800 leading-tight">
                        Material Burn
                        <br />
                        Efficiency
                      </div>
                      <span className="mt-1.5 inline-block px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-mono-code text-[10px] font-bold">
                        14% less waste
                      </span>
                    </div>
                    <svg viewBox="0 0 120 55" className="w-full h-14">
                      <path d="M 4 44 Q 28 38, 46 28 T 84 18 T 116 8" fill="none" stroke="#0EA5E9" strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                  </div>

                  {/* Card 2 */}
                  <div
                    onClick={() => openAuthWindow('login')}
                    style={{ transform: 'rotateY(14deg) translateY(7px)' }}
                    className="cursor-pointer shrink-0 w-44 sm:w-48 h-48 rounded-2xl bg-white/95 backdrop-blur-md text-slate-900 p-4 shadow-xl border border-white flex flex-col justify-between hover:-translate-y-1 transition-transform"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <div className="text-[9px] font-mono-code text-slate-400">BOQ ESTIMATE</div>
                        <div className="text-xs font-extrabold text-slate-900">₱5.24M</div>
                      </div>
                      <div>
                        <div className="text-[9px] font-mono-code text-slate-400">CLIENT OFFER</div>
                        <div className="text-xs font-extrabold text-[#0958A6]">₱4.98M</div>
                      </div>
                    </div>
                    <div className="space-y-2 text-[10px]">
                      <div>
                        <div className="flex justify-between font-semibold text-slate-600 mb-0.5">
                          <span>Holcim Cement</span>
                          <span className="font-mono-code">82%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full w-[82%] bg-emerald-500 rounded-full" />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between font-semibold text-slate-600 mb-0.5">
                          <span>SteelAsia Rebar</span>
                          <span className="font-mono-code">68%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full w-[68%] bg-[#0EA5E9] rounded-full" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card 3 */}
                  <div
                    onClick={() => openAuthWindow('login')}
                    style={{ transform: 'rotateY(7deg) translateY(2px)' }}
                    className="cursor-pointer shrink-0 w-44 sm:w-48 h-48 rounded-2xl bg-gradient-to-b from-[#0E7490] to-[#111318] text-white p-4 shadow-xl border border-white/40 flex flex-col justify-between hover:-translate-y-1 transition-transform"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-full bg-white/15 text-[9px] font-mono-code">PH LOT PIN</span>
                      <span className="text-[10px] font-mono-code font-bold text-[#D9F95F]">GPS LOCKED</span>
                    </div>
                    <div className="rounded-xl bg-white text-slate-900 p-2.5">
                      <div className="text-[9px] font-mono-code text-slate-400">ARCHIPELAGO MAP</div>
                      <div className="text-xs font-extrabold">Manila, Cebu &amp; Davao</div>
                    </div>
                  </div>

                  {/* Card 4 (Focal Center) */}
                  <div
                    onClick={() => openAuthWindow('login')}
                    style={{ transform: 'translateY(-4px)' }}
                    className="cursor-pointer shrink-0 w-48 sm:w-52 h-52 rounded-2xl bg-white text-slate-900 p-4 shadow-2xl border-2 border-white flex flex-col justify-between hover:scale-[1.03] transition-transform"
                  >
                    <div className="flex items-start justify-between gap-1">
                      <div className="text-xs font-extrabold text-slate-900 leading-snug">
                        3D Walkthrough
                        <br />
                        &amp; MEP X-Ray
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-sky-50 text-[#0958A6] font-mono-code text-[10px] font-bold shrink-0">
                        Gatekept
                      </span>
                    </div>
                    <div className="my-1 rounded-xl bg-sky-50/90 border border-sky-100 p-2 flex items-center justify-center">
                      <svg className="w-32 h-20" viewBox="0 0 140 85" fill="none">
                        <polygon points="70,10 124,34 70,56 16,34" fill="#38BDF8" fillOpacity="0.28" stroke="#0958A6" strokeWidth="1.6" />
                        <polygon points="16,34 70,56 70,78 16,56" fill="#E0F2FE" stroke="#0958A6" strokeWidth="1.6" />
                        <polygon points="124,34 70,56 70,78 124,56" fill="#BAE6FD" stroke="#0958A6" strokeWidth="1.6" />
                        <polygon points="44,23 94,45 94,58 44,36" fill="#D9F95F" fillOpacity="0.72" stroke="#111318" strokeWidth="1.2" />
                      </svg>
                    </div>
                    <div className="text-[10px] font-mono-code text-[#0958A6] font-semibold flex items-center justify-between">
                      <span>Member Workspace</span>
                      <span>Log In</span>
                    </div>
                  </div>

                  {/* Card 5 */}
                  <div
                    onClick={() => openAuthWindow('login')}
                    style={{ transform: 'rotateY(-7deg) translateY(2px)' }}
                    className="cursor-pointer shrink-0 w-44 sm:w-48 h-48 rounded-2xl bg-[#111318] text-white p-4 shadow-xl border border-slate-800 flex flex-col justify-between hover:-translate-y-1 transition-transform"
                  >
                    <p className="text-xs font-bold leading-relaxed text-slate-200">
                      Precision combining <span className="text-white font-extrabold">3D BIM, Water/Electric MEP,</span> and{' '}
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-[#D9F95F] text-[#111318] text-[9px] font-extrabold">
                        BOQ
                      </span>{' '}
                      sync
                    </p>
                    <div className="text-[10px] font-mono-code text-slate-400">SITESYNC OS</div>
                  </div>

                  {/* Card 6 */}
                  <div
                    onClick={() => openAuthWindow('signup')}
                    style={{ transform: 'rotateY(-14deg) translateY(7px)' }}
                    className="cursor-pointer shrink-0 w-44 sm:w-48 h-48 rounded-2xl bg-gradient-to-b from-[#0958A6] to-[#60B6F7] text-white p-4 shadow-xl border border-white/50 flex flex-col items-center justify-center text-center gap-2.5 hover:-translate-y-1 transition-transform"
                  >
                    <div className="w-10 h-10 rounded-full bg-white text-[#0958A6] flex items-center justify-center shadow">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </div>
                    <div className="text-xs font-extrabold leading-snug">Register Firm Role</div>
                    <div className="text-[10px] text-white/90 font-medium">Client, Engineer or Architect</div>
                  </div>

                  {/* Card 7 */}
                  <div
                    onClick={() => openAuthWindow('login')}
                    style={{ transform: 'rotateY(-22deg) translateY(16px)' }}
                    className="cursor-pointer shrink-0 w-40 sm:w-44 h-48 rounded-2xl bg-white/95 backdrop-blur-md text-slate-900 p-4 shadow-xl border border-white flex flex-col justify-between hover:-translate-y-1 transition-transform"
                  >
                    <div>
                      <div className="text-[10px] font-semibold text-slate-500">Stock Accuracy</div>
                      <div className="text-2xl font-extrabold text-slate-900 mt-0.5">99.4%</div>
                    </div>
                    <div className="flex items-end gap-1.5 h-16 pt-2">
                      <div className="flex-1 bg-sky-200 rounded-t-md h-[45%]" />
                      <div className="flex-1 bg-sky-300 rounded-t-md h-[65%]" />
                      <div className="flex-1 bg-[#0EA5E9] rounded-t-md h-[82%]" />
                      <div className="flex-1 bg-[#D9F95F] rounded-t-md h-[100%]" />
                      <div className="flex-1 bg-[#111318] rounded-t-md h-[92%]" />
                    </div>
                  </div>
                </div>

                {/* 4.9/5 Rating Strip */}
                <div className="mt-4 text-center flex items-center justify-center gap-2">
                  <div className="flex items-center gap-0.5 text-[#0958A6]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <svg key={i} className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </svg>
                    ))}
                  </div>
                  <p className="text-xs font-semibold text-slate-700">
                    Rated 4.9/5 by 420+ Philippine contractors, architects &amp; homeowners
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Monochrome Philippine Construction Partner Strip */}
          <section className="max-w-7xl mx-auto px-6 py-8 sm:py-10">
            <div className="flex flex-wrap items-center justify-center sm:justify-between gap-6 sm:gap-8 text-slate-400">
              {['HOLCIM PH', 'STEELASIA', 'WILCON DEPOT', 'REPUBLIC CEMENT', 'BOYSEN', 'DAVIES PAINTS'].map(
                (partner) => (
                  <div key={partner} className="flex items-center gap-2 font-extrabold tracking-wider text-xs sm:text-sm opacity-75">
                    <span className="w-2 h-2 rounded-full bg-slate-300" />
                    <span>{partner}</span>
                  </div>
                )
              )}
            </div>
          </section>

          {/* ABOUT SITESYNC Editorial Statement with Sky-Blue & Electric-Lime Icon Pills */}
          <section id="about-sitesync" className="max-w-4xl mx-auto px-6 pt-6 pb-12 text-center">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono-code font-bold uppercase tracking-[0.18em] text-slate-500">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
              ABOUT SITESYNC
            </div>

            <h2 className="mt-5 text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.18] text-slate-900">
              A unified construction platform dedicated to building{' '}
              <span className="inline-flex items-center justify-center align-middle w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#38BDF8] text-white shadow-sm mx-1">
                <CubeIcon className="w-5 h-5" />
              </span>{' '}
              smarter <span className="text-slate-400 font-bold">and</span>{' '}
              <span className="inline-flex items-center justify-center align-middle w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#D9F95F] text-[#0F172A] shadow-sm mx-1">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
                </svg>
              </span>{' '}
              <span className="text-slate-400 font-bold">faster</span>
            </h2>
          </section>

          {/* 3-Column Bento Metrics Grid */}
          <section id="bento-metrics" className="max-w-6xl mx-auto px-5 sm:px-8 pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div
                style={{ background: 'linear-gradient(180deg, #1574C4 0%, #3E9CE8 52%, #7CC4FA 100%)' }}
                className="lg:col-span-4 rounded-[24px] p-5 flex flex-col justify-between text-white shadow-md min-h-[340px]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold tracking-tight text-lg">SITESYNC</span>
                  <span className="px-3 py-1 rounded-full bg-white/20 text-[11px] font-mono-code font-bold">ROLE-GATED</span>
                </div>
                <div className="rounded-[18px] bg-white text-slate-900 p-5 shadow-sm">
                  <div className="text-4xl font-extrabold tracking-tight text-slate-900">4 Roles</div>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed font-medium">
                    Separated workspaces for Homeowners, Site Engineers, Architects, and Firm Admins.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-4 rounded-[24px] bg-[#F8FAFC] border border-slate-200/70 p-6 sm:p-7 flex flex-col justify-between min-h-[340px]">
                <div>
                  <div className="text-xs font-semibold text-slate-500">Live 3D BIM &amp; Lot Sync</div>
                  <div className="mt-2 text-5xl font-extrabold tracking-tight text-slate-900">100%</div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center -space-x-2">
                    {[
                      { initials: 'MR', bg: 'bg-[#111318] text-[#D9F95F]' },
                      { initials: 'SA', bg: 'bg-[#0958A6] text-white' },
                      { initials: 'PD', bg: 'bg-[#0EA5E9] text-white' },
                      { initials: 'CN', bg: 'bg-[#D9F95F] text-[#0F172A]' },
                    ].map((av) => (
                      <div
                        key={av.initials}
                        className={`w-8 h-8 rounded-full border-2 border-white flex items-center justify-center font-mono-code text-[10px] font-extrabold ${av.bg}`}
                      >
                        {av.initials}
                      </div>
                    ))}
                    <span className="pl-4 text-[11px] font-mono-code font-semibold text-slate-500">PRC Verified Team</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                    Walk through 3D houses in first-person, toggle Water &amp; Electric MEP lines, and pin your exact Philippine lot.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col gap-5">
                <div className="flex-1 rounded-[24px] bg-[#D9F95F] text-[#0F172A] p-6 sm:p-7 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-bold text-[#0F172A]/80">Materials Tracked</div>
                    <div className="mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight">520k+</div>
                  </div>
                  <p className="mt-4 text-xs sm:text-sm font-semibold text-[#0F172A]/85 leading-relaxed">
                    Cement bags, deformed rebar, and fixtures synced across Manila, Cebu, and Davao builds.
                  </p>
                </div>

                <div className="rounded-[24px] bg-[#111318] text-white px-6 sm:px-7 py-6 flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-semibold text-slate-300">Philippine Hubs</span>
                  <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">20+</span>
                </div>
              </div>
            </div>
          </section>

          <footer className="bg-white border-t border-slate-200/80 py-8">
            <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-900 text-sm">SiteSync</span>
                <span>Philippine Construction BIM, 3D Walkthrough &amp; Supply OS</span>
              </div>
              <button
                type="button"
                onClick={() => openAuthWindow('login')}
                className="px-4 py-2 rounded-full bg-[#111318] text-white font-bold hover:bg-[#0958A6] transition-colors"
              >
                Log In / Create Account
              </button>
            </div>
          </footer>
        </div>
      )}

      {/* ====================================================================
          AUTHENTICATED TOP NAVIGATION BAR
          ==================================================================== */}
      {currentUser && (
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#111318] text-[#D9F95F] flex items-center justify-center">
                <CubeIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base tracking-tight text-slate-900">SiteSync</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono-code font-bold border ${
                      ROLE_META[currentUser.role].badgeClass
                    }`}
                  >
                    {ROLE_META[currentUser.role].shortLabel.toUpperCase()}
                  </span>
                </div>
                <div className="text-[11px] font-mono-code text-slate-400 hidden sm:block">
                  {currentUser.name} • {currentUser.firmId}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openAuthWindow('login')}
                className="px-3.5 py-2 rounded-full border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors"
              >
                Switch Account
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="px-4 py-2 rounded-full bg-[#111318] hover:bg-slate-800 text-white text-xs font-bold transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </header>
      )}

      {/* ====================================================================
          CLIENT PORTAL (3D WALKTHROUGH, BUILD STUDIO, PH LOT PIN, SPECIALISTS)
          ==================================================================== */}
      {currentUser && currentUser.role === 'client' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 pb-28">
          <div className="rounded-[24px] bg-[#F8FAFC] border border-slate-200/80 p-5 sm:p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-mono-code font-bold uppercase tracking-widest text-[#0EA5E9]">
                  Client 3D BIM, Philippines Lot Pinning &amp; Negotiation Workspace
                </span>
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                  Welcome, {currentUser.name}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Walk through your custom 3D house, inspect Water &amp; Electric MEP lines, pin your Philippine lot, and negotiate directly with licensed engineers.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 flex items-center gap-3 self-start lg:self-auto">
                <div className="w-9 h-9 rounded-xl bg-[#111318] text-[#D9F95F] flex items-center justify-center shrink-0">
                  <PinIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-mono-code uppercase text-slate-400">Pinned Build Lot</div>
                  <div className="text-xs font-extrabold text-slate-900 truncate max-w-[230px]">
                    {pinnedLot.lotName}
                  </div>
                  <div className="text-[10px] font-mono-code text-[#0958A6]">
                    {formatLatLng(pinnedLot.lat, pinnedLot.lng)}
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Clean Workspace Tabs */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setClientTab('walkthrough')}
                className={`px-4 py-2.5 rounded-full text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                  clientTab === 'walkthrough'
                    ? 'bg-[#D9F95F] text-[#0F172A] shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-400'
                }`}
              >
                <CubeIcon className="w-3.5 h-3.5" />
                <span>3D Walkthrough</span>
              </button>

              <button
                type="button"
                onClick={() => setClientTab('studio')}
                className={`px-4 py-2.5 rounded-full text-xs font-extrabold transition-all ${
                  clientTab === 'studio'
                    ? 'bg-[#111318] text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-400'
                }`}
              >
                Build Studio &amp; BOQ Costing
              </button>

              <button
                type="button"
                onClick={() => setClientTab('map')}
                className={`px-4 py-2.5 rounded-full text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                  clientTab === 'map'
                    ? 'bg-[#0958A6] text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-400'
                }`}
              >
                <PinIcon className="w-3.5 h-3.5" />
                <span>Pin Build Lot (Philippines)</span>
              </button>

              <button
                type="button"
                onClick={() => setClientTab('specialists')}
                className={`px-4 py-2.5 rounded-full text-xs font-extrabold transition-all flex items-center gap-2 ${
                  clientTab === 'specialists'
                    ? 'bg-[#111318] text-[#D9F95F] shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-400'
                }`}
              >
                <span>Engineers &amp; Architects</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-900 font-mono-code text-[10px]">
                  {specialistsList.length}
                </span>
              </button>
            </div>
          </div>

          {/* TAB 1: THREE.JS 3D HOUSE SIMULATOR */}
          {clientTab === 'walkthrough' && (
            <ThreeHouseSimulator
              config={houseConfig}
              boqEstimate={boqEstimate}
              proposedOffer={proposedOffer}
              pinnedLot={pinnedLot}
              recipientName={activeRecipient.name}
              onSend3dToChat={handleSend3dModelToChat}
              onOpenTemplateEditor={() => setClientTab('studio')}
            />
          )}

          {/* TAB 2: BUILD STUDIO & SIMULATED PHP BOQ COSTING */}
          {clientTab === 'studio' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <section className="lg:col-span-7 rounded-[24px] bg-white border border-slate-200/90 p-5 sm:p-6 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono-code uppercase tracking-wider text-[#0EA5E9] font-bold">
                      Step 1: Customize House Template
                    </span>
                    <h2 className="text-lg font-extrabold text-slate-900">Build Studio — House Customizer</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setClientTab('walkthrough')}
                    className="px-3.5 py-1.5 rounded-full bg-[#D9F95F] hover:bg-[#CEF441] text-[#0F172A] text-xs font-extrabold flex items-center gap-1.5 self-start sm:self-auto"
                  >
                    <CubeIcon className="w-3.5 h-3.5" />
                    <span>Launch in 3D Simulator</span>
                  </button>
                </div>

                {/* 4 Base House Templates */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {HOUSE_TEMPLATES.map((tpl) => {
                    const active = tpl.id === houseConfig.templateId;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          const next = {
                            templateId: tpl.id,
                            customTitle: tpl.name,
                            sqm: tpl.baseSqm,
                            storeys: tpl.defaultStoreys,
                            roof: tpl.defaultRoof,
                            structure: tpl.defaultStructure,
                            cladding: tpl.defaultCladding,
                            addons: { ...tpl.defaultAddons },
                          };
                          setHouseConfig(next);
                          setProposedOffer(Math.round(calculateBoqEstimate(next).grandTotal * 0.95));
                        }}
                        className={`text-left p-3.5 rounded-2xl border transition-all ${
                          active
                            ? 'bg-[#F8FAFC] border-[#111318] shadow-sm'
                            : 'bg-white border-slate-200/80 hover:border-slate-400'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono-code">
                          <span className="font-bold text-[#0958A6]">{tpl.code}</span>
                          <span className="text-slate-500">{tpl.baseSqm} sqm base</span>
                        </div>
                        <div className="text-xs font-extrabold text-slate-900 mt-1">{tpl.name}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{tpl.tag}</div>
                      </button>
                    );
                  })}
                </div>

                <SketchUpHouseViewport config={houseConfig} />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Custom Project Title</label>
                    <input
                      type="text"
                      value={houseConfig.customTitle}
                      onChange={(e) => setHouseConfig((prev) => ({ ...prev, customTitle: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:border-[#0EA5E9]"
                    />
                  </div>

                  {/* Floor Area Slider */}
                  <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
                    <div className="flex items-center justify-between text-xs font-bold mb-2">
                      <span className="text-slate-700">Floor Area</span>
                      <span className="font-mono-code text-[#0958A6]">{houseConfig.sqm} sqm</span>
                    </div>
                    <input
                      type="range"
                      min="60"
                      max="320"
                      step="5"
                      value={houseConfig.sqm}
                      onChange={(e) => {
                        const sqm = Number(e.target.value);
                        setHouseConfig((prev) => {
                          const next = { ...prev, sqm };
                          setProposedOffer(Math.round(calculateBoqEstimate(next).grandTotal * 0.95));
                          return next;
                        });
                      }}
                      className="w-full accent-[#0958A6] cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] font-mono-code text-slate-400 mt-1">
                      <span>60 sqm</span>
                      <span>190 sqm</span>
                      <span>320 sqm</span>
                    </div>
                  </div>

                  {/* Storeys */}
                  <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
                    <div className="text-xs font-bold text-slate-700 mb-2">Storeys</div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[1, 2, 3].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            setHouseConfig((prev) => {
                              const next = { ...prev, storeys: st };
                              setProposedOffer(Math.round(calculateBoqEstimate(next).grandTotal * 0.95));
                              return next;
                            });
                          }}
                          className={`py-2 rounded-xl text-xs font-extrabold transition-all ${
                            houseConfig.storeys === st
                              ? 'bg-[#111318] text-[#D9F95F]'
                              : 'bg-white border border-slate-200 text-slate-700'
                          }`}
                        >
                          {st} {st === 1 ? 'Storey' : 'Storeys'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Roof Profile */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Roof Profile</label>
                    <select
                      value={houseConfig.roof}
                      onChange={(e) => {
                        const roof = e.target.value;
                        setHouseConfig((prev) => {
                          const next = { ...prev, roof };
                          setProposedOffer(Math.round(calculateBoqEstimate(next).grandTotal * 0.95));
                          return next;
                        });
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white"
                    >
                      {ROOF_PROFILES.map((r) => (
                        <option key={r.id} value={r.id}>{r.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Structural Grade */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Structural Grade</label>
                    <select
                      value={houseConfig.structure}
                      onChange={(e) => {
                        const structure = e.target.value;
                        setHouseConfig((prev) => {
                          const next = { ...prev, structure };
                          setProposedOffer(Math.round(calculateBoqEstimate(next).grandTotal * 0.95));
                          return next;
                        });
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white"
                    >
                      {STRUCTURAL_GRADES.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Exterior Cladding */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Exterior Cladding</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {CLADDING_GRADES.map((c) => {
                        const active = houseConfig.cladding === c.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              setHouseConfig((prev) => {
                                const next = { ...prev, cladding: c.id };
                                setProposedOffer(Math.round(calculateBoqEstimate(next).grandTotal * 0.95));
                                return next;
                              });
                            }}
                            className={`text-left p-3 rounded-xl border text-xs transition-all ${
                              active
                                ? 'bg-[#111318] text-white border-[#111318]'
                                : 'bg-white border-slate-200 text-slate-700'
                            }`}
                          >
                            <div className="font-bold">{c.name}</div>
                            <div className={`font-mono-code text-[10px] mt-1 ${active ? 'text-[#D9F95F]' : 'text-slate-400'}`}>
                              {formatPeso(c.ratePerSqm)} / sqm
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Add-Ons */}
                  <div className="sm:col-span-2">
                    <div className="text-xs font-bold text-slate-700 mb-1.5">Add-Ons</div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {ADDONS_LIST.map((addon) => {
                        const checked = Boolean(houseConfig.addons?.[addon.id]);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => {
                              setHouseConfig((prev) => {
                                const next = {
                                  ...prev,
                                  addons: { ...prev.addons, [addon.id]: !prev.addons?.[addon.id] },
                                };
                                setProposedOffer(Math.round(calculateBoqEstimate(next).grandTotal * 0.95));
                                return next;
                              });
                            }}
                            className={`text-left p-3 rounded-xl border text-xs transition-all ${
                              checked
                                ? 'bg-sky-50 border-[#0EA5E9] text-slate-900'
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}
                          >
                            <div className="font-bold">{addon.label}</div>
                            <div className="font-mono-code text-[11px] font-semibold text-[#0958A6] mt-1">
                              +{formatPeso(addon.cost)}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>

              {/* Real-Time PHP BOQ Table & Negotiation Offer Card */}
              <section className="lg:col-span-5 rounded-[24px] bg-white border border-slate-200/90 p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono-code uppercase tracking-wider text-[#0EA5E9] font-bold">
                      Step 2: Real-Time Philippine BOQ
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900">Material &amp; Labor Cost Table</h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 font-mono-code text-[11px] font-bold text-slate-700 shrink-0">
                    {formatPeso(boqEstimate.costPerSqm)} / sqm
                  </span>
                </div>

                <div className="rounded-2xl border border-slate-200/80 overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F8FAFC] border-b border-slate-200/80 font-mono-code text-[10px] uppercase text-slate-500">
                        <th className="py-2.5 px-3">Scope / Material</th>
                        <th className="py-2.5 px-3 text-right">Estimate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {boqEstimate.items.map((row) => (
                        <tr key={row.code} className="hover:bg-slate-50/70">
                          <td className="py-2 px-3">
                            <div className="font-bold text-slate-800">{row.name}</div>
                            <div className="font-mono-code text-[10px] text-slate-400">{row.detail}</div>
                          </td>
                          <td className="py-2 px-3 font-mono-code font-bold text-slate-900 text-right whitespace-nowrap">
                            {formatPeso(row.cost)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600">Total Estimated Price</span>
                  <span className="text-lg font-extrabold font-mono-code text-slate-900">
                    {formatPeso(boqEstimate.grandTotal)}
                  </span>
                </div>

                <div className="rounded-2xl bg-[#111318] text-white p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono-code uppercase text-[#D9F95F]">
                      Step 3: Negotiate with {activeRecipient.name.split(',')[0]}
                    </span>
                    <div className="flex items-center gap-1">
                      {[
                        { label: '-8%', m: 0.92 },
                        { label: '-5%', m: 0.95 },
                        { label: '100%', m: 1.0 },
                      ].map((c) => (
                        <button
                          key={c.label}
                          type="button"
                          onClick={() => setProposedOffer(Math.round(boqEstimate.grandTotal * c.m))}
                          className="px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-mono-code font-bold"
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono-code text-xs font-bold text-[#D9F95F]">
                      ₱
                    </span>
                    <input
                      type="number"
                      step="10000"
                      value={proposedOffer}
                      onChange={(e) => setProposedOffer(Number(e.target.value))}
                      className="w-full pl-9 pr-4 py-2.5 rounded-full bg-slate-900 border border-slate-700 text-white font-mono-code text-sm font-bold focus:outline-none focus:border-[#D9F95F]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePresentTemplateOffer(activeRecipient)}
                    className="w-full py-3 px-4 rounded-full bg-[#D9F95F] hover:bg-[#CEF441] text-[#0F172A] text-xs font-extrabold tracking-wide shadow-md transition-all"
                  >
                    Present Template &amp; Quote to Engineer
                  </button>
                </div>
              </section>
            </div>
          )}

          {/* TAB 3: CLIENT-EXCLUSIVE PHILIPPINES LOT PIN-DROPPER */}
          {clientTab === 'map' && (
            <PhilippinesArchipelagoMap
              pinnedLot={pinnedLot}
              canPin={true}
              houseSqm={houseConfig.sqm}
              onUpdateDraftPin={handleUpdateDraftPin}
              onSavePin={handleSavePin}
              onAttachPinToChat={handleAttachPinToChat}
            />
          )}

          {/* TAB 4: LICENSED FIRM ENGINEERS & ARCHITECTS DIRECTORY */}
          {clientTab === 'specialists' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Licensed SiteSync Engineers &amp; Architects ({specialistsList.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Chat directly with verified PRC engineers and architects to review your 3D house model and finalize build pricing.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {specialistsList.map((spec) => (
                  <div
                    key={spec.id}
                    className="rounded-[24px] bg-white border border-slate-200/90 p-5 shadow-sm flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono-code font-bold border ${
                            ROLE_META[spec.role].badgeClass
                          }`}
                        >
                          <RoleSvgIcon role={spec.role} className="w-3 h-3" />
                          <span>{ROLE_META[spec.role].shortLabel.toUpperCase()}</span>
                        </span>
                        <span className="text-[10px] font-mono-code font-bold text-slate-500">
                          {spec.rating} ★ • {spec.activeProjects} active
                        </span>
                      </div>

                      <h3 className="mt-3 text-sm font-extrabold text-slate-900">{spec.name}</h3>
                      <p className="text-[11px] font-mono-code text-[#0958A6] mt-0.5">
                        {spec.license} • {spec.firmId}
                      </p>
                      <p className="mt-2 text-xs text-slate-600 leading-relaxed">{spec.specialty}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-mono-code">
                        <span className="text-slate-400">CONSULT</span>
                        <span className="font-bold text-slate-900">{spec.rateLabel}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setChatRecipientId(spec.id);
                          setUnreadCount(0);
                          setChatSubpanelOpen(true);
                        }}
                        className="w-full py-2.5 px-3 rounded-full bg-[#111318] hover:bg-[#0958A6] text-white text-xs font-extrabold transition-colors"
                      >
                        Chat &amp; Negotiate
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePresentTemplateOffer(spec)}
                        className="w-full py-2 px-3 rounded-full bg-[#D9F95F] hover:bg-[#CEF441] text-[#0F172A] text-xs font-extrabold transition-colors"
                      >
                        Send House Quote
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      )}

      {/* ====================================================================
          ENGINEER & ARCHITECT PORTAL
          ==================================================================== */}
      {currentUser && (currentUser.role === 'engineer' || currentUser.role === 'architect') && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-28">
          <div className="rounded-[24px] bg-[#111318] text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#D9F95F] text-[#0F172A] font-mono-code text-xs font-extrabold">
                  {currentUser.firmId}
                </span>
                <span className="text-xs font-mono-code text-sky-300">{currentUser.license}</span>
              </div>
              <h1 className="text-2xl font-extrabold mt-2">{currentUser.name}</h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">{currentUser.specialty}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="px-4 py-2.5 rounded-2xl bg-white/10 font-mono-code text-xs">
                <div className="text-[10px] text-slate-400">ACTIVE CLIENT SPEC</div>
                <div className="font-bold text-[#D9F95F]">
                  {houseConfig.customTitle} ({houseConfig.sqm} sqm)
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUnreadCount(0);
                  setChatSubpanelOpen(true);
                }}
                className="px-5 py-3 rounded-full bg-[#D9F95F] hover:bg-[#CEF441] text-[#0F172A] text-xs font-extrabold"
              >
                Open Client Inbox
              </button>
            </div>
          </div>

          {/* Synced 3D House Simulator for Engineering / MEP Review */}
          <ThreeHouseSimulator
            config={houseConfig}
            boqEstimate={boqEstimate}
            proposedOffer={proposedOffer}
            pinnedLot={pinnedLot}
            recipientName={activeRecipient.name}
            onSend3dToChat={handleSend3dModelToChat}
          />

          {/* Read-Only Client Pinned Philippines Map */}
          <PhilippinesArchipelagoMap
            pinnedLot={pinnedLot}
            canPin={false}
            houseSqm={houseConfig.sqm}
            onUpdateDraftPin={() => {}}
            onSavePin={() => {}}
            onAttachPinToChat={() => {}}
          />

          {/* Material Requisition & Peer Directory */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-6 rounded-[24px] bg-white border border-slate-200/90 p-5 sm:p-6 shadow-sm space-y-4">
              <div>
                <span className="text-[11px] font-mono-code uppercase text-[#0EA5E9] font-bold">SiteSync Roster</span>
                <h2 className="text-lg font-extrabold text-slate-900">Firm Engineers &amp; Architects</h2>
              </div>
              <div className="space-y-3">
                {specialistsList.map((peer) => (
                  <div key={peer.id} className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-code text-[11px]