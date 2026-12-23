// src/utils/inventoryHelper.js
// Dynamic Floor-wise Real Estate Inventory Management Engine

const STORAGE_KEY_INVENTORY = 'tabadaya_flats_inventory_v2';
const STORAGE_KEY_MEETINGS = 'tabadaya_meetings_v2';
const STORAGE_KEY_ACTIVITIES = 'tabadaya_recent_activities_v2';

const CONFIGURATIONS = ['2 BHK', '3 BHK', '3 BHK + Servant', '4 BHK Luxury', '4 BHK Penthouse'];
const AREAS = ['1,150 sq.ft', '1,450 sq.ft', '1,680 sq.ft', '2,100 sq.ft', '2,850 sq.ft'];
const PRICES = ['₹1.15 Cr', '₹1.40 Cr', '₹1.65 Cr', '₹2.10 Cr', '₹2.85 Cr'];
const NUMERIC_PRICES = [11500000, 14000000, 16500000, 21000000, 28500000];

/**
 * Generates a full tower of flats with floor-wise unit breakdown
 * @param {string} towerPrefix - e.g. 'A', 'B'
 * @param {number} numFloors - total number of floors
 * @param {number} flatsPerFloor - number of flats on each floor
 * @param {boolean} allAvailable - if true, all units start as 🟢 Available
 */
export const generateTowerFlats = (towerPrefix = 'A', numFloors = 20, flatsPerFloor = 8, allAvailable = false) => {
  const flats = [];

  for (let floor = numFloors; floor >= 1; floor--) {
    for (let unit = 1; unit <= flatsPerFloor; unit++) {
      const floorStr = String(floor).padStart(2, '0');
      const unitStr = String(unit).padStart(2, '0');
      const flatNumber = `${towerPrefix}-${floorStr}${unitStr}`;

      const specIdx = (unit - 1) % CONFIGURATIONS.length;
      const config = floor >= numFloors ? '4 BHK Penthouse' : CONFIGURATIONS[specIdx];
      const area = floor >= numFloors ? '3,400 sq.ft' : AREAS[specIdx];
      const price = floor >= numFloors ? '₹3.40 Cr' : PRICES[specIdx];
      const numericPrice = floor >= numFloors ? 34000000 : NUMERIC_PRICES[specIdx];

      let status = 'Available';
      let customer = { name: '', phone: '', email: '' };
      let booking = {
        bookingDate: '',
        bookingAmount: '',
        paymentStatus: '',
        bookingExpiry: '',
        documents: {
          agreement: 'Pending',
          kyc: 'Pending',
          bookingForm: 'Pending',
          saleDeed: 'Pending'
        }
      };

      if (!allAvailable) {
        // Deterministic realistic initial status distribution:
        const seed = (floor * 13 + unit * 7) % 100;
        if (seed < 55) {
          status = 'Sold';
          customer = {
            name: ['Rahul Sharma', 'Amit Roy', 'Priya Sengupta', 'Debashis Patnaik', 'Sneha Kapoor'][(floor + unit) % 5],
            phone: '+91 98301 ' + String(10000 + (floor * 10 + unit)),
            email: 'client' + (floor + unit) + '@gmail.com'
          };
          booking = {
            bookingDate: `${((floor * 3 + unit) % 28) + 1} Aug 2026`,
            bookingAmount: '₹10,00,000',
            paymentStatus: seed % 2 === 0 ? '100% Completed' : '80% Completed',
            bookingExpiry: '',
            documents: {
              agreement: 'Completed',
              kyc: 'Completed',
              bookingForm: 'Completed',
              saleDeed: seed % 2 === 0 ? 'Completed' : 'Pending'
            }
          };
        } else if (seed >= 55 && seed < 70) {
          status = 'Under Booking';
          customer = {
            name: ['Vikram Malhotra', 'Ananya Das', 'Tanvi Agarwal', 'Meera Mukherjee'][(floor + unit) % 4],
            phone: '+91 98210 ' + String(20000 + (floor * 10 + unit)),
            email: 'booking' + (floor + unit) + '@outlook.com'
          };
          booking = {
            bookingDate: '28 Sep 2026',
            bookingAmount: '₹5,00,000',
            paymentStatus: 'Payment Pending',
            bookingExpiry: '15 Oct 2026',
            documents: {
              agreement: 'Pending',
              kyc: 'Completed',
              bookingForm: 'Completed',
              saleDeed: 'Pending'
            }
          };
        }
      }

      flats.push({
        flatNumber,
        floor,
        unitIndex: unit,
        configuration: config,
        area,
        price,
        numericPrice,
        status, // 'Available' | 'Under Booking' | 'Sold'
        customer,
        booking
      });
    }
  }

  return flats;
};

/**
 * Initializes project inventory using ONLY real backend properties.
 * Cleans up any stale hardcoded demo projects from local storage.
 */
export const initializeProjectInventory = (projects = []) => {
  const savedInventory = localStorage.getItem(STORAGE_KEY_INVENTORY);
  let inventoryMap = {};
  if (savedInventory) {
    try {
      inventoryMap = JSON.parse(savedInventory);
    } catch (e) {
      console.warn('Failed to parse local inventory cache', e);
    }
  }

  // Purge any old static demo project IDs
  const dummyIds = [
    'prj-skyline-residency',
    'prj-green-valley',
    'prj-urban-heights',
    'prj-lake-view-towers',
    'prj-0',
    'prj-1',
    'prj-2',
    'prj-3'
  ];
  let cacheModified = false;
  dummyIds.forEach((id) => {
    if (inventoryMap[id]) {
      delete inventoryMap[id];
      cacheModified = true;
    }
  });
  if (cacheModified) {
    try {
      localStorage.setItem(STORAGE_KEY_INVENTORY, JSON.stringify(inventoryMap));
    } catch (e) {
      // ignore
    }
  }

  // Use ONLY real properties provided by backend or added by manager.
  // NO demo projects auto-created!
  const sourceProjects = Array.isArray(projects) ? projects : [];

  return sourceProjects.map((p, pIdx) => {
    const projectId = String(p._id || p.id || `real-prj-${pIdx}`);

    // If cached in localStorage with updated tower flats, restore exact state
    if (inventoryMap[projectId] && inventoryMap[projectId].towers?.length > 0) {
      return {
        ...p,
        ...inventoryMap[projectId],
        _id: projectId
      };
    }

    // If property already has towers from backend database
    if (p.towers && p.towers.length > 0 && p.towers[0].flats?.length > 0) {
      return {
        ...p,
        _id: projectId
      };
    }

    // Generate tower based on property's configured floors or default to 20 floors x 8 flats
    const floorCount = p.numFloors || 20;
    const flatsCount = p.flatsPerFloor || 8;
    const towerAFlats = generateTowerFlats('A', floorCount, flatsCount, false);

    const towers = [
      {
        name: 'Tower A',
        totalFloors: floorCount,
        flatsPerFloor: flatsCount,
        flats: towerAFlats
      }
    ];

    const projectType = p.projectType || (p.category === 'Commercial'
      ? 'Grade-A Commercial IT & Financial Plaza'
      : p.category === 'Villa'
      ? 'Ultra-Luxury Waterfront Villas'
      : 'Panoramic High-Rise Residences');

    const resolvedAddress = p.address || p.locationDetails?.fullAddress || 'Patia Corridor';
    const resolvedCity = p.city || p.locationDetails?.city || 'Bhubaneswar';
    const resolvedPinCode = p.locationDetails?.pinCode || p.pinCode || '751024';
    const resolvedState = p.locationDetails?.state || p.state || 'Odisha';

    const locationDetails = {
      fullAddress: p.locationDetails?.fullAddress || resolvedAddress,
      area: p.locationDetails?.area || 'Patia',
      city: resolvedCity,
      state: resolvedState,
      pinCode: resolvedPinCode,
      landmark: p.locationDetails?.landmark || '',
      mapUrl: p.locationDetails?.mapUrl || `https://maps.google.com/?q=${encodeURIComponent(resolvedAddress + ' ' + resolvedCity)}`
    };

    const enhanced = {
      ...p,
      _id: projectId,
      projectType,
      possessionDate: p.possessionDate || p.expectedCompletionDate || 'December 2027',
      reraNumber: p.reraNumber || `RERA/PRJ/2026/0${100 + pIdx}`,
      locationDetails,
      towers,
      amenities: p.amenities && p.amenities.length > 0 ? p.amenities : [
        'Clubhouse & Infinity Pool',
        '24/7 Multi-Tier Security',
        'EV Vehicle Charging Bays',
        'Landscaped Zen Garden',
        'Private Elevators & Concierge'
      ],
      keyHighlights: p.keyHighlights && p.keyHighlights.length > 0 ? p.keyHighlights : [
        'Vastu-compliant architectural layouts with 100% natural cross-ventilation',
        'Seismic Zone-V resistant structural framing with M50 grade concrete',
        'Triple-height grand entrance lobby with Italian statuario marble accents'
      ],
      nearbyLocations: p.nearbyLocations && p.nearbyLocations.length > 0 ? p.nearbyLocations : [
        'Infocity IT & Financial District — 5 mins (1.8 km)',
        'Multispecialty Hospital — 8 mins (3.2 km)',
        'International Airport — 18 mins (9.5 km)'
      ],
      connectivity: p.connectivity && p.connectivity.length > 0 ? p.connectivity : [
        'Direct frontage on 200-ft 6-Lane Expressway Corridor',
        'Upcoming Phase-1 Metro Line Station right outside the gate'
      ]
    };

    inventoryMap[projectId] = enhanced;
    return enhanced;
  });
};

/**
 * Saves current projects inventory to localStorage
 */
export const saveInventoryCache = (projects = []) => {
  const map = {};
  projects.forEach((p) => {
    const id = String(p._id || p.id);
    map[id] = p;
  });
  localStorage.setItem(STORAGE_KEY_INVENTORY, JSON.stringify(map));
};

/**
 * Calculates inventory metrics dynamically
 */
export const calculateInventoryMetrics = (projects = [], selectedProjectId = 'all', selectedTower = 'all') => {
  let targetProjects = projects;
  if (selectedProjectId && selectedProjectId !== 'all') {
    targetProjects = projects.filter((p) => String(p._id || p.id) === String(selectedProjectId));
  }

  let totalFlats = 0;
  let soldCount = 0;
  let underBookingCount = 0;
  let availableCount = 0;

  targetProjects.forEach((p) => {
    (p.towers || []).forEach((t) => {
      if (selectedTower !== 'all' && t.name !== selectedTower) return;

      (t.flats || []).forEach((f) => {
        totalFlats++;
        if (f.status === 'Sold') soldCount++;
        else if (f.status === 'Under Booking') underBookingCount++;
        else availableCount++;
      });
    });
  });

  return {
    totalProjects: selectedProjectId === 'all' ? projects.length : 1,
    filteredProjectsCount: targetProjects.length,
    totalFlats,
    soldCount,
    underBookingCount,
    availableCount,
    soldPercentage: totalFlats > 0 ? Math.round((soldCount / totalFlats) * 100) : 0,
    availablePercentage: totalFlats > 0 ? Math.round((availableCount / totalFlats) * 100) : 0,
    underBookingPercentage: totalFlats > 0 ? Math.round((underBookingCount / totalFlats) * 100) : 0
  };
};

/**
 * Dynamically adds a new floor to a tower
 */
export const addFloorToTower = (tower, towerPrefix = 'A') => {
  if (!tower) return tower;
  const currentFloors = tower.totalFloors || (tower.flats?.reduce((m, f) => Math.max(m, f.floor), 0) || 0);
  const newFloorNumber = currentFloors + 1;
  const flatsPerFloor = tower.flatsPerFloor || 8;

  const newFlats = [];
  for (let unit = 1; unit <= flatsPerFloor; unit++) {
    const floorStr = String(newFloorNumber).padStart(2, '0');
    const unitStr = String(unit).padStart(2, '0');
    const flatNumber = `${towerPrefix}-${floorStr}${unitStr}`;

    const specIdx = (unit - 1) % CONFIGURATIONS.length;
    newFlats.push({
      flatNumber,
      floor: newFloorNumber,
      unitIndex: unit,
      configuration: newFloorNumber >= 20 ? '4 BHK Penthouse' : CONFIGURATIONS[specIdx],
      area: newFloorNumber >= 20 ? '3,400 sq.ft' : AREAS[specIdx],
      price: newFloorNumber >= 20 ? '₹3.40 Cr' : PRICES[specIdx],
      numericPrice: newFloorNumber >= 20 ? 34000000 : NUMERIC_PRICES[specIdx],
      status: 'Available',
      customer: { name: '', phone: '', email: '' },
      booking: {
        bookingDate: '',
        bookingAmount: '',
        paymentStatus: '',
        bookingExpiry: '',
        documents: {
          agreement: 'Pending',
          kyc: 'Pending',
          bookingForm: 'Pending',
          saleDeed: 'Pending'
        }
      }
    });
  }

  return {
    ...tower,
    totalFloors: newFloorNumber,
    flats: [...newFlats, ...(tower.flats || [])]
  };
};

/**
 * Dynamically removes the top floor from a tower
 */
export const removeTopFloorFromTower = (tower) => {
  if (!tower || !tower.flats || tower.flats.length === 0) return tower;
  const currentFloors = tower.totalFloors || (tower.flats.reduce((m, f) => Math.max(m, f.floor), 0) || 1);
  if (currentFloors <= 1) return tower;

  const updatedFlats = tower.flats.filter((f) => f.floor !== currentFloors);
  return {
    ...tower,
    totalFloors: currentFloors - 1,
    flats: updatedFlats
  };
};

/**
 * Dynamically adds a new flat to a specific floor
 */
export const addFlatToSpecificFloor = (tower, floorNumber, towerPrefix = 'A') => {
  if (!tower) return tower;
  const floorFlats = (tower.flats || []).filter((f) => f.floor === floorNumber);
  const nextUnitIndex = floorFlats.length + 1;
  const floorStr = String(floorNumber).padStart(2, '0');
  const unitStr = String(nextUnitIndex).padStart(2, '0');
  const flatNumber = `${towerPrefix}-${floorStr}${unitStr}`;

  const specIdx = (nextUnitIndex - 1) % CONFIGURATIONS.length;
  const newFlat = {
    flatNumber,
    floor: floorNumber,
    unitIndex: nextUnitIndex,
    configuration: CONFIGURATIONS[specIdx],
    area: AREAS[specIdx],
    price: PRICES[specIdx],
    numericPrice: NUMERIC_PRICES[specIdx],
    status: 'Available',
    customer: { name: '', phone: '', email: '' },
    booking: {
      bookingDate: '',
      bookingAmount: '',
      paymentStatus: '',
      bookingExpiry: '',
      documents: {
        agreement: 'Pending',
        kyc: 'Pending',
        bookingForm: 'Pending',
        saleDeed: 'Pending'
      }
    }
  };

  return {
    ...tower,
    flats: [...(tower.flats || []), newFlat]
  };
};

/**
 * Reconfigures a tower's entire floor and flat structure
 */
export const reconfigureTowerLayout = (tower, towerLetter = 'A', newNumFloors = 20, newFlatsPerFloor = 8) => {
  if (!tower) return tower;
  const freshFlats = generateTowerFlats(towerLetter, newNumFloors, newFlatsPerFloor, true);

  return {
    ...tower,
    totalFloors: newNumFloors,
    flatsPerFloor: newFlatsPerFloor,
    flats: freshFlats
  };
};

/**
 * Default sample offline meetings
 */
export const getInitialMeetings = () => {
  const saved = localStorage.getItem(STORAGE_KEY_MEETINGS);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
  }

  return [
    {
      id: 'meet-1',
      customerName: 'Rahul Sharma',
      phone: '+91 98301 23456',
      email: 'rahul.sharma@gmail.com',
      projectName: 'Tabadaya Imperial Crest',
      flatNumber: 'A-1803',
      meetingType: 'Site Visit',
      date: '2026-10-12',
      time: '11:00 AM',
      location: 'Plot 104, Marine Drive Boulevard, Patia',
      attendees: 3,
      notes: 'Customer interested in reviewing structural concrete curing and marble slab samples.',
      status: 'Confirmed'
    },
    {
      id: 'meet-2',
      customerName: 'Amit Roy',
      phone: '+91 98210 98765',
      email: 'amit.roy@outlook.com',
      projectName: 'Tabadaya Imperial Crest',
      flatNumber: 'A-1204',
      meetingType: 'Office Meeting',
      date: '2026-10-18',
      time: '03:00 PM',
      location: 'Executive Conference Room 4B, Tabadaya HQ',
      attendees: 2,
      notes: 'Finalizing agreement terms and down-payment schedule for Penthouse unit.',
      status: 'Scheduled'
    }
  ];
};

export const saveMeetings = (meetings = []) => {
  localStorage.setItem(STORAGE_KEY_MEETINGS, JSON.stringify(meetings));
};

/**
 * Operational Recent Activity Feed
 */
export const getInitialActivities = () => {
  const saved = localStorage.getItem(STORAGE_KEY_ACTIVITIES);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
  }

  return [
    {
      id: 'act-1',
      type: 'sold',
      message: 'Flat A-1803 marked as SOLD',
      detail: 'Customer: Rahul Sharma',
      timestamp: '10 minutes ago',
      color: 'red'
    },
    {
      id: 'act-2',
      type: 'booking',
      message: 'Flat A-1204 moved to UNDER BOOKING',
      detail: 'Customer: Amit Roy',
      timestamp: '35 minutes ago',
      color: 'blue'
    },
    {
      id: 'act-3',
      type: 'media',
      message: 'New on-site inspection photo uploaded',
      detail: 'Tabadaya Imperial Crest (Level 4 Casting)',
      timestamp: '1 hour ago',
      color: 'gold'
    }
  ];
};

export const saveActivities = (activities = []) => {
  localStorage.setItem(STORAGE_KEY_ACTIVITIES, JSON.stringify(activities.slice(0, 30)));
};
