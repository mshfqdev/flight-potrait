import type {
  AircraftShape,
  AircraftSpec,
  EngineStyle,
  WindshieldStyle,
  WingtipStyle,
} from '../types';

const CATALOG: Record<string, Omit<AircraftSpec, 'code'>> = {
  // Superjumbos & Quadjets
  A388: {
    model: 'Airbus A380-800', manufacturer: 'Airbus', fleetClass: 'Superjumbo Quadjet',
    shape: 'a380', engines: '4 × Turbofan', wingspanM: 79.8, lengthM: 72.7,
    visualScale: 1.0, wingtip: 'fence', windshield: 'a380_low', engineStyle: 'turbofan_quad',
  },
  B744: {
    model: 'Boeing 747-400', manufacturer: 'Boeing', fleetClass: 'Widebody Quadjet',
    shape: 'b747', engines: '4 × Turbofan', wingspanM: 64.4, lengthM: 70.7,
    visualScale: 0.98, wingtip: 'blended', windshield: 'b747_upper', engineStyle: 'turbofan_quad',
  },
  B748: {
    model: 'Boeing 747-8', manufacturer: 'Boeing', fleetClass: 'Widebody Quadjet',
    shape: 'b747', engines: '4 × GEnx Chevron', wingspanM: 68.4, lengthM: 76.3,
    visualScale: 1.0, wingtip: 'raked', windshield: 'b747_upper', engineStyle: 'turbofan_chevron', stretched: true,
  },
  A343: {
    model: 'Airbus A340-300', manufacturer: 'Airbus', fleetClass: 'Widebody Quadjet',
    shape: 'quadjet', engines: '4 × CFM56', wingspanM: 60.3, lengthM: 63.7,
    visualScale: 0.94, wingtip: 'blended', windshield: 'a320_classic', engineStyle: 'turbofan_quad',
  },
  A346: {
    model: 'Airbus A340-600', manufacturer: 'Airbus', fleetClass: 'Widebody Quadjet',
    shape: 'quadjet', engines: '4 × Trent 500', wingspanM: 63.5, lengthM: 75.4,
    visualScale: 0.98, wingtip: 'blended', windshield: 'a320_classic', engineStyle: 'turbofan_quad', stretched: true,
  },

  // Widebody Twinjets
  A359: {
    model: 'Airbus A350-900', manufacturer: 'Airbus', fleetClass: 'Widebody Twinjet',
    shape: 'widebody', engines: '2 × Trent XWB', wingspanM: 64.8, lengthM: 66.8,
    visualScale: 0.95, wingtip: 'a350_curve', windshield: 'a350_mask', engineStyle: 'turbofan_large',
  },
  A35K: {
    model: 'Airbus A350-1000', manufacturer: 'Airbus', fleetClass: 'Widebody Twinjet',
    shape: 'widebody', engines: '2 × Trent XWB', wingspanM: 64.8, lengthM: 73.8,
    visualScale: 0.98, wingtip: 'a350_curve', windshield: 'a350_mask', engineStyle: 'turbofan_large', stretched: true,
  },
  A332: {
    model: 'Airbus A330-200', manufacturer: 'Airbus', fleetClass: 'Widebody Twinjet',
    shape: 'widebody', engines: '2 × Turbofan', wingspanM: 60.3, lengthM: 58.8,
    visualScale: 0.90, wingtip: 'blended', windshield: 'a320_classic', engineStyle: 'turbofan_large',
  },
  A333: {
    model: 'Airbus A330-300', manufacturer: 'Airbus', fleetClass: 'Widebody Twinjet',
    shape: 'widebody', engines: '2 × Turbofan', wingspanM: 60.3, lengthM: 63.7,
    visualScale: 0.93, wingtip: 'blended', windshield: 'a320_classic', engineStyle: 'turbofan_large',
  },
  A339: {
    model: 'Airbus A330-900neo', manufacturer: 'Airbus', fleetClass: 'Widebody Twinjet',
    shape: 'widebody', engines: '2 × Trent 7000', wingspanM: 64.0, lengthM: 63.7,
    visualScale: 0.94, wingtip: 'a350_curve', windshield: 'a350_mask', engineStyle: 'turbofan_large',
  },
  B77W: {
    model: 'Boeing 777-300ER', manufacturer: 'Boeing', fleetClass: 'Widebody Twinjet',
    shape: 'widebody', engines: '2 × GE90-115B', wingspanM: 64.8, lengthM: 73.9,
    visualScale: 0.99, wingtip: 'raked', windshield: 'b737_angular', engineStyle: 'turbofan_large', stretched: true,
  },
  B77L: {
    model: 'Boeing 777-200LR / F', manufacturer: 'Boeing', fleetClass: 'Widebody Twinjet',
    shape: 'widebody', engines: '2 × GE90', wingspanM: 64.8, lengthM: 63.7,
    visualScale: 0.94, wingtip: 'raked', windshield: 'b737_angular', engineStyle: 'turbofan_large',
  },
  B772: {
    model: 'Boeing 777-200', manufacturer: 'Boeing', fleetClass: 'Widebody Twinjet',
    shape: 'widebody', engines: '2 × Turbofan', wingspanM: 60.9, lengthM: 63.7,
    visualScale: 0.93, wingtip: 'straight', windshield: 'b737_angular', engineStyle: 'turbofan_large',
  },
  B773: {
    model: 'Boeing 777-300', manufacturer: 'Boeing', fleetClass: 'Widebody Twinjet',
    shape: 'widebody', engines: '2 × Turbofan', wingspanM: 60.9, lengthM: 73.9,
    visualScale: 0.98, wingtip: 'straight', windshield: 'b737_angular', engineStyle: 'turbofan_large', stretched: true,
  },
  B788: {
    model: 'Boeing 787-8 Dreamliner', manufacturer: 'Boeing', fleetClass: 'Widebody Twinjet',
    shape: 'widebody', engines: '2 × GEnx / Trent 1000', wingspanM: 60.1, lengthM: 56.7,
    visualScale: 0.90, wingtip: 'raked', windshield: 'b787_curved', engineStyle: 'turbofan_chevron',
  },
  B789: {
    model: 'Boeing 787-9 Dreamliner', manufacturer: 'Boeing', fleetClass: 'Widebody Twinjet',
    shape: 'widebody', engines: '2 × GEnx / Trent 1000', wingspanM: 60.1, lengthM: 62.8,
    visualScale: 0.93, wingtip: 'raked', windshield: 'b787_curved', engineStyle: 'turbofan_chevron',
  },
  B78X: {
    model: 'Boeing 787-10 Dreamliner', manufacturer: 'Boeing', fleetClass: 'Widebody Twinjet',
    shape: 'widebody', engines: '2 × GEnx / Trent 1000', wingspanM: 60.1, lengthM: 68.3,
    visualScale: 0.96, wingtip: 'raked', windshield: 'b787_curved', engineStyle: 'turbofan_chevron', stretched: true,
  },
  B763: {
    model: 'Boeing 767-300 / F', manufacturer: 'Boeing', fleetClass: 'Widebody Twinjet',
    shape: 'widebody', engines: '2 × Turbofan', wingspanM: 47.6, lengthM: 54.9,
    visualScale: 0.88, wingtip: 'blended', windshield: 'b737_angular', engineStyle: 'turbofan_std',
  },
  A306: {
    model: 'Airbus A300-600F', manufacturer: 'Airbus', fleetClass: 'Widebody Freighter',
    shape: 'widebody', engines: '2 × Turbofan', wingspanM: 44.8, lengthM: 54.1,
    visualScale: 0.88, wingtip: 'fence', windshield: 'a320_classic', engineStyle: 'turbofan_std',
  },

  // Narrowbody Twinjets
  A320: {
    model: 'Airbus A320-200', manufacturer: 'Airbus', fleetClass: 'Narrowbody Twinjet',
    shape: 'narrowbody', engines: '2 × CFM56 / V2500', wingspanM: 35.8, lengthM: 37.6,
    visualScale: 0.80, wingtip: 'fence', windshield: 'a320_classic', engineStyle: 'turbofan_std',
  },
  A20N: {
    model: 'Airbus A320neo', manufacturer: 'Airbus', fleetClass: 'Narrowbody Twinjet',
    shape: 'narrowbody', engines: '2 × LEAP-1A / PW1100G', wingspanM: 35.8, lengthM: 37.6,
    visualScale: 0.81, wingtip: 'sharklet', windshield: 'a350_mask', engineStyle: 'turbofan_large',
  },
  A321: {
    model: 'Airbus A321-200', manufacturer: 'Airbus', fleetClass: 'Narrowbody Twinjet',
    shape: 'narrowbody', engines: '2 × CFM56 / V2500', wingspanM: 35.8, lengthM: 44.5,
    visualScale: 0.85, wingtip: 'sharklet', windshield: 'a320_classic', engineStyle: 'turbofan_std', stretched: true,
  },
  A21N: {
    model: 'Airbus A321neo', manufacturer: 'Airbus', fleetClass: 'Narrowbody Twinjet',
    shape: 'narrowbody', engines: '2 × LEAP-1A / PW1100G', wingspanM: 35.8, lengthM: 44.5,
    visualScale: 0.86, wingtip: 'sharklet', windshield: 'a350_mask', engineStyle: 'turbofan_large', stretched: true,
  },
  A319: {
    model: 'Airbus A319', manufacturer: 'Airbus', fleetClass: 'Narrowbody Twinjet',
    shape: 'narrowbody', engines: '2 × Turbofan', wingspanM: 35.8, lengthM: 33.8,
    visualScale: 0.76, wingtip: 'fence', windshield: 'a320_classic', engineStyle: 'turbofan_std',
  },
  A19N: {
    model: 'Airbus A319neo', manufacturer: 'Airbus', fleetClass: 'Narrowbody Twinjet',
    shape: 'narrowbody', engines: '2 × LEAP-1A', wingspanM: 35.8, lengthM: 33.8,
    visualScale: 0.77, wingtip: 'sharklet', windshield: 'a350_mask', engineStyle: 'turbofan_large',
  },
  BCS3: {
    model: 'Airbus A220-300', manufacturer: 'Airbus', fleetClass: 'Narrowbody Twinjet',
    shape: 'narrowbody', engines: '2 × PW1500G', wingspanM: 35.1, lengthM: 38.7,
    visualScale: 0.79, wingtip: 'blended', windshield: 'b787_curved', engineStyle: 'turbofan_large',
  },
  B737: {
    model: 'Boeing 737-700', manufacturer: 'Boeing', fleetClass: 'Narrowbody Twinjet',
    shape: 'narrowbody', engines: '2 × CFM56', wingspanM: 35.8, lengthM: 33.6,
    visualScale: 0.76, wingtip: 'blended', windshield: 'b737_angular', engineStyle: 'turbofan_std',
  },
  B738: {
    model: 'Boeing 737-800', manufacturer: 'Boeing', fleetClass: 'Narrowbody Twinjet',
    shape: 'narrowbody', engines: '2 × CFM56-7B', wingspanM: 35.8, lengthM: 39.5,
    visualScale: 0.81, wingtip: 'blended', windshield: 'b737_angular', engineStyle: 'turbofan_std',
  },
  B739: {
    model: 'Boeing 737-900ER', manufacturer: 'Boeing', fleetClass: 'Narrowbody Twinjet',
    shape: 'narrowbody', engines: '2 × CFM56-7B', wingspanM: 35.8, lengthM: 42.1,
    visualScale: 0.84, wingtip: 'blended', windshield: 'b737_angular', engineStyle: 'turbofan_std', stretched: true,
  },
  B38M: {
    model: 'Boeing 737 MAX 8', manufacturer: 'Boeing', fleetClass: 'Narrowbody Twinjet',
    shape: 'narrowbody', engines: '2 × LEAP-1B Chevron', wingspanM: 35.9, lengthM: 39.5,
    visualScale: 0.82, wingtip: 'split_scimitar', windshield: 'b737_angular', engineStyle: 'turbofan_chevron',
  },
  B39M: {
    model: 'Boeing 737 MAX 9', manufacturer: 'Boeing', fleetClass: 'Narrowbody Twinjet',
    shape: 'narrowbody', engines: '2 × LEAP-1B Chevron', wingspanM: 35.9, lengthM: 42.2,
    visualScale: 0.85, wingtip: 'split_scimitar', windshield: 'b737_angular', engineStyle: 'turbofan_chevron', stretched: true,
  },
  B734: {
    model: 'Boeing 737-400F', manufacturer: 'Boeing', fleetClass: 'Narrowbody Freighter',
    shape: 'narrowbody', engines: '2 × CFM56', wingspanM: 28.9, lengthM: 36.4,
    visualScale: 0.78, wingtip: 'straight', windshield: 'b737_angular', engineStyle: 'turbofan_std',
  },
  B752: {
    model: 'Boeing 757-200', manufacturer: 'Boeing', fleetClass: 'Narrowbody Twinjet',
    shape: 'narrowbody', engines: '2 × RB211 / PW2000', wingspanM: 38.1, lengthM: 47.3,
    visualScale: 0.87, wingtip: 'blended', windshield: 'b737_angular', engineStyle: 'turbofan_std', stretched: true,
  },
  C919: {
    model: 'COMAC C919', manufacturer: 'COMAC', fleetClass: 'Narrowbody Twinjet',
    shape: 'narrowbody', engines: '2 × LEAP-1C', wingspanM: 35.8, lengthM: 38.9,
    visualScale: 0.81, wingtip: 'sharklet', windshield: 'b787_curved', engineStyle: 'turbofan_large',
  },

  // Regional Jets (rear-mounted engines / T-tail)
  E190: {
    model: 'Embraer E190', manufacturer: 'Embraer', fleetClass: 'Regional Jet',
    shape: 'narrowbody', engines: '2 × CF34', wingspanM: 28.7, lengthM: 36.2,
    visualScale: 0.74, wingtip: 'blended', windshield: 'b787_curved', engineStyle: 'turbofan_std',
  },
  E195: {
    model: 'Embraer E195', manufacturer: 'Embraer', fleetClass: 'Regional Jet',
    shape: 'narrowbody', engines: '2 × CF34', wingspanM: 28.7, lengthM: 38.7,
    visualScale: 0.76, wingtip: 'blended', windshield: 'b787_curved', engineStyle: 'turbofan_std',
  },
  E295: {
    model: 'Embraer E195-E2', manufacturer: 'Embraer', fleetClass: 'Regional Jet',
    shape: 'narrowbody', engines: '2 × PW1900G', wingspanM: 35.1, lengthM: 41.5,
    visualScale: 0.79, wingtip: 'raked', windshield: 'b787_curved', engineStyle: 'turbofan_large',
  },
  CRJ9: {
    model: 'Bombardier CRJ900', manufacturer: 'Bombardier', fleetClass: 'Regional Jet',
    shape: 'regional_jet', engines: '2 × Rear Turbofan', wingspanM: 24.9, lengthM: 36.2,
    visualScale: 0.73, wingtip: 'blended', windshield: 'bizjet', engineStyle: 'rear_jet',
  },
  AJ27: {
    model: 'COMAC C909 (ARJ21)', manufacturer: 'COMAC', fleetClass: 'Regional Jet',
    shape: 'regional_jet', engines: '2 × Rear Turbofan', wingspanM: 27.3, lengthM: 33.5,
    visualScale: 0.72, wingtip: 'blended', windshield: 'b737_angular', engineStyle: 'rear_jet',
  },

  // Regional Turboprops (very common on PEN/SZB/KUL routes e.g. Firefly ATR 72)
  AT72: {
    model: 'ATR 72', manufacturer: 'ATR', fleetClass: 'Regional Turboprop',
    shape: 'turboprop', engines: '2 × PW127 Turboprop', wingspanM: 27.1, lengthM: 27.2,
    visualScale: 0.72, wingtip: 'straight', windshield: 'turboprop', engineStyle: 'turboprop',
  },
  AT75: {
    model: 'ATR 72-500', manufacturer: 'ATR', fleetClass: 'Regional Turboprop',
    shape: 'turboprop', engines: '2 × PW127F Turboprop', wingspanM: 27.1, lengthM: 27.2,
    visualScale: 0.72, wingtip: 'straight', windshield: 'turboprop', engineStyle: 'turboprop',
  },
  AT76: {
    model: 'ATR 72-600', manufacturer: 'ATR', fleetClass: 'Regional Turboprop',
    shape: 'turboprop', engines: '2 × PW127M Turboprop', wingspanM: 27.1, lengthM: 27.2,
    visualScale: 0.72, wingtip: 'straight', windshield: 'turboprop', engineStyle: 'turboprop',
  },
  AT45: {
    model: 'ATR 42-500', manufacturer: 'ATR', fleetClass: 'Regional Turboprop',
    shape: 'turboprop', engines: '2 × PW127E Turboprop', wingspanM: 24.6, lengthM: 22.7,
    visualScale: 0.68, wingtip: 'straight', windshield: 'turboprop', engineStyle: 'turboprop',
  },
  DH8D: {
    model: 'De Havilland Dash 8-400', manufacturer: 'De Havilland', fleetClass: 'Regional Turboprop',
    shape: 'turboprop', engines: '2 × PW150A Turboprop', wingspanM: 28.4, lengthM: 32.8,
    visualScale: 0.75, wingtip: 'straight', windshield: 'turboprop', engineStyle: 'turboprop', stretched: true,
  },
  C130: {
    model: 'Lockheed C-130 Hercules', manufacturer: 'Lockheed', fleetClass: 'Military Turboprop',
    shape: 'turboprop', engines: '4 × Turboprop', wingspanM: 40.4, lengthM: 29.8,
    visualScale: 0.80, wingtip: 'straight', windshield: 'turboprop', engineStyle: 'turboprop',
  },
  A400: {
    model: 'Airbus A400M Atlas', manufacturer: 'Airbus', fleetClass: 'Military Turboprop',
    shape: 'turboprop', engines: '4 × TP400 Turboprop', wingspanM: 42.4, lengthM: 45.1,
    visualScale: 0.86, wingtip: 'straight', windshield: 'turboprop', engineStyle: 'turboprop', stretched: true,
  },

  // Business Jets
  G650: {
    model: 'Gulfstream G650', manufacturer: 'Gulfstream', fleetClass: 'Ultra-Long-Range Bizjet',
    shape: 'bizjet', engines: '2 × Rear BR725', wingspanM: 30.4, lengthM: 30.4,
    visualScale: 0.68, wingtip: 'blended', windshield: 'bizjet', engineStyle: 'rear_jet',
  },
  GLF5: {
    model: 'Gulfstream G550', manufacturer: 'Gulfstream', fleetClass: 'Business Jet',
    shape: 'bizjet', engines: '2 × Rear Turbofan', wingspanM: 28.5, lengthM: 29.4,
    visualScale: 0.67, wingtip: 'blended', windshield: 'bizjet', engineStyle: 'rear_jet',
  },
  GLEX: {
    model: 'Bombardier Global Express', manufacturer: 'Bombardier', fleetClass: 'Business Jet',
    shape: 'bizjet', engines: '2 × Rear Turbofan', wingspanM: 28.7, lengthM: 30.3,
    visualScale: 0.68, wingtip: 'blended', windshield: 'bizjet', engineStyle: 'rear_jet',
  },
  CL60: {
    model: 'Bombardier Challenger 600', manufacturer: 'Bombardier', fleetClass: 'Business Jet',
    shape: 'bizjet', engines: '2 × Rear Turbofan', wingspanM: 19.6, lengthM: 20.9,
    visualScale: 0.64, wingtip: 'blended', windshield: 'bizjet', engineStyle: 'rear_jet',
  },
  C56X: {
    model: 'Cessna Citation Excel', manufacturer: 'Cessna', fleetClass: 'Business Jet',
    shape: 'bizjet', engines: '2 × Rear Turbofan', wingspanM: 17.2, lengthM: 16.0,
    visualScale: 0.62, wingtip: 'straight', windshield: 'bizjet', engineStyle: 'rear_jet',
  },
  LJ45: {
    model: 'Learjet 45', manufacturer: 'Bombardier', fleetClass: 'Business Jet',
    shape: 'bizjet', engines: '2 × Rear Turbofan', wingspanM: 14.6, lengthM: 17.7,
    visualScale: 0.62, wingtip: 'blended', windshield: 'bizjet', engineStyle: 'rear_jet',
  },

  // Light Prop & General Aviation
  C172: {
    model: 'Cessna 172 Skyhawk', manufacturer: 'Cessna', fleetClass: 'Light Single-Engine Prop',
    shape: 'light_prop', engines: '1 × Piston Prop', wingspanM: 11.0, lengthM: 8.3,
    visualScale: 0.58, wingtip: 'straight', windshield: 'turboprop', engineStyle: 'piston_nose',
  },
  C208: {
    model: 'Cessna 208 Caravan', manufacturer: 'Cessna', fleetClass: 'Utility Turboprop',
    shape: 'light_prop', engines: '1 × PT6A Turboprop', wingspanM: 15.9, lengthM: 12.7,
    visualScale: 0.63, wingtip: 'straight', windshield: 'turboprop', engineStyle: 'piston_nose',
  },
  PA28: {
    model: 'Piper PA-28 Cherokee', manufacturer: 'Piper', fleetClass: 'Light Single-Engine Prop',
    shape: 'light_prop', engines: '1 × Piston Prop', wingspanM: 10.7, lengthM: 7.3,
    visualScale: 0.57, wingtip: 'straight', windshield: 'turboprop', engineStyle: 'piston_nose',
  },
  DA40: {
    model: 'Diamond DA40', manufacturer: 'Diamond', fleetClass: 'Light Single-Engine Prop',
    shape: 'light_prop', engines: '1 × Piston Prop', wingspanM: 11.9, lengthM: 8.1,
    visualScale: 0.58, wingtip: 'blended', windshield: 'bizjet', engineStyle: 'piston_nose',
  },
  PC12: {
    model: 'Pilatus PC-12', manufacturer: 'Pilatus', fleetClass: 'Single-Engine Turboprop',
    shape: 'light_prop', engines: '1 × PT6A Turboprop', wingspanM: 16.3, lengthM: 14.4,
    visualScale: 0.64, wingtip: 'blended', windshield: 'turboprop', engineStyle: 'piston_nose',
  },

  // Helicopters
  A139: {
    model: 'Leonardo AW139', manufacturer: 'Leonardo', fleetClass: 'Medium Twin Helicopter',
    shape: 'helicopter', engines: '2 × Turboshaft', wingspanM: 13.8, lengthM: 16.7,
    visualScale: 0.62, wingtip: 'straight', windshield: 'bizjet', engineStyle: 'rotor',
  },
  S76: {
    model: 'Sikorsky S-76', manufacturer: 'Sikorsky', fleetClass: 'Medium Twin Helicopter',
    shape: 'helicopter', engines: '2 × Turboshaft', wingspanM: 13.4, lengthM: 16.0,
    visualScale: 0.62, wingtip: 'straight', windshield: 'bizjet', engineStyle: 'rotor',
  },
  EC35: {
    model: 'Airbus H135', manufacturer: 'Airbus Helicopters', fleetClass: 'Light Twin Helicopter',
    shape: 'helicopter', engines: '2 × Turboshaft', wingspanM: 10.2, lengthM: 12.2,
    visualScale: 0.58, wingtip: 'straight', windshield: 'bizjet', engineStyle: 'rotor',
  },
  EC45: {
    model: 'Airbus H145', manufacturer: 'Airbus Helicopters', fleetClass: 'Light Twin Helicopter',
    shape: 'helicopter', engines: '2 × Turboshaft', wingspanM: 11.0, lengthM: 13.6,
    visualScale: 0.60, wingtip: 'straight', windshield: 'bizjet', engineStyle: 'rotor',
  },
  R44: {
    model: 'Robinson R44', manufacturer: 'Robinson', fleetClass: 'Light Helicopter',
    shape: 'helicopter', engines: '1 × Piston', wingspanM: 10.1, lengthM: 11.7,
    visualScale: 0.56, wingtip: 'straight', windshield: 'bizjet', engineStyle: 'rotor',
  },

  // Tactical / Military
  SU30: {
    model: 'Sukhoi Su-30MKM', manufacturer: 'Sukhoi', fleetClass: 'Multirole Fighter',
    shape: 'fighter', engines: '2 × Afterburning Turbofan', wingspanM: 14.7, lengthM: 21.9,
    visualScale: 0.68, wingtip: 'straight', windshield: 'bizjet', engineStyle: 'turbofan_std',
  },
  F18: {
    model: 'F/A-18D Hornet', manufacturer: 'Boeing', fleetClass: 'Multirole Fighter',
    shape: 'fighter', engines: '2 × Afterburning Turbofan', wingspanM: 12.3, lengthM: 17.1,
    visualScale: 0.65, wingtip: 'straight', windshield: 'bizjet', engineStyle: 'turbofan_std',
  },
  HAWK: {
    model: 'BAE Systems Hawk', manufacturer: 'BAE Systems', fleetClass: 'Jet Trainer / Light Fighter',
    shape: 'fighter', engines: '1 × Turbofan', wingspanM: 9.9, lengthM: 12.4,
    visualScale: 0.62, wingtip: 'straight', windshield: 'bizjet', engineStyle: 'turbofan_std',
  },
};

function inferShapeFromCodeOrCategory(code: string | null, category: string | null): AircraftShape {
  if (category === 'A7') return 'helicopter';
  if (category === 'A1') return 'light_prop';
  if (code) {
    if (code.startsWith('A38')) return 'a380';
    if (code.startsWith('B74')) return 'b747';
    if (code.startsWith('A34')) return 'quadjet';
    if (/^(A35|A33|B77|B78|B76|A30|A310)/.test(code)) return 'widebody';
    if (/^(AT4|AT7|DH8|SF3|DHC|C130|A400|CN35)/.test(code)) return 'turboprop';
    if (/^(CRJ|E17|E19|E29|MD8|MD9|B71)/.test(code)) return 'regional_jet';
    if (/^(GLF|G5|G6|G7|CL3|CL6|C5|C6|C7|LJ|FA7|FA8|E55|HDJT)/.test(code)) return 'bizjet';
    if (/^(C15|C17|C18|C20|PA2|PA3|PA4|DA4|SR2|PC12)/.test(code)) return 'light_prop';
    if (/^(EC|AS3|B06|B40|B41|B42|S76|S92|A13|A18|R22|R44|R66|H60)/.test(code)) return 'helicopter';
  }
  if (category === 'A5' || category === 'A4') return 'widebody';
  if (category === 'A2') return 'regional_jet';
  return 'narrowbody';
}

export function getAircraftSpec(typeCode: string | null, category: string | null): AircraftSpec {
  const normalized = typeCode ? typeCode.trim().toUpperCase() : '';
  if (normalized && CATALOG[normalized]) {
    return { code: normalized, ...CATALOG[normalized] };
  }
  const shape = inferShapeFromCodeOrCategory(normalized || null, category);
  const fallbackDefaults: Record<
    AircraftShape,
    {
      fleetClass: string;
      visualScale: number;
      wingtip: WingtipStyle;
      windshield: WindshieldStyle;
      engineStyle: EngineStyle;
    }
  > = {
    a380: { fleetClass: 'Superjumbo Quadjet', visualScale: 1.0, wingtip: 'fence', windshield: 'a380_low', engineStyle: 'turbofan_quad' },
    b747: { fleetClass: 'Widebody Quadjet', visualScale: 0.98, wingtip: 'blended', windshield: 'b747_upper', engineStyle: 'turbofan_quad' },
    quadjet: { fleetClass: 'Widebody Quadjet', visualScale: 0.95, wingtip: 'blended', windshield: 'a320_classic', engineStyle: 'turbofan_quad' },
    widebody: { fleetClass: 'Widebody Twinjet', visualScale: 0.93, wingtip: 'blended', windshield: 'a320_classic', engineStyle: 'turbofan_large' },
    narrowbody: { fleetClass: 'Narrowbody Jet', visualScale: 0.80, wingtip: 'sharklet', windshield: 'a320_classic', engineStyle: 'turbofan_std' },
    regional_jet: { fleetClass: 'Regional Jet', visualScale: 0.73, wingtip: 'blended', windshield: 'bizjet', engineStyle: 'rear_jet' },
    turboprop: { fleetClass: 'Regional Turboprop', visualScale: 0.72, wingtip: 'straight', windshield: 'turboprop', engineStyle: 'turboprop' },
    bizjet: { fleetClass: 'Business Jet', visualScale: 0.66, wingtip: 'blended', windshield: 'bizjet', engineStyle: 'rear_jet' },
    light_prop: { fleetClass: 'Light Propeller Aircraft', visualScale: 0.58, wingtip: 'straight', windshield: 'turboprop', engineStyle: 'piston_nose' },
    helicopter: { fleetClass: 'Rotorcraft / Helicopter', visualScale: 0.60, wingtip: 'straight', windshield: 'bizjet', engineStyle: 'rotor' },
    fighter: { fleetClass: 'Tactical Jet', visualScale: 0.66, wingtip: 'straight', windshield: 'bizjet', engineStyle: 'turbofan_std' },
  };
  const def = fallbackDefaults[shape];
  return {
    code: normalized || 'UNKN',
    model: normalized ? `Aircraft Type ${normalized}` : 'Unknown Aircraft Type',
    manufacturer: 'Aviation Fleet',
    fleetClass: def.fleetClass,
    shape,
    engines: shape === 'helicopter' ? 'Rotorcraft' : shape === 'turboprop' ? 'Turboprop' : 'Jet',
    wingspanM: shape === 'widebody' ? 62 : shape === 'turboprop' ? 27 : 35,
    lengthM: shape === 'widebody' ? 65 : shape === 'turboprop' ? 27 : 38,
    visualScale: def.visualScale,
    wingtip: def.wingtip,
    windshield: def.windshield,
    engineStyle: def.engineStyle,
  };
}
