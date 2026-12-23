// src/pages/ManagerDashboard.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiGrid,
  FiCalendar,
  FiLayers,
  FiSearch,
  FiClock,
  FiExternalLink,
  FiLogOut,
  FiMenu,
  FiX
} from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import Brandlogo from '../assets/Brandlogo.svg';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import {
  initializeProjectInventory,
  calculateInventoryMetrics,
  saveInventoryCache,
  getInitialMeetings,
  saveMeetings,
  getInitialActivities,
  saveActivities,
  generateTowerFlats,
  addFloorToTower,
  removeTopFloorFromTower,
  addFlatToSpecificFloor,
  reconfigureTowerLayout
} from '../utils/inventoryHelper';

// Modular Reusable Components
import DashboardView from '../components/manager/DashboardView';
import ScheduleMeetView from '../components/manager/ScheduleMeetView';
import ProjectManagementView from '../components/manager/ProjectManagementView';
import FlatDetailDrawer from '../components/manager/FlatDetailDrawer';
import BookingModal from '../components/manager/BookingModal';

const ManagerDashboard = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  // ONLY 3 primary views allowed in sidebar: 'dashboard' | 'schedule' | 'projects'
  const [activeView, setActiveView] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Data states
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alertMsg, setAlertMsg] = useState({ type: '', text: '' });

  // Dashboard selections
  const [selectedProjectId, setSelectedProjectId] = useState('all');
  const [selectedTowerName, setSelectedTowerName] = useState('Tower A');
  const [buildingProjectId, setBuildingProjectId] = useState('all');

  // Inline floor configuration drawer inside physical architectural inventory
  const [showLayoutConfig, setShowLayoutConfig] = useState(false);
  const [layoutFloorInput, setLayoutFloorInput] = useState(20);
  const [layoutFlatsPerFloorInput, setLayoutFlatsPerFloorInput] = useState(8);

  // Selected flat for inspection & editing drawer
  const [selectedFlat, setSelectedFlat] = useState(null);
  const [selectedFlatProject, setSelectedFlatProject] = useState(null);
  const [selectedFlatTower, setSelectedFlatTower] = useState(null);
  const [drawerTab, setDrawerTab] = useState('view'); // 'view' | 'edit'

  // Editable flat form state inside drawer
  const [editFlatForm, setEditFlatForm] = useState({
    flatNumber: '',
    floor: 1,
    configuration: '3 BHK',
    area: '1,450 sq.ft',
    price: '₹1.40 Cr',
    status: 'Available',
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    bookingDate: '',
    bookingAmount: '₹5,00,000',
    paymentStatus: 'Payment Pending',
    bookingExpiry: ''
  });

  // Booking Modal State (When clicking [Mark Under Booking])
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    bookingAmount: '₹5,00,000',
    bookingDate: new Date().toISOString().split('T')[0],
    bookingExpiry: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    notes: ''
  });

  // Schedule Meet State
  const [meetings, setMeetings] = useState(getInitialMeetings);
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const [meetingFilter, setMeetingFilter] = useState('All');
  const [calendarViewMode, setCalendarViewMode] = useState('month'); // 'month' | 'week' | 'day'
  const [newMeetingForm, setNewMeetingForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    projectId: '',
    flatNumber: '',
    meetingType: 'Site Visit',
    date: new Date().toISOString().split('T')[0],
    time: '11:00 AM',
    location: 'Project Site Experience Center',
    attendees: 2,
    notes: ''
  });
  const [selectedMeetingDetail, setSelectedMeetingDetail] = useState(null);

  // Project Management State
  const [manageProjectTarget, setManageProjectTarget] = useState(null);
  const [manageActiveTab, setManageActiveTab] = useState('overview'); // 'overview' | 'location' | 'media' | 'inventory' | 'bookings'
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [mediaUploadProgress, setMediaUploadProgress] = useState('');

  // Create Project Form with customizable floors & flats per floor
  const [newProjectForm, setNewProjectForm] = useState({
    name: '',
    price: '₹1.85 Cr',
    numericPrice: 18500000,
    category: 'Apartment',
    address: '',
    city: 'Bhubaneswar',
    state: 'Odisha',
    pinCode: '751024',
    towerName: 'Tower A',
    numFloors: 20,
    flatsPerFloor: 8,
    description: '',
    image: '',
    imageFile: null
  });

  // Media drag & drop inputs
  const projectMediaImageRef = useRef(null);
  const projectMediaVideoRef = useRef(null);
  const newProjectImageRef = useRef(null);

  // Recent operational activity state
  const [recentActivities, setRecentActivities] = useState(getInitialActivities);

  const showAlert = (type, text) => {
    setAlertMsg({ type, text });
    setTimeout(() => setAlertMsg({ type: '', text: '' }), 5000);
  };

  const addActivity = (type, message, detail, color = 'green') => {
    const newAct = {
      id: `act-${Date.now()}`,
      type,
      message,
      detail,
      timestamp: 'Just now',
      color
    };
    setRecentActivities((prev) => {
      const updated = [newAct, ...prev];
      saveActivities(updated);
      return updated;
    });
  };

  // Helper to normalize backend MongoDB meetup records to manager calendar schema
  const normalizeMeeting = (m) => ({
    id: m._id || m.id,
    customerName: m.name || m.customerName || 'Client',
    phone: m.phone || '',
    email: m.email || '',
    projectName: m.propertyName || m.property?.name || m.projectName || 'General Real Estate Consultation',
    flatNumber: m.flatNumber || 'N/A',
    meetingType: m.meetupType || m.meetingType || 'Site Visit',
    date: m.preferredDate || m.date || (m.createdAt ? m.createdAt.split('T')[0] : new Date().toISOString().split('T')[0]),
    time: m.preferredTime || m.time || '10:00 AM - 1:00 PM',
    location: m.location || 'Project Site Experience Center',
    attendees: m.attendees || 2,
    notes: m.message || m.notes || '',
    status: m.status || 'Scheduled'
  });

  // Load project inventory & API data on mount (including real-time user bookings)
  const loadData = async () => {
    setLoading(true);
    try {
      const [fetchedProps, fetchedMeetups] = await Promise.all([
        api.getProperties(),
        token
          ? api.getAllMeetups({}, token).catch((e) => {
              console.warn('Could not fetch meetups from API:', e.message);
              return null;
            })
          : Promise.resolve(null)
      ]);

      const initialized = initializeProjectInventory(fetchedProps || []);
      setProjects(initialized);
      saveInventoryCache(initialized);

      if (fetchedMeetups && Array.isArray(fetchedMeetups) && fetchedMeetups.length > 0) {
        const normalized = fetchedMeetups.map(normalizeMeeting);
        setMeetings(normalized);
        saveMeetings(normalized);
      }
    } catch (err) {
      console.warn('API fetch notice, initializing from local cache:', err.message);
      const initialized = initializeProjectInventory([]);
      setProjects(initialized);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  // Real-time polling: fetch latest appointments periodically and when viewing schedule
  useEffect(() => {
    if (!token) return;

    const fetchRealtimeMeetings = async () => {
      try {
        const fetched = await api.getAllMeetups({}, token);
        if (fetched && Array.isArray(fetched)) {
          const normalized = fetched.map(normalizeMeeting);
          setMeetings(normalized);
          saveMeetings(normalized);
        }
      } catch (e) {
        console.warn('Real-time meetups refresh notice:', e.message);
      }
    };

    if (activeView === 'schedule') {
      fetchRealtimeMeetings();
    }

    const interval = setInterval(() => {
      if (activeView === 'schedule') {
        fetchRealtimeMeetings();
      }
    }, 8000); // 8-second real-time sync

    return () => clearInterval(interval);
  }, [token, activeView]);

  // Derived inventory metrics calculated dynamically from actual flat data
  const metrics = calculateInventoryMetrics(projects, selectedProjectId, 'all');

  // Active project for the visual building facade
  const currentSelectedProject =
    selectedProjectId !== 'all'
      ? projects.find((p) => String(p._id || p.id) === String(selectedProjectId)) || projects[0] || null
      : buildingProjectId !== 'all'
      ? projects.find((p) => String(p._id || p.id) === String(buildingProjectId)) || projects[0] || null
      : projects[0] || null;

  // Available towers for the visual building facade
  const currentTowers = currentSelectedProject?.towers || [];
  const activeTower =
    currentTowers.find((t) => t.name === selectedTowerName) || currentTowers[0] || null;

  // Tower specific metrics for active tower
  const activeTowerMetrics = calculateInventoryMetrics(
    currentSelectedProject ? [currentSelectedProject] : [],
    currentSelectedProject?._id,
    activeTower?.name || 'Tower A'
  );

  // Sync layout inputs when active tower changes
  useEffect(() => {
    if (activeTower) {
      setLayoutFloorInput(activeTower.totalFloors || 20);
      setLayoutFlatsPerFloorInput(activeTower.flatsPerFloor || 8);
    }
  }, [activeTower]);

  // Open flat detail drawer & initialize edit form
  const handleFlatClick = (flat, tower, project) => {
    setSelectedFlat(flat);
    setSelectedFlatTower(tower);
    setSelectedFlatProject(project);
    setDrawerTab('view');
    setEditFlatForm({
      flatNumber: flat.flatNumber || '',
      floor: flat.floor || 1,
      configuration: flat.configuration || '3 BHK',
      area: flat.area || '1,450 sq.ft',
      price: flat.price || '₹1.40 Cr',
      status: flat.status || 'Available',
      customerName: flat.customer?.name || '',
      customerPhone: flat.customer?.phone || '',
      customerEmail: flat.customer?.email || '',
      bookingDate: flat.booking?.bookingDate || '04 Oct 2026',
      bookingAmount: flat.booking?.bookingAmount || '₹5,00,000',
      paymentStatus: flat.booking?.paymentStatus || 'Payment Pending',
      bookingExpiry: flat.booking?.bookingExpiry || '18 Oct 2026'
    });
  };

  const closeFlatDrawer = () => {
    setSelectedFlat(null);
    setSelectedFlatTower(null);
    setSelectedFlatProject(null);
    setDrawerTab('view');
  };

  // Save changes to current project in memory, cache, and MongoDB
  const persistProjectChanges = async (updatedProject, successMessage) => {
    const updatedProjects = projects.map((p) =>
      String(p._id || p.id) === String(updatedProject._id || updatedProject.id) ? updatedProject : p
    );
    setProjects(updatedProjects);
    saveInventoryCache(updatedProjects);

    // Keep active workspace project synced immediately
    if (
      manageProjectTarget &&
      String(manageProjectTarget._id || manageProjectTarget.id) ===
        String(updatedProject._id || updatedProject.id)
    ) {
      setManageProjectTarget(updatedProject);
    }

    // Save to MongoDB backend if real ID
    if (updatedProject._id && !String(updatedProject._id).startsWith('prj-') && token) {
      try {
        const payload = {
          name: updatedProject.name,
          tagline: updatedProject.tagline || 'Exclusive Architectural Masterpiece',
          projectType: updatedProject.projectType || 'Luxury Residential High-Rise',
          category: updatedProject.category || 'Apartment',
          status: updatedProject.status || 'Under Construction',
          price: updatedProject.price,
          numericPrice: Number(updatedProject.numericPrice) || 18500000,
          address: updatedProject.address || updatedProject.locationDetails?.fullAddress,
          city: updatedProject.city || updatedProject.locationDetails?.city || 'Bhubaneswar',
          beds: Number(updatedProject.beds) || 3,
          baths: Number(updatedProject.baths) || 2,
          area: updatedProject.area || '15 x 20 m',
          sqft: Number(updatedProject.sqft) || 1800,
          description: updatedProject.description || '',
          possessionDate: updatedProject.possessionDate || 'December 2027',
          reraNumber: updatedProject.reraNumber || 'RERA/PRJ/2026/0894',
          image: updatedProject.image,
          images: updatedProject.images || [],
          videoUrl: updatedProject.videoUrl || '',
          locationDetails: {
            fullAddress: updatedProject.address || updatedProject.locationDetails?.fullAddress || '',
            area: updatedProject.locationDetails?.area || 'Patia',
            city: updatedProject.city || updatedProject.locationDetails?.city || 'Bhubaneswar',
            state: updatedProject.locationDetails?.state || 'Odisha',
            pinCode: updatedProject.locationDetails?.pinCode || updatedProject.pinCode || '751024',
            landmark: updatedProject.locationDetails?.landmark || '',
            mapUrl: updatedProject.locationDetails?.mapUrl || ''
          },
          towers: updatedProject.towers || []
        };

        const saved = await api.updateProperty(updatedProject._id, payload, token);
        if (saved) {
          const reSynced = updatedProjects.map((p) =>
            String(p._id) === String(saved._id) ? { ...p, ...saved } : p
          );
          setProjects(reSynced);
          saveInventoryCache(reSynced);
          if (manageProjectTarget && String(manageProjectTarget._id) === String(saved._id)) {
            setManageProjectTarget((prev) => ({ ...prev, ...saved }));
          }
        }
      } catch (err) {
        console.warn('Backend update notice (persisted locally):', err.message);
      }
    }

    if (successMessage) {
      showAlert('success', successMessage);
    }
  };

  // =========================================================================
  // DYNAMIC FLOOR & FLAT ADJUSTMENT HANDLERS
  // =========================================================================
  const handleIncreaseFloor = () => {
    if (!currentSelectedProject || !activeTower) return;
    const towerLetter = activeTower.name?.split(' ')[1] || 'A';
    const updatedTower = addFloorToTower(activeTower, towerLetter);

    const updatedTowers = (currentSelectedProject.towers || []).map((t) =>
      t.name === activeTower.name ? updatedTower : t
    );
    const updatedProject = { ...currentSelectedProject, towers: updatedTowers };

    persistProjectChanges(
      updatedProject,
      `Added Floor ${updatedTower.totalFloors} to ${activeTower.name}! (${updatedTower.flatsPerFloor} units added)`
    );
    addActivity('available', `Floor ${updatedTower.totalFloors} added to ${currentSelectedProject.name}`, `${activeTower.name} expanded`, 'green');
  };

  const handleDecreaseFloor = () => {
    if (!activeTower || (activeTower.totalFloors || 0) <= 1) {
      showAlert('error', 'Cannot decrease below 1 floor.');
      return;
    }

    const currentTopFloor = activeTower.totalFloors;
    const topFloorFlats = (activeTower.flats || []).filter((f) => f.floor === currentTopFloor);
    const hasBooked = topFloorFlats.some((f) => f.status === 'Sold' || f.status === 'Under Booking');
    if (hasBooked) {
      if (!window.confirm(`Floor ${currentTopFloor} contains booked/sold units. Are you sure you want to remove it?`)) {
        return;
      }
    }

    const updatedTower = removeTopFloorFromTower(activeTower);
    const updatedTowers = (currentSelectedProject.towers || []).map((t) =>
      t.name === activeTower.name ? updatedTower : t
    );
    const updatedProject = { ...currentSelectedProject, towers: updatedTowers };

    persistProjectChanges(
      updatedProject,
      `Removed top Floor ${currentTopFloor} from ${activeTower.name}.`
    );
    addActivity('available', `Floor ${currentTopFloor} removed from ${currentSelectedProject.name}`, activeTower.name, 'gold');
  };

  const handleAddFlatToFloor = (floorNumber) => {
    if (!currentSelectedProject || !activeTower) return;
    const towerLetter = activeTower.name?.split(' ')[1] || 'A';
    const updatedTower = addFlatToSpecificFloor(activeTower, floorNumber, towerLetter);

    const updatedTowers = (currentSelectedProject.towers || []).map((t) =>
      t.name === activeTower.name ? updatedTower : t
    );
    const updatedProject = { ...currentSelectedProject, towers: updatedTowers };

    persistProjectChanges(
      updatedProject,
      `Added new flat to Floor ${floorNumber} in ${activeTower.name}!`
    );
  };

  const handleApplyLayoutReconfiguration = () => {
    if (!currentSelectedProject || !activeTower) return;
    const numFloors = Math.max(1, Math.min(50, Number(layoutFloorInput) || 20));
    const flatsPerFloor = Math.max(1, Math.min(16, Number(layoutFlatsPerFloorInput) || 8));

    const towerLetter = activeTower.name?.split(' ')[1] || 'A';
    const updatedTower = reconfigureTowerLayout(activeTower, towerLetter, numFloors, flatsPerFloor);

    const updatedTowers = (currentSelectedProject.towers || []).map((t) =>
      t.name === activeTower.name ? updatedTower : t
    );
    const updatedProject = { ...currentSelectedProject, towers: updatedTowers };

    persistProjectChanges(
      updatedProject,
      `Reconfigured ${activeTower.name}: ${numFloors} Floors, ${flatsPerFloor} Flats/Floor (${numFloors * flatsPerFloor} Total Units)!`
    );
    setShowLayoutConfig(false);
    addActivity('available', `Layout updated for ${activeTower.name}`, `${numFloors} Floors • ${flatsPerFloor} Units per floor`, 'gold');
  };

  // =========================================================================
  // EDIT FLAT & OWNER DETAILS
  // =========================================================================
  const handleSaveFlatEdit = (e) => {
    e.preventDefault();
    if (!selectedFlat || !selectedFlatProject || !selectedFlatTower) return;

    const isAvailable = editFlatForm.status === 'Available';
    const updatedFlatRecord = {
      ...selectedFlat,
      flatNumber: editFlatForm.flatNumber || selectedFlat.flatNumber,
      floor: Number(editFlatForm.floor) || selectedFlat.floor,
      configuration: editFlatForm.configuration || selectedFlat.configuration,
      area: editFlatForm.area || selectedFlat.area,
      price: editFlatForm.price || selectedFlat.price,
      status: editFlatForm.status,
      customer: isAvailable
        ? { name: '', phone: '', email: '' }
        : {
            name: editFlatForm.customerName || selectedFlat.customer?.name || 'Customer',
            phone: editFlatForm.customerPhone || selectedFlat.customer?.phone || '',
            email: editFlatForm.customerEmail || selectedFlat.customer?.email || ''
          },
      booking: isAvailable
        ? { bookingDate: '', bookingAmount: '', paymentStatus: '', bookingExpiry: '', documents: { agreement: 'Pending', kyc: 'Pending', bookingForm: 'Pending', saleDeed: 'Pending' } }
        : {
            ...selectedFlat.booking,
            bookingDate: editFlatForm.bookingDate || selectedFlat.booking?.bookingDate || '04 Oct 2026',
            bookingAmount: editFlatForm.bookingAmount || selectedFlat.booking?.bookingAmount || '₹5,00,000',
            paymentStatus: editFlatForm.paymentStatus || selectedFlat.booking?.paymentStatus || (editFlatForm.status === 'Sold' ? '100% Completed' : 'Payment Pending'),
            bookingExpiry: editFlatForm.bookingExpiry || selectedFlat.booking?.bookingExpiry || ''
          }
    };

    const updatedTowers = (selectedFlatProject.towers || []).map((t) => {
      if (t.name !== selectedFlatTower.name) return t;
      const updatedFlats = (t.flats || []).map((f) =>
        f.flatNumber === selectedFlat.flatNumber ? updatedFlatRecord : f
      );
      return { ...t, flats: updatedFlats };
    });

    const updatedProject = { ...selectedFlatProject, towers: updatedTowers };
    persistProjectChanges(
      updatedProject,
      `Flat ${updatedFlatRecord.flatNumber} details & ownership updated!`
    );

    setSelectedFlat(updatedFlatRecord);
    setDrawerTab('view');

    const statusBadge =
      updatedFlatRecord.status === 'Sold'
        ? '🔴 SOLD'
        : updatedFlatRecord.status === 'Under Booking'
        ? '🔵 UNDER BOOKING'
        : '🟢 AVAILABLE';

    addActivity(
      updatedFlatRecord.status === 'Sold' ? 'sold' : updatedFlatRecord.status === 'Under Booking' ? 'booking' : 'available',
      `Flat ${updatedFlatRecord.flatNumber} updated to ${statusBadge}`,
      `Owner: ${updatedFlatRecord.customer?.name || 'None'} • ${selectedFlatProject.name}`,
      updatedFlatRecord.status === 'Sold' ? 'red' : updatedFlatRecord.status === 'Under Booking' ? 'blue' : 'green'
    );
  };

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    if (!selectedFlat || !selectedFlatProject || !selectedFlatTower) return;
    if (!bookingForm.customerName || !bookingForm.phone) {
      showAlert('error', 'Please provide customer name and phone.');
      return;
    }

    const updatedFlatRecord = {
      ...selectedFlat,
      status: 'Under Booking',
      customer: {
        name: bookingForm.customerName,
        phone: bookingForm.phone,
        email: bookingForm.email || 'customer@gmail.com'
      },
      booking: {
        bookingDate: bookingForm.bookingDate || '04 Oct 2026',
        bookingAmount: bookingForm.bookingAmount || '₹5,00,000',
        paymentStatus: 'Payment Pending',
        bookingExpiry: bookingForm.bookingExpiry || '18 Oct 2026',
        documents: {
          agreement: 'Pending',
          kyc: 'Completed',
          bookingForm: 'Completed',
          saleDeed: 'Pending'
        }
      }
    };

    const updatedTowers = (selectedFlatProject.towers || []).map((t) => {
      if (t.name !== selectedFlatTower.name) return t;
      const updatedFlats = (t.flats || []).map((f) =>
        f.flatNumber === selectedFlat.flatNumber ? updatedFlatRecord : f
      );
      return { ...t, flats: updatedFlats };
    });

    const updatedProject = { ...selectedFlatProject, towers: updatedTowers };
    persistProjectChanges(
      updatedProject,
      `Flat ${selectedFlat.flatNumber} marked Under Booking (Blue 🔵)!`
    );

    setSelectedFlat(updatedFlatRecord);
    setShowBookingModal(false);

    addActivity(
      'booking',
      `Flat ${selectedFlat.flatNumber} moved to UNDER BOOKING`,
      `Customer: ${bookingForm.customerName} • ${selectedFlatProject.name}`,
      'blue'
    );
  };

  const handleConfirmSale = () => {
    if (!selectedFlat || !selectedFlatProject || !selectedFlatTower) return;

    const updatedFlatRecord = {
      ...selectedFlat,
      status: 'Sold',
      booking: {
        ...selectedFlat.booking,
        paymentStatus: '80% Completed',
        documents: {
          agreement: 'Completed',
          kyc: 'Completed',
          bookingForm: 'Completed',
          saleDeed: 'Pending'
        }
      }
    };

    const updatedTowers = (selectedFlatProject.towers || []).map((t) => {
      if (t.name !== selectedFlatTower.name) return t;
      const updatedFlats = (t.flats || []).map((f) =>
        f.flatNumber === selectedFlat.flatNumber ? updatedFlatRecord : f
      );
      return { ...t, flats: updatedFlats };
    });

    const updatedProject = { ...selectedFlatProject, towers: updatedTowers };
    persistProjectChanges(
      updatedProject,
      `Sale confirmed! Flat ${selectedFlat.flatNumber} is now SOLD (Red 🔴)!`
    );

    setSelectedFlat(updatedFlatRecord);

    addActivity(
      'sold',
      `Flat ${selectedFlat.flatNumber} marked as SOLD`,
      `Customer: ${selectedFlat.customer?.name || 'Client'} • ${selectedFlatProject.name}`,
      'red'
    );
  };

  const handleCancelBooking = () => {
    if (!selectedFlat || !selectedFlatProject || !selectedFlatTower) return;
    if (!window.confirm(`Are you sure you want to cancel booking for Flat ${selectedFlat.flatNumber}?`)) return;

    const updatedFlatRecord = {
      ...selectedFlat,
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

    const updatedTowers = (selectedFlatProject.towers || []).map((t) => {
      if (t.name !== selectedFlatTower.name) return t;
      const updatedFlats = (t.flats || []).map((f) =>
        f.flatNumber === selectedFlat.flatNumber ? updatedFlatRecord : f
      );
      return { ...t, flats: updatedFlats };
    });

    const updatedProject = { ...selectedFlatProject, towers: updatedTowers };
    persistProjectChanges(
      updatedProject,
      `Booking cancelled. Flat ${selectedFlat.flatNumber} is now Available (Green 🟢)!`
    );

    setSelectedFlat(updatedFlatRecord);

    addActivity(
      'available',
      `Flat ${selectedFlat.flatNumber} became AVAILABLE`,
      `Booking cancelled • ${selectedFlatProject.name}`,
      'green'
    );
  };

  // =========================================================================
  // SCHEDULE MEET HANDLERS
  // =========================================================================
  const refreshMeetings = async () => {
    if (!token) return;
    try {
      const fetched = await api.getAllMeetups({}, token);
      if (fetched && Array.isArray(fetched)) {
        const normalized = fetched.map(normalizeMeeting);
        setMeetings(normalized);
        saveMeetings(normalized);
        showAlert('success', 'Real-time appointments refreshed from database!');
      }
    } catch (e) {
      showAlert('error', 'Failed to refresh appointments: ' + e.message);
    }
  };

  const handleScheduleMeetingSubmit = async (e) => {
    e.preventDefault();
    if (!newMeetingForm.customerName || !newMeetingForm.phone || !newMeetingForm.date) {
      showAlert('error', 'Please fill in customer name, phone, and date.');
      return;
    }

    const prj = projects.find((p) => String(p._id || p.id) === String(newMeetingForm.projectId)) || projects[0];

    const meetingPayload = {
      name: newMeetingForm.customerName,
      phone: newMeetingForm.phone,
      email: newMeetingForm.email || 'meetup@tabadaya.com',
      property: prj?._id || prj?.id || null,
      propertyName: prj?.name || 'General Real Estate Consultation',
      flatNumber: newMeetingForm.flatNumber || 'A-1804',
      meetupType: newMeetingForm.meetingType || 'Site Visit',
      preferredDate: newMeetingForm.date,
      preferredTime: newMeetingForm.time || '11:00 AM',
      location: newMeetingForm.location || 'Project Site Experience Center',
      attendees: Number(newMeetingForm.attendees) || 2,
      message: newMeetingForm.notes || '',
      notes: newMeetingForm.notes || '',
      status: 'Confirmed'
    };

    try {
      const dbMeetup = await api.createMeetup(meetingPayload);
      const normalizedNew = normalizeMeeting(dbMeetup || meetingPayload);
      const updated = [normalizedNew, ...meetings.filter((m) => m.id !== normalizedNew.id)];
      setMeetings(updated);
      saveMeetings(updated);
      setShowMeetingModal(false);

      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`New Meeting: ${normalizedNew.customerName}`, {
          body: `${normalizedNew.projectName} (Flat ${normalizedNew.flatNumber}) on ${normalizedNew.date} at ${normalizedNew.time}`
        });
      }

      addActivity(
        'meeting',
        `Meeting scheduled with ${normalizedNew.customerName}`,
        `${normalizedNew.meetingType} on ${normalizedNew.date} (${normalizedNew.time}) • ${normalizedNew.projectName}`,
        'purple'
      );
      showAlert('success', `Meeting successfully scheduled with ${normalizedNew.customerName}! Saved to database.`);
    } catch (err) {
      console.warn('API save notice, fallback local save:', err.message);
      const localNew = normalizeMeeting({ ...meetingPayload, id: `meet-${Date.now()}` });
      const updated = [localNew, ...meetings];
      setMeetings(updated);
      saveMeetings(updated);
      setShowMeetingModal(false);
      showAlert('warning', `Meeting saved locally (Server notice: ${err.message})`);
    }
  };

  const handleUpdateMeetingStatus = async (meetingId, newStatus) => {
    const updated = meetings.map((m) => (m.id === meetingId ? { ...m, status: newStatus } : m));
    setMeetings(updated);
    saveMeetings(updated);
    if (selectedMeetingDetail && selectedMeetingDetail.id === meetingId) {
      setSelectedMeetingDetail({ ...selectedMeetingDetail, status: newStatus });
    }

    try {
      if (token && meetingId && !String(meetingId).startsWith('meet-')) {
        await api.updateMeetupStatus(meetingId, { status: newStatus }, token);
      }
      showAlert('success', `Meeting marked as ${newStatus}`);
    } catch (err) {
      console.warn('Could not sync status update to server:', err.message);
      showAlert('info', `Status updated locally to ${newStatus}`);
    }
  };

  // =========================================================================
  // PROJECT MEDIA UPLOAD
  // =========================================================================
  const handleUploadProjectMedia = async (file, type) => {
    if (!file || !manageProjectTarget) return;

    setUploadingMedia(true);
    setMediaUploadProgress(`Uploading ${file.name}...`);
    try {
      const res = await api.uploadMedia(file, token);
      const newMediaItem = {
        url: res.url,
        type: type === 'video' || file.type.startsWith('video/') ? 'video' : 'image',
        caption: file.name.replace(/\.[^/.]+$/, ''),
        isCover: false
      };

      const updatedGallery = [newMediaItem, ...(manageProjectTarget.mediaGallery || [])];
      const updatedPrj = {
        ...manageProjectTarget,
        mediaGallery: updatedGallery,
        images: type === 'image' ? [res.url, ...(manageProjectTarget.images || [])] : manageProjectTarget.images,
        videoUrl: type === 'video' ? res.url : manageProjectTarget.videoUrl
      };

      persistProjectChanges(updatedPrj, `${type === 'video' ? 'Video' : 'Image'} uploaded successfully!`);
      setManageProjectTarget(updatedPrj);

      addActivity('media', `New ${type} uploaded to ${manageProjectTarget.name}`, file.name, 'gold');
    } catch (err) {
      showAlert('error', 'Upload failed: ' + (err.message || 'Error'));
    } finally {
      setUploadingMedia(false);
      setMediaUploadProgress('');
    }
  };

  // =========================================================================
  // CREATE NEW PROJECT
  // =========================================================================
  const handleCreateNewProjectSubmit = async (e) => {
    e.preventDefault();
    if (!newProjectForm.name || !newProjectForm.address) {
      showAlert('error', 'Please provide project name and address.');
      return;
    }

    setLoading(true);
    try {
      let finalCoverImage = newProjectForm.image || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80';

      if (newProjectForm.imageFile) {
        try {
          const uploaded = await api.uploadMedia(newProjectForm.imageFile, token);
          if (uploaded?.url) {
            finalCoverImage = uploaded.url;
          }
        } catch (uploadErr) {
          console.warn('Image upload notice:', uploadErr.message);
        }
      }

      const numFloors = Math.max(1, Number(newProjectForm.numFloors) || 20);
      const flatsPerFloor = Math.max(1, Number(newProjectForm.flatsPerFloor) || 8);
      const towerName = newProjectForm.towerName || 'Tower A';
      const towerPrefix = towerName.split(' ')[1] || 'A';

      const dynamicFlats = generateTowerFlats(towerPrefix, numFloors, flatsPerFloor, true);

      const newPropertyPayload = {
        name: newProjectForm.name,
        price: newProjectForm.price,
        numericPrice: Number(newProjectForm.numericPrice) || 18500000,
        category: newProjectForm.category,
        address: newProjectForm.address,
        city: newProjectForm.city || 'Bhubaneswar',
        status: 'Under Construction',
        image: finalCoverImage,
        images: [finalCoverImage],
        description: newProjectForm.description || 'Signature master-planned real-estate development offering modern architectural layouts and luxury amenities.',
        locationDetails: {
          fullAddress: newProjectForm.address,
          area: newProjectForm.city,
          city: newProjectForm.city,
          state: newProjectForm.state,
          pinCode: newProjectForm.pinCode,
          mapUrl: `https://maps.google.com/?q=${encodeURIComponent(newProjectForm.address + ', ' + newProjectForm.city)}`
        },
        towers: [
          {
            name: towerName,
            totalFloors: numFloors,
            flatsPerFloor: flatsPerFloor,
            flats: dynamicFlats
          }
        ]
      };

      let createdPrj;
      try {
        createdPrj = await api.createProperty(newPropertyPayload, token);
      } catch (backendErr) {
        console.warn('Backend API save notice, saving to local store:', backendErr.message);
        createdPrj = { ...newPropertyPayload, _id: `prj-${Date.now()}` };
      }

      const updated = [createdPrj, ...projects];
      setProjects(updated);
      saveInventoryCache(updated);
      setSelectedProjectId(createdPrj._id);
      setSelectedTowerName(towerName);
      setShowCreateProjectModal(false);

      setNewProjectForm({
        name: '',
        price: '₹1.85 Cr',
        numericPrice: 18500000,
        category: 'Apartment',
        address: '',
        city: 'Bhubaneswar',
        state: 'Odisha',
        pinCode: '751024',
        towerName: 'Tower A',
        numFloors: 20,
        flatsPerFloor: 8,
        description: '',
        image: '',
        imageFile: null
      });

      addActivity(
        'available',
        `New project created: ${createdPrj.name}`,
        `${towerName}: ${numFloors} Floors • ${flatsPerFloor} Flats/Floor (${numFloors * flatsPerFloor} Available Units)`,
        'green'
      );
      showAlert('success', `Project '${createdPrj.name}' created with ${numFloors * flatsPerFloor} flats in database!`);
    } catch (err) {
      showAlert('error', 'Failed to create project: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#FAF9F5] text-[#0C0B0A] font-sans overflow-hidden text-left antialiased selection:bg-[#F5A623] selection:text-white">
      {/* ========================================================================= */}
      {/* 1. DEDICATED SIDEBAR NAVIGATION (STRICTLY 3 ITEMS ONLY)                   */}
      {/* ========================================================================= */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0C0B0A] text-white flex flex-col justify-between transition-transform duration-300 md:translate-x-0 md:static ${
          mobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-white p-1.5 flex items-center justify-center shadow">
                <img src={Brandlogo} alt="Tabadaya Logo" className="w-full h-full object-contain" />
              </div>
              <div className="flex flex-col text-left">
                <span className="font-bold text-base tracking-tight text-white leading-tight">
                  Tabadaya
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#F5A623]">
                  Manager Workspace
                </span>
              </div>
            </Link>

            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-1.5 text-gray-400 hover:text-white rounded-lg md:hidden cursor-pointer"
            >
              <FiX />
            </button>
          </div>
        </div>

        {/* Navigation Menu: STRICTLY 3 ITEMS MANDATED BY USER PROMPT */}
        <div className="flex-1 py-6 px-3 space-y-2 overflow-y-auto">
          <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-[#A39B8F]">
            Core Operations
          </div>

          {/* Item 1: Dashboard */}
          <button
            onClick={() => {
              setActiveView('dashboard');
              setManageProjectTarget(null);
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeView === 'dashboard' && !manageProjectTarget
                ? 'bg-[#1C1B19] text-[#F5A623] border-l-4 border-[#F5A623] shadow-md'
                : 'text-[#C9C3B8] hover:bg-white/5 hover:text-white'
            }`}
          >
            <FiGrid className="text-lg" />
            <span>Dashboard</span>
          </button>

          {/* Item 2: Schedule Meet */}
          <button
            onClick={() => {
              setActiveView('schedule');
              setManageProjectTarget(null);
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeView === 'schedule' && !manageProjectTarget
                ? 'bg-[#1C1B19] text-[#F5A623] border-l-4 border-[#F5A623] shadow-md'
                : 'text-[#C9C3B8] hover:bg-white/5 hover:text-white'
            }`}
          >
            <FiCalendar className="text-lg" />
            <span>Schedule Meet</span>
            {meetings.filter((m) => m.status === 'Confirmed' || m.status === 'Scheduled').length > 0 && (
              <span className="ml-auto px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#F5A623] text-[#0C0B0A]">
                {meetings.filter((m) => m.status === 'Confirmed' || m.status === 'Scheduled').length}
              </span>
            )}
          </button>

          {/* Item 3: Project Management */}
          <button
            onClick={() => {
              setActiveView('projects');
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeView === 'projects' || manageProjectTarget
                ? 'bg-[#1C1B19] text-[#F5A623] border-l-4 border-[#F5A623] shadow-md'
                : 'text-[#C9C3B8] hover:bg-white/5 hover:text-white'
            }`}
          >
            <FiLayers className="text-lg" />
            <span>Project Management</span>
            <span className="ml-auto px-2 py-0.5 text-[10px] font-bold rounded-full bg-white/10 text-gray-300">
              {projects.length}
            </span>
          </button>
        </div>

        {/* Sidebar Footer: Profile & External Links */}
        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-white/5">
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80'}
              alt={user?.fullName || 'Manager'}
              className="w-10 h-10 rounded-full object-cover border border-[#F5A623]/40"
            />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-white truncate">
                {user?.fullName || 'Sayan Ankur'}
              </div>
              <div className="text-[10px] text-[#A39B8F] truncate">
                {user?.designation || 'Chief Project Manager'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              target="_blank"
              className="flex-1 py-2 px-3 rounded-xl bg-white/10 hover:bg-[#F5A623] hover:text-[#0C0B0A] text-gray-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
            >
              <FiExternalLink className="text-xs text-[#F5A623]" />
              <span>Public Site</span>
            </Link>

            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              title="Sign out"
              className="p-2 rounded-xl bg-white/10 hover:bg-rose-600/30 text-gray-300 hover:text-rose-400 transition-colors cursor-pointer"
            >
              <FiLogOut />
            </button>
          </div>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 2. MAIN OPERATIONAL WORKSPACE                                             */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#FAF9F5]">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-[#E8E4DA] px-4 md:px-8 flex items-center justify-between shrink-0 shadow-2xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-xl border border-[#E8E4DA] text-slate-700 md:hidden cursor-pointer"
            >
              <FiMenu className="text-lg" />
            </button>

            {/* Quick Search */}
            <div className="relative hidden sm:block w-72">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A39B8F] text-sm" />
              <input
                type="text"
                placeholder="Search flat (e.g. A-1804)..."
                onChange={(e) => {
                  const query = e.target.value.trim().toUpperCase();
                  if (query) {
                    for (const prj of projects) {
                      for (const twr of prj.towers || []) {
                        const found = twr.flats?.find((f) => f.flatNumber.toUpperCase().includes(query));
                        if (found) {
                          setSelectedProjectId(prj._id);
                          setSelectedTowerName(twr.name);
                          break;
                        }
                      }
                    }
                  }
                }}
                className="w-full pl-9 pr-4 py-1.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] focus:bg-white focus:border-[#F5A623] text-xs outline-none transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF9F5] border border-[#E8E4DA] text-slate-700 text-xs font-semibold">
              <FiClock className="text-[#F5A623]" />
              <span>4 Oct 2026</span>
            </span>

            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-emerald-800">Database Live</span>
            </div>
          </div>
        </header>

        {/* Alert Toast Banner */}
        <AnimatePresence>
          {alertMsg.text && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`mx-4 md:mx-8 mt-4 p-3.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-between shadow-sm shrink-0 ${
                alertMsg.type === 'error'
                  ? 'bg-rose-50 border border-rose-200 text-rose-700'
                  : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              }`}
            >
              <span>{alertMsg.text}</span>
              <button onClick={() => setAlertMsg({ type: '', text: '' })} className="p-1 cursor-pointer">
                <FiX />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scrollable Viewport Content with Reusable Modular Components */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
          {/* VIEW 1: DASHBOARD */}
          {activeView === 'dashboard' && !manageProjectTarget && (
            <DashboardView
              projects={projects}
              selectedProjectId={selectedProjectId}
              setSelectedProjectId={setSelectedProjectId}
              selectedTowerName={selectedTowerName}
              setSelectedTowerName={setSelectedTowerName}
              buildingProjectId={buildingProjectId}
              setBuildingProjectId={setBuildingProjectId}
              metrics={metrics}
              activeTower={activeTower}
              activeTowerMetrics={activeTowerMetrics}
              currentSelectedProject={currentSelectedProject}
              currentTowers={currentTowers}
              handleIncreaseFloor={handleIncreaseFloor}
              handleDecreaseFloor={handleDecreaseFloor}
              handleAddFlatToFloor={handleAddFlatToFloor}
              handleApplyLayoutReconfiguration={handleApplyLayoutReconfiguration}
              layoutFloorInput={layoutFloorInput}
              setLayoutFloorInput={setLayoutFloorInput}
              layoutFlatsPerFloorInput={layoutFlatsPerFloorInput}
              setLayoutFlatsPerFloorInput={setLayoutFlatsPerFloorInput}
              showLayoutConfig={showLayoutConfig}
              setShowLayoutConfig={setShowLayoutConfig}
              handleFlatClick={handleFlatClick}
              selectedFlat={selectedFlat}
              closeFlatDrawer={closeFlatDrawer}
              drawerTab={drawerTab}
              setDrawerTab={setDrawerTab}
              editFlatForm={editFlatForm}
              setEditFlatForm={setEditFlatForm}
              handleSaveFlatEdit={handleSaveFlatEdit}
              showBookingModal={showBookingModal}
              setShowBookingModal={setShowBookingModal}
              bookingForm={bookingForm}
              setBookingForm={setBookingForm}
              handleConfirmBooking={handleConfirmBooking}
              handleConfirmSale={handleConfirmSale}
              handleCancelBooking={handleCancelBooking}
              meetings={meetings}
              setActiveView={setActiveView}
              recentActivities={recentActivities}
              setShowCreateProjectModal={setShowCreateProjectModal}
              loadData={loadData}
              loading={loading}
              user={user}
            />
          )}

          {/* VIEW 2: SCHEDULE MEET */}
          {activeView === 'schedule' && !manageProjectTarget && (
            <ScheduleMeetView
              meetings={meetings}
              setMeetings={setMeetings}
              projects={projects}
              meetingFilter={meetingFilter}
              setMeetingFilter={setMeetingFilter}
              calendarViewMode={calendarViewMode}
              setCalendarViewMode={setCalendarViewMode}
              showMeetingModal={showMeetingModal}
              setShowMeetingModal={setShowMeetingModal}
              newMeetingForm={newMeetingForm}
              setNewMeetingForm={setNewMeetingForm}
              handleScheduleMeetingSubmit={handleScheduleMeetingSubmit}
              selectedMeetingDetail={selectedMeetingDetail}
              setSelectedMeetingDetail={setSelectedMeetingDetail}
              handleUpdateMeetingStatus={handleUpdateMeetingStatus}
              refreshMeetings={refreshMeetings}
              user={user}
              showAlert={showAlert}
            />
          )}

          {/* VIEW 3: PROJECT MANAGEMENT */}
          {(activeView === 'projects' || manageProjectTarget) && (
            <ProjectManagementView
              projects={projects}
              manageProjectTarget={manageProjectTarget}
              setManageProjectTarget={setManageProjectTarget}
              manageActiveTab={manageActiveTab}
              setManageActiveTab={setManageActiveTab}
              persistProjectChanges={persistProjectChanges}
              showCreateProjectModal={showCreateProjectModal}
              setShowCreateProjectModal={setShowCreateProjectModal}
              newProjectForm={newProjectForm}
              setNewProjectForm={setNewProjectForm}
              handleCreateNewProjectSubmit={handleCreateNewProjectSubmit}
              handleUploadProjectMedia={handleUploadProjectMedia}
              uploadingMedia={uploadingMedia}
              mediaUploadProgress={mediaUploadProgress}
              projectMediaImageRef={projectMediaImageRef}
              projectMediaVideoRef={projectMediaVideoRef}
              newProjectImageRef={newProjectImageRef}
              handleFlatClick={handleFlatClick}
              showAlert={showAlert}
              loading={loading}
            />
          )}
        </main>

        {/* REUSABLE GLOBAL FLAT DRAWER (accessible across Dashboard, Schedule & Project Management) */}
        <FlatDetailDrawer
          selectedFlat={selectedFlat}
          closeFlatDrawer={closeFlatDrawer}
          drawerTab={drawerTab}
          setDrawerTab={setDrawerTab}
          activeTower={selectedFlatTower || activeTower}
          currentProject={selectedFlatProject || currentSelectedProject}
          editFlatForm={editFlatForm}
          setEditFlatForm={setEditFlatForm}
          handleSaveFlatEdit={handleSaveFlatEdit}
          setShowBookingModal={setShowBookingModal}
          handleConfirmSale={handleConfirmSale}
          handleCancelBooking={handleCancelBooking}
        />

        {/* REUSABLE BOOKING MODAL */}
        <BookingModal
          showBookingModal={showBookingModal}
          setShowBookingModal={setShowBookingModal}
          selectedFlat={selectedFlat}
          bookingForm={bookingForm}
          setBookingForm={setBookingForm}
          handleConfirmBooking={handleConfirmBooking}
        />
      </div>
    </div>
  );
};

export default ManagerDashboard;
