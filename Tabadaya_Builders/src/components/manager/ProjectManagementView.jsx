// src/components/manager/ProjectManagementView.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiLayers,
  FiPlus,
  FiMapPin,
  FiEdit,
  FiChevronLeft,
  FiCheck,
  FiExternalLink,
  FiUploadCloud,
  FiTrash2,
  FiSliders,
  FiX,
  FiRefreshCw,
  FiSearch,
  FiPhone,
  FiMail,
  FiSave,
  FiMinus,
  FiStar,
  FiLink
} from 'react-icons/fi';
import {
  calculateInventoryMetrics,
  addFloorToTower,
  removeTopFloorFromTower
} from '../../utils/inventoryHelper';

const ProjectManagementView = ({
  projects,
  manageProjectTarget,
  setManageProjectTarget,
  manageActiveTab,
  setManageActiveTab,
  persistProjectChanges,
  showCreateProjectModal,
  setShowCreateProjectModal,
  newProjectForm,
  setNewProjectForm,
  handleCreateNewProjectSubmit,
  handleUploadProjectMedia,
  uploadingMedia,
  mediaUploadProgress,
  projectMediaImageRef,
  projectMediaVideoRef,
  newProjectImageRef,
  handleFlatClick,
  showAlert,
  loading
}) => {
  // Local state for filters and interactive search inside project workspace
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryFloorFilter, setInventoryFloorFilter] = useState('all');
  const [inventoryStatusFilter, setInventoryStatusFilter] = useState('all');
  const [bookingsSearch, setBookingsSearch] = useState('');
  const [bookingsStatusFilter, setBookingsStatusFilter] = useState('all');
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [mediaTypeInput, setMediaTypeInput] = useState('image');
  const [isSaving, setIsSaving] = useState(false);

  // Helper to update top-level project fields
  const handleFieldChange = (field, value) => {
    if (!manageProjectTarget) return;
    setManageProjectTarget((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  // Helper to update location fields and keep address, city, state, pinCode in sync
  const handleLocationChange = (field, value) => {
    if (!manageProjectTarget) return;
    const currentLocation = manageProjectTarget.locationDetails || {};
    const updatedLocation = {
      ...currentLocation,
      [field]: value
    };

    const updates = {
      locationDetails: updatedLocation
    };

    // Keep root fields synchronized
    if (field === 'fullAddress') {
      updates.address = value;
    } else if (field === 'city') {
      updates.city = value;
    } else if (field === 'pinCode') {
      updates.pinCode = value;
    } else if (field === 'state') {
      updates.state = value;
    }

    setManageProjectTarget((prev) => ({
      ...prev,
      ...updates
    }));
  };

  // Save current workspace state to MongoDB & Cache
  const handleSaveTabChanges = async (sectionName = 'Changes') => {
    if (!manageProjectTarget) return;
    setIsSaving(true);
    try {
      await persistProjectChanges(manageProjectTarget, `${sectionName} saved successfully!`);
    } catch (err) {
      if (showAlert) showAlert('error', `Failed to save: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  // Add floor dynamically to manageProjectTarget
  const handleAddFloorInProject = (towerName = 'Tower A') => {
    if (!manageProjectTarget) return;
    const currentTowers = manageProjectTarget.towers || [];
    const targetTower = currentTowers.find((t) => t.name === towerName) || currentTowers[0];
    if (!targetTower) return;

    const towerLetter = targetTower.name?.split(' ')[1] || 'A';
    const updatedTower = addFloorToTower(targetTower, towerLetter);

    const updatedTowers = currentTowers.map((t) =>
      t.name === targetTower.name ? updatedTower : t
    );

    const updatedProject = { ...manageProjectTarget, towers: updatedTowers };
    setManageProjectTarget(updatedProject);
    persistProjectChanges(
      updatedProject,
      `Floor ${updatedTower.totalFloors} added to ${targetTower.name}!`
    );
  };

  // Remove top floor dynamically from manageProjectTarget
  const handleRemoveFloorInProject = (towerName = 'Tower A') => {
    if (!manageProjectTarget) return;
    const currentTowers = manageProjectTarget.towers || [];
    const targetTower = currentTowers.find((t) => t.name === towerName) || currentTowers[0];
    if (!targetTower || (targetTower.totalFloors || 0) <= 1) {
      if (showAlert) showAlert('error', 'Cannot decrease below 1 floor.');
      return;
    }

    const topFloor = targetTower.totalFloors;
    const topFloorOccupied = (targetTower.flats || []).some(
      (f) => f.floor === topFloor && (f.status === 'Sold' || f.status === 'Under Booking')
    );

    if (topFloorOccupied) {
      const confirmForce = window.confirm(
        `Floor ${topFloor} contains Booked or Sold units. Removing this floor will erase these unit records. Proceed?`
      );
      if (!confirmForce) return;
    }

    const updatedTower = removeTopFloorFromTower(targetTower);
    const updatedTowers = currentTowers.map((t) =>
      t.name === targetTower.name ? updatedTower : t
    );

    const updatedProject = { ...manageProjectTarget, towers: updatedTowers };
    setManageProjectTarget(updatedProject);
    persistProjectChanges(
      updatedProject,
      `Floor ${topFloor} removed from ${targetTower.name}.`
    );
  };

  // Add media URL directly to gallery
  const handleAddMediaUrl = () => {
    if (!mediaUrlInput.trim() || !manageProjectTarget) return;
    const currentImages = manageProjectTarget.images || [];

    if (mediaTypeInput === 'video') {
      const updated = { ...manageProjectTarget, videoUrl: mediaUrlInput.trim() };
      setManageProjectTarget(updated);
      persistProjectChanges(updated, 'Project video URL updated!');
    } else {
      const updated = {
        ...manageProjectTarget,
        images: [...currentImages, mediaUrlInput.trim()],
        image: manageProjectTarget.image || mediaUrlInput.trim()
      };
      setManageProjectTarget(updated);
      persistProjectChanges(updated, 'Photo added to media gallery!');
    }
    setMediaUrlInput('');
  };

  // Construct dynamic Google Maps query URL
  const getMapQuery = () => {
    if (!manageProjectTarget) return 'Bhubaneswar, Odisha';
    const loc = manageProjectTarget.locationDetails || {};
    const parts = [
      loc.fullAddress || manageProjectTarget.address,
      loc.area,
      manageProjectTarget.city || loc.city,
      loc.state || 'Odisha',
      loc.pinCode || manageProjectTarget.pinCode
    ].filter(Boolean);

    return parts.length > 0 ? parts.join(', ') : 'Bhubaneswar, Odisha';
  };

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* 1. PORTFOLIO VIEW: PROJECT CARDS GRID                                     */}
      {/* ========================================================================= */}
      {!manageProjectTarget && (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#E8E4DA] shadow-sm">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#F5A623]">
                Project Portfolio Operations
              </span>
              <h1 className="text-2xl font-bold text-[#0C0B0A] mt-1">
                Project Management
              </h1>
              <p className="text-xs text-[#706B62] font-light mt-0.5">
                Configure specifications, address & location, upload media galleries, and manage tower inventories.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowCreateProjectModal(true)}
              className="px-5 py-3 rounded-2xl bg-[#0C0B0A] text-white hover:bg-[#F5A623] hover:text-[#0C0B0A] text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer self-start sm:self-auto"
            >
              <FiPlus />
              <span>+ Add New Project</span>
            </button>
          </div>

          {/* Projects Cards Grid */}
          {projects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((prj) => {
                const prjMetrics = calculateInventoryMetrics([prj]);

                return (
                  <div
                    key={prj._id || prj.id}
                    className="bg-white rounded-3xl border border-[#E8E4DA] shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-all"
                  >
                    <div>
                      {/* Cover Image */}
                      <div className="relative h-48 w-full bg-slate-900 overflow-hidden">
                        <img
                          src={prj.image}
                          alt={prj.name}
                          className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                        />
                        <div className="absolute top-3 left-3 flex gap-2">
                          <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-white text-[10px] font-bold uppercase">
                            {prj.category || 'Apartment'}
                          </span>
                        </div>
                      </div>

                      {/* Project Details */}
                      <div className="p-5">
                        <h3 className="font-bold text-lg text-[#0C0B0A] line-clamp-1">{prj.name}</h3>
                        <div className="text-xs text-[#706B62] flex items-center gap-1 font-light mt-1 mb-4">
                          <FiMapPin className="text-[#F5A623] shrink-0" />
                          <span className="truncate">
                            {prj.address || prj.locationDetails?.fullAddress || 'Address not specified'},{' '}
                            {prj.city || prj.locationDetails?.city || 'Bhubaneswar'}
                            {(prj.locationDetails?.pinCode || prj.pinCode)
                              ? ` - ${prj.locationDetails?.pinCode || prj.pinCode}`
                              : ''}
                          </span>
                        </div>

                        {/* Inventory Metrics Progress Stats */}
                        <div className="bg-[#FAF9F5] p-3.5 rounded-2xl border border-[#E8E4DA] space-y-2 mb-4">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-[#0C0B0A]">Total Flats</span>
                            <span className="font-bold text-[#0C0B0A]">{prjMetrics.totalFlats}</span>
                          </div>

                          {/* Progress bar */}
                          <div className="w-full bg-[#E8E4DA] h-2 rounded-full overflow-hidden flex">
                            <div
                              style={{ width: `${prjMetrics.soldPercentage}%` }}
                              className="bg-rose-600 h-full"
                              title={`Sold: ${prjMetrics.soldPercentage}%`}
                            />
                            <div
                              style={{ width: `${prjMetrics.underBookingPercentage}%` }}
                              className="bg-blue-600 h-full"
                              title={`Under Booking: ${prjMetrics.underBookingPercentage}%`}
                            />
                            <div
                              style={{ width: `${prjMetrics.availablePercentage}%` }}
                              className="bg-emerald-500 h-full"
                              title={`Available: ${prjMetrics.availablePercentage}%`}
                            />
                          </div>

                          <div className="flex justify-between items-center text-[11px] pt-1 font-semibold">
                            <span className="text-rose-600">🔴 {prjMetrics.soldCount} Sold</span>
                            <span className="text-blue-600">🔵 {prjMetrics.underBookingCount} Booking</span>
                            <span className="text-emerald-600">🟢 {prjMetrics.availableCount} Available</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="p-5 pt-0 border-t border-[#E8E4DA] flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0C0B0A]">{prj.price}</span>

                      <button
                        type="button"
                        onClick={() => {
                          setManageProjectTarget(prj);
                          setManageActiveTab('overview');
                        }}
                        className="px-4 py-2 rounded-xl bg-[#0C0B0A] text-white hover:bg-[#F5A623] hover:text-[#0C0B0A] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
                      >
                        <FiEdit className="text-xs" />
                        <span>Manage Project</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-3xl border border-[#E8E4DA] space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-[#FAF9F5] border border-[#E8E4DA] text-[#F5A623] flex items-center justify-center text-3xl mx-auto shadow-sm">
                <FiLayers />
              </div>
              <h3 className="text-xl font-bold text-[#0C0B0A]">No Projects Added Yet</h3>
              <p className="text-xs sm:text-sm text-[#706B62] max-w-md mx-auto font-light">
                Add your first project to start configuring tower floors, unit matrices, and media galleries.
              </p>
              <button
                type="button"
                onClick={() => setShowCreateProjectModal(true)}
                className="px-6 py-3 rounded-2xl bg-[#0C0B0A] hover:bg-[#F5A623] hover:text-[#0C0B0A] text-white font-bold text-xs transition-all shadow-md cursor-pointer"
              >
                + Add New Project
              </button>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. DEEP-DIVE: MANAGE PROJECT WORKSPACE (5 SUB-TABS)                       */}
      {/* ========================================================================= */}
      {manageProjectTarget && (
        <div className="space-y-6">
          {/* Back to Projects Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#E8E4DA] shadow-sm">
            <div>
              <button
                type="button"
                onClick={() => setManageProjectTarget(null)}
                className="text-xs font-bold text-[#706B62] hover:text-[#0C0B0A] flex items-center gap-1 mb-2 cursor-pointer"
              >
                <FiChevronLeft /> Back to All Projects
              </button>
              <h1 className="text-2xl font-bold text-[#0C0B0A]">
                {manageProjectTarget.name} — Workspace
              </h1>
              <p className="text-xs text-[#706B62] font-light mt-0.5">
                Managing specifications, geographical address, media assets, tower configurations, and booking records.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => handleSaveTabChanges('All project changes')}
                className="px-5 py-2.5 rounded-xl bg-[#0C0B0A] hover:bg-[#F5A623] hover:text-[#0C0B0A] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                {isSaving ? <FiRefreshCw className="animate-spin text-xs" /> : <FiSave className="text-xs" />}
                <span>Save All Changes</span>
              </button>
            </div>
          </div>

          {/* Sub-Navigation Tabs */}
          <div className="flex bg-[#FAF9F5] p-1.5 rounded-2xl border border-[#E8E4DA] gap-1 overflow-x-auto">
            {[
              { id: 'overview', label: '1. Overview & Specs' },
              { id: 'location', label: '2. Address & Location' },
              { id: 'media', label: '3. Media Gallery' },
              { id: 'inventory', label: '4. Tower Inventory' },
              { id: 'bookings', label: '5. Bookings Ledger' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setManageActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  manageActiveTab === tab.id
                    ? 'bg-white text-[#0C0B0A] shadow-xs border border-[#E8E4DA]'
                    : 'text-[#706B62] hover:text-[#0C0B0A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* ========================================================================= */}
          {/* TAB 1: OVERVIEW & SPECIFICATIONS                                          */}
          {/* ========================================================================= */}
          {manageActiveTab === 'overview' && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E4DA] shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-[#E8E4DA] pb-3">
                <h3 className="font-bold text-lg text-[#0C0B0A]">
                  Project Specifications & Master Narrative
                </h3>
                <span className="text-xs text-[#706B62]">
                  Core project metadata visible to prospective buyers
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Project Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={manageProjectTarget.name || ''}
                    onChange={(e) => handleFieldChange('name', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm font-medium outline-none focus:border-[#F5A623]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Project Tagline
                  </label>
                  <input
                    type="text"
                    value={manageProjectTarget.tagline || 'Exclusive Architectural Masterpiece'}
                    onChange={(e) => handleFieldChange('tagline', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm font-medium outline-none focus:border-[#F5A623]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Category
                  </label>
                  <select
                    value={manageProjectTarget.category || 'Apartment'}
                    onChange={(e) => handleFieldChange('category', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm font-medium outline-none focus:border-[#F5A623]"
                  >
                    <option value="Apartment">Apartment</option>
                    <option value="Villa">Villa</option>
                    <option value="Penthouse">Penthouse</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Residential">Residential</option>
                    <option value="Townhouse">Townhouse</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Project Type Architecture
                  </label>
                  <input
                    type="text"
                    value={manageProjectTarget.projectType || 'Luxury Residential High-Rise'}
                    onChange={(e) => handleFieldChange('projectType', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm font-medium outline-none focus:border-[#F5A623]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Starting Display Price *
                  </label>
                  <input
                    type="text"
                    required
                    value={manageProjectTarget.price || '₹1.85 Cr'}
                    onChange={(e) => handleFieldChange('price', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm font-medium outline-none focus:border-[#F5A623]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Numeric Price (INR)
                  </label>
                  <input
                    type="number"
                    value={manageProjectTarget.numericPrice || 18500000}
                    onChange={(e) => handleFieldChange('numericPrice', Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm font-medium outline-none focus:border-[#F5A623]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Construction Status
                  </label>
                  <select
                    value={manageProjectTarget.status || 'Under Construction'}
                    onChange={(e) => handleFieldChange('status', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm font-medium outline-none focus:border-[#F5A623]"
                  >
                    <option value="Under Construction">Under Construction</option>
                    <option value="Upcoming">Upcoming</option>
                    <option value="Ready to Move">Ready to Move</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Possession Date
                  </label>
                  <input
                    type="text"
                    value={manageProjectTarget.possessionDate || 'December 2027'}
                    onChange={(e) => handleFieldChange('possessionDate', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm font-medium outline-none focus:border-[#F5A623]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    RERA Registration Number
                  </label>
                  <input
                    type="text"
                    value={manageProjectTarget.reraNumber || 'RERA/PRJ/2026/0894'}
                    onChange={(e) => handleFieldChange('reraNumber', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm font-medium outline-none focus:border-[#F5A623]"
                  />
                </div>
              </div>

              {/* Physical Dimensional Specs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-[#FAF9F5] border border-[#E8E4DA]">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Bedrooms (Beds)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={manageProjectTarget.beds || 3}
                    onChange={(e) => handleFieldChange('beds', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8E4DA] text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Bathrooms (Baths)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={manageProjectTarget.baths || 2}
                    onChange={(e) => handleFieldChange('baths', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8E4DA] text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Carpet / Built Area
                  </label>
                  <input
                    type="text"
                    value={manageProjectTarget.area || '15 x 20 m'}
                    onChange={(e) => handleFieldChange('area', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8E4DA] text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Total Sq.Ft
                  </label>
                  <input
                    type="number"
                    value={manageProjectTarget.sqft || 1800}
                    onChange={(e) => handleFieldChange('sqft', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8E4DA] text-xs font-bold"
                  />
                </div>
              </div>

              {/* Rich Narrative Description */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1.5">
                  Project Narrative Description *
                </label>
                <div className="border border-[#E8E4DA] rounded-2xl overflow-hidden bg-[#FAF9F5]">
                  <div className="bg-white border-b border-[#E8E4DA] px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-[#706B62]">
                    <span className="text-[11px] text-[#A39B8F] mr-2">Formatting:</span>
                    <button
                      type="button"
                      onClick={() =>
                        handleFieldChange(
                          'description',
                          (manageProjectTarget.description || '') + ' **Bold Highlight** '
                        )
                      }
                      className="px-2 py-0.5 rounded bg-[#FAF9F5] border border-[#E8E4DA] hover:bg-white cursor-pointer"
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleFieldChange(
                          'description',
                          (manageProjectTarget.description || '') + ' *Italic Phrase* '
                        )
                      }
                      className="px-2 py-0.5 rounded bg-[#FAF9F5] border border-[#E8E4DA] italic font-serif hover:bg-white cursor-pointer"
                    >
                      I
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleFieldChange(
                          'description',
                          (manageProjectTarget.description || '') + '\n• Luxury feature bullet point'
                        )
                      }
                      className="px-2 py-0.5 rounded bg-[#FAF9F5] border border-[#E8E4DA] hover:bg-white cursor-pointer"
                    >
                      • Bullet
                    </button>
                  </div>
                  <textarea
                    rows="5"
                    value={manageProjectTarget.description || ''}
                    onChange={(e) => handleFieldChange('description', e.target.value)}
                    placeholder="Describe the architectural design, luxury lifestyle features, and engineering specifications..."
                    className="w-full p-4 bg-transparent text-sm outline-none resize-y"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-3">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleSaveTabChanges('Project Overview')}
                  className="px-6 py-2.5 rounded-xl bg-[#0C0B0A] hover:bg-[#F5A623] hover:text-[#0C0B0A] text-white text-xs font-bold transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
                >
                  {isSaving ? <FiRefreshCw className="animate-spin text-xs" /> : <FiCheck className="text-xs" />}
                  <span>Save Overview Specifications</span>
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: ADDRESS, PIN CODE & GEOGRAPHICAL LOCATION                          */}
          {/* ========================================================================= */}
          {manageActiveTab === 'location' && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E4DA] shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-[#E8E4DA] pb-3">
                <div>
                  <h3 className="font-bold text-lg text-[#0C0B0A]">
                    Geographical Address & Map Pinning
                  </h3>
                  <p className="text-xs text-[#706B62] font-light mt-0.5">
                    Modify street address, postal pin code, locality, and inspect live Google Map rendering.
                  </p>
                </div>
                <span className="text-[11px] font-bold text-[#F5A623] bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
                  Live Sync
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="md:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Full Street Address / Plot Details *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Plot 104, Marine Drive Boulevard or Suri Birbhum Rabindra Pally"
                    value={
                      manageProjectTarget.locationDetails?.fullAddress !== undefined
                        ? manageProjectTarget.locationDetails.fullAddress
                        : manageProjectTarget.address || ''
                    }
                    onChange={(e) => handleLocationChange('fullAddress', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm outline-none focus:border-[#F5A623]"
                  />
                  <span className="text-[10px] text-[#A39B8F] mt-1 block">
                    This updates both the project card summary and the detailed location portfolio.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Area / Corridor / Locality
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Patia / Chandaka Valley / Rabindra Pally"
                    value={manageProjectTarget.locationDetails?.area || ''}
                    onChange={(e) => handleLocationChange('area', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm outline-none focus:border-[#F5A623]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bhubaneswar or Suri"
                    value={
                      manageProjectTarget.locationDetails?.city !== undefined
                        ? manageProjectTarget.locationDetails.city
                        : manageProjectTarget.city || ''
                    }
                    onChange={(e) => handleLocationChange('city', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm outline-none focus:border-[#F5A623]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    State *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Odisha or West Bengal"
                    value={manageProjectTarget.locationDetails?.state || 'Odisha'}
                    onChange={(e) => handleLocationChange('state', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm outline-none focus:border-[#F5A623]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Postal PIN Code *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 751024 or 731101"
                    value={
                      manageProjectTarget.locationDetails?.pinCode !== undefined
                        ? manageProjectTarget.locationDetails.pinCode
                        : manageProjectTarget.pinCode || ''
                    }
                    onChange={(e) => handleLocationChange('pinCode', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm font-bold outline-none focus:border-[#F5A623]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Prominent Landmark / Connectivity Highlights
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Opposite IT Financial Park • 10 mins to International Airport"
                    value={manageProjectTarget.locationDetails?.landmark || ''}
                    onChange={(e) => handleLocationChange('landmark', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm outline-none focus:border-[#F5A623]"
                  />
                </div>
              </div>

              {/* Dynamic Interactive Google Map */}
              <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E8E4DA] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0C0B0A] flex items-center gap-1.5">
                      <FiMapPin className="text-[#F5A623]" /> Live Geographical Map Pin
                    </span>
                    <p className="text-[11px] text-[#706B62] mt-0.5">
                      Target Query: <span className="font-semibold text-[#0C0B0A]">{getMapQuery()}</span>
                    </p>
                  </div>

                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(getMapQuery())}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-1.5 rounded-xl bg-white border border-[#E8E4DA] hover:border-[#F5A623] text-xs font-bold text-[#0C0B0A] flex items-center gap-1.5 shadow-2xs self-start sm:self-auto cursor-pointer"
                  >
                    <span>Open in Google Maps</span>
                    <FiExternalLink />
                  </a>
                </div>

                <div className="h-72 rounded-2xl overflow-hidden relative border border-[#E8E4DA] shadow-inner bg-slate-100">
                  <iframe
                    title="Project Location Live Map"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(getMapQuery())}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                  />
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex justify-end pt-3">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleSaveTabChanges('Address and Location details')}
                  className="px-6 py-2.5 rounded-xl bg-[#0C0B0A] hover:bg-[#F5A623] hover:text-[#0C0B0A] text-white text-xs font-bold transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
                >
                  {isSaving ? <FiRefreshCw className="animate-spin text-xs" /> : <FiCheck className="text-xs" />}
                  <span>Save Location Changes</span>
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 3: MEDIA (IMAGES, VIDEOS, CLOUDINARY & DIRECT URLS)                   */}
          {/* ========================================================================= */}
          {manageActiveTab === 'media' && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E4DA] shadow-sm space-y-6">
              <div className="flex justify-between items-center border-b border-[#E8E4DA] pb-3">
                <div>
                  <h3 className="font-bold text-lg text-[#0C0B0A]">
                    Project Media Assets (Images & Videos)
                  </h3>
                  <p className="text-xs text-[#706B62] font-light mt-0.5">
                    Upload via Cloudinary or link high-resolution architectural photography and walkthroughs.
                  </p>
                </div>
                <span className="text-xs text-[#706B62]">
                  Cloudinary / Backend Storage
                </span>
              </div>

              {/* Hidden file inputs */}
              <input
                type="file"
                ref={projectMediaImageRef}
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    handleUploadProjectMedia(e.target.files[0], 'image');
                    e.target.value = '';
                  }
                }}
              />
              <input
                type="file"
                ref={projectMediaVideoRef}
                accept="video/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    handleUploadProjectMedia(e.target.files[0], 'video');
                    e.target.value = '';
                  }
                }}
              />

              {uploadingMedia && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-2">
                  <div className="animate-spin w-4 h-4 border-2 border-[#F5A623] border-t-transparent rounded-full" />
                  <span>{mediaUploadProgress || 'Uploading media file...'}</span>
                </div>
              )}

              {/* Drag & Drop Upload Zone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) {
                    const isVideo = file.type.startsWith('video/');
                    handleUploadProjectMedia(file, isVideo ? 'video' : 'image');
                  }
                }}
                className="p-8 rounded-2xl border-2 border-dashed border-[#E8E4DA] hover:border-[#F5A623] bg-[#FAF9F5] text-center transition-all flex flex-col items-center justify-center space-y-3"
              >
                <div className="w-12 h-12 rounded-2xl bg-white border border-[#E8E4DA] text-[#F5A623] flex items-center justify-center text-2xl shadow-xs">
                  <FiUploadCloud />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#0C0B0A]">
                    Drag & Drop Project Images / Videos Here
                  </h4>
                  <p className="text-xs text-[#706B62] mt-0.5">
                    High-resolution elevation photography, walkthrough MP4s, or interior renders.
                  </p>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => projectMediaImageRef.current?.click()}
                    className="px-4 py-2 rounded-xl bg-white border border-[#E8E4DA] hover:border-[#F5A623] text-[#0C0B0A] text-xs font-bold shadow-2xs cursor-pointer"
                  >
                    Browse Photo File
                  </button>
                  <button
                    type="button"
                    onClick={() => projectMediaVideoRef.current?.click()}
                    className="px-4 py-2 rounded-xl bg-white border border-[#E8E4DA] hover:border-[#F5A623] text-[#0C0B0A] text-xs font-bold shadow-2xs cursor-pointer"
                  >
                    Browse Video File
                  </button>
                </div>
              </div>

              {/* Add Direct URL Option */}
              <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E8E4DA] space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#706B62] flex items-center gap-1">
                  <FiLink className="text-[#F5A623]" /> Add Asset by Direct Web URL
                </span>
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={mediaTypeInput}
                    onChange={(e) => setMediaTypeInput(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white border border-[#E8E4DA] text-xs font-bold outline-none"
                  >
                    <option value="image">Image URL</option>
                    <option value="video">Video URL (MP4 / WebM)</option>
                  </select>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/... or https://res.cloudinary.com/..."
                    value={mediaUrlInput}
                    onChange={(e) => setMediaUrlInput(e.target.value)}
                    className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-[#E8E4DA] text-xs outline-none focus:border-[#F5A623]"
                  />
                  <button
                    type="button"
                    onClick={handleAddMediaUrl}
                    className="px-4 py-2 rounded-xl bg-[#0C0B0A] hover:bg-[#F5A623] hover:text-[#0C0B0A] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                  >
                    Add to Gallery
                  </button>
                </div>
              </div>

              {/* Uploaded Media Gallery */}
              <div>
                <h4 className="font-bold text-sm text-[#0C0B0A] mb-3">
                  Gallery Assets ({manageProjectTarget.images?.length || 0} Photos,{' '}
                  {manageProjectTarget.videoUrl ? '1 Video Tour' : '0 Videos'})
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {/* Primary Cover Image */}
                  {manageProjectTarget.image && (
                    <div className="relative rounded-2xl overflow-hidden bg-slate-900 border-2 border-[#F5A623] h-40 group">
                      <img
                        src={manageProjectTarget.image}
                        alt="Current Cover"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#F5A623] text-[#0C0B0A] text-[10px] font-bold flex items-center gap-1 shadow-xs">
                        <FiStar /> Primary Cover
                      </span>
                    </div>
                  )}

                  {/* Video Tour Preview */}
                  {manageProjectTarget.videoUrl && (
                    <div className="relative rounded-2xl overflow-hidden bg-black border border-[#E8E4DA] h-40">
                      <video
                        src={manageProjectTarget.videoUrl}
                        controls
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#0C0B0A] text-white text-[10px] font-bold z-10">
                        Video Tour
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = { ...manageProjectTarget, videoUrl: '' };
                          setManageProjectTarget(updated);
                          persistProjectChanges(updated, 'Removed video tour.');
                        }}
                        className="absolute top-2 right-2 p-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs z-10 cursor-pointer"
                        title="Delete video tour"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  )}

                  {/* Gallery Photos */}
                  {(manageProjectTarget.images || []).map((imgUrl, i) => (
                    <div
                      key={i}
                      className="relative rounded-2xl overflow-hidden bg-slate-900 border border-[#E8E4DA] h-40 group"
                    >
                      <img src={imgUrl} alt={`Gallery Asset ${i}`} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                        <button
                          type="button"
                          onClick={() => {
                            const updated = { ...manageProjectTarget, image: imgUrl };
                            setManageProjectTarget(updated);
                            persistProjectChanges(updated, 'Set as primary project cover photo!');
                          }}
                          className="px-2.5 py-1 bg-white text-[#0C0B0A] rounded-lg text-[11px] font-bold hover:bg-[#F5A623] cursor-pointer"
                        >
                          Make Cover
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const filtered = (manageProjectTarget.images || []).filter((_, idx) => idx !== i);
                            const updated = { ...manageProjectTarget, images: filtered };
                            setManageProjectTarget(updated);
                            persistProjectChanges(updated, 'Photo removed from gallery.');
                          }}
                          className="p-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs cursor-pointer"
                          title="Delete photo"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-3">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleSaveTabChanges('Media gallery')}
                  className="px-6 py-2.5 rounded-xl bg-[#0C0B0A] hover:bg-[#F5A623] hover:text-[#0C0B0A] text-white text-xs font-bold transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
                >
                  {isSaving ? <FiRefreshCw className="animate-spin text-xs" /> : <FiCheck className="text-xs" />}
                  <span>Save Media Gallery</span>
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 4: TOWER & FLOOR INVENTORY (DYNAMIC MATRIX CONTROLS)                  */}
          {/* ========================================================================= */}
          {manageActiveTab === 'inventory' && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E4DA] shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8E4DA] pb-4">
                <div>
                  <h3 className="font-bold text-lg text-[#0C0B0A]">
                    Tower & Floor Unit Inventory
                  </h3>
                  <p className="text-xs text-[#706B62] font-light mt-0.5">
                    Add or remove floors dynamically. Click any flat to inspect specifications or edit ownership records.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleAddFloorInProject('Tower A')}
                    className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <FiPlus />
                    <span>+ Add Floor</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRemoveFloorInProject('Tower A')}
                    className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <FiMinus />
                    <span>- Remove Floor</span>
                  </button>
                </div>
              </div>

              {/* Tower list */}
              {(manageProjectTarget.towers || []).map((t) => {
                const totalUnits = t.flats?.length || 0;
                const soldUnits = (t.flats || []).filter((f) => f.status === 'Sold').length;
                const bookingUnits = (t.flats || []).filter((f) => f.status === 'Under Booking').length;
                const availableUnits = (t.flats || []).filter((f) => f.status === 'Available').length;

                // Filter flats by search and dropdowns
                const filteredFlats = (t.flats || []).filter((f) => {
                  const matchSearch =
                    inventorySearch === '' ||
                    f.flatNumber?.toLowerCase().includes(inventorySearch.toLowerCase()) ||
                    f.customer?.name?.toLowerCase().includes(inventorySearch.toLowerCase()) ||
                    f.configuration?.toLowerCase().includes(inventorySearch.toLowerCase());

                  const matchFloor =
                    inventoryFloorFilter === 'all' || String(f.floor) === String(inventoryFloorFilter);

                  const matchStatus =
                    inventoryStatusFilter === 'all' || f.status === inventoryStatusFilter;

                  return matchSearch && matchFloor && matchStatus;
                });

                return (
                  <div
                    key={t.name}
                    className="border border-[#E8E4DA] rounded-2xl overflow-hidden p-5 space-y-4 bg-[#FAF9F5]"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-base text-[#0C0B0A]">{t.name}</h4>
                          <span className="text-[11px] font-bold text-[#F5A623] bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                            {t.totalFloors} Floors Matrix
                          </span>
                        </div>
                        <div className="text-xs text-[#706B62] font-medium mt-1 flex gap-3">
                          <span>Total: <strong>{totalUnits} units</strong></span>
                          <span className="text-rose-600">🔴 {soldUnits} Sold</span>
                          <span className="text-blue-600">🔵 {bookingUnits} Booking</span>
                          <span className="text-emerald-600">🟢 {availableUnits} Available</span>
                        </div>
                      </div>

                      {/* Filter Controls */}
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="relative">
                          <FiSearch className="absolute left-2.5 top-2.5 text-[#A39B8F] text-xs" />
                          <input
                            type="text"
                            placeholder="Search unit / client..."
                            value={inventorySearch}
                            onChange={(e) => setInventorySearch(e.target.value)}
                            className="pl-7 pr-3 py-1.5 rounded-xl bg-white border border-[#E8E4DA] text-xs outline-none w-36 sm:w-44"
                          />
                        </div>

                        <select
                          value={inventoryStatusFilter}
                          onChange={(e) => setInventoryStatusFilter(e.target.value)}
                          className="px-2.5 py-1.5 rounded-xl bg-white border border-[#E8E4DA] text-xs font-semibold outline-none"
                        >
                          <option value="all">All Status</option>
                          <option value="Available">🟢 Available</option>
                          <option value="Under Booking">🔵 Booking</option>
                          <option value="Sold">🔴 Sold</option>
                        </select>
                      </div>
                    </div>

                    {/* Unit Records Table */}
                    <div className="max-h-96 overflow-y-auto border border-[#E8E4DA] rounded-xl bg-white shadow-inner">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-[#FAF9F5] border-b border-[#E8E4DA] text-[#706B62] font-bold sticky top-0 z-10">
                          <tr>
                            <th className="p-3">Flat Number</th>
                            <th className="p-3">Floor</th>
                            <th className="p-3">Configuration</th>
                            <th className="p-3">Area</th>
                            <th className="p-3">Price</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Customer / Owner</th>
                            <th className="p-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8E4DA] font-medium">
                          {filteredFlats.length > 0 ? (
                            filteredFlats.map((f) => (
                              <tr key={f.flatNumber} className="hover:bg-[#FAF9F5] transition-colors">
                                <td className="p-3 font-bold text-[#0C0B0A]">{f.flatNumber}</td>
                                <td className="p-3">{f.floor}</td>
                                <td className="p-3">{f.configuration}</td>
                                <td className="p-3 text-[#706B62]">{f.area}</td>
                                <td className="p-3 font-bold text-[#0C0B0A]">{f.price}</td>
                                <td className="p-3">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      f.status === 'Sold'
                                        ? 'bg-rose-100 text-rose-800'
                                        : f.status === 'Under Booking'
                                        ? 'bg-blue-100 text-blue-800'
                                        : 'bg-emerald-100 text-emerald-800'
                                    }`}
                                  >
                                    {f.status === 'Available'
                                      ? '🟢 Available'
                                      : f.status === 'Under Booking'
                                      ? '🔵 Booking'
                                      : '🔴 Sold'}
                                  </span>
                                </td>
                                <td className="p-3 text-[#706B62]">{f.customer?.name || '—'}</td>
                                <td className="p-3 text-right">
                                  <button
                                    type="button"
                                    onClick={() => handleFlatClick(f, t, manageProjectTarget)}
                                    className="px-3 py-1 bg-[#FAF9F5] hover:bg-[#0C0B0A] hover:text-white border border-[#E8E4DA] rounded-lg text-[10px] font-bold cursor-pointer transition-colors"
                                  >
                                    Edit Details
                                  </button>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="8" className="p-6 text-center text-slate-400">
                                No units matching the current filters.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}

              <div className="flex justify-end pt-3">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleSaveTabChanges('Tower inventory')}
                  className="px-6 py-2.5 rounded-xl bg-[#0C0B0A] hover:bg-[#F5A623] hover:text-[#0C0B0A] text-white text-xs font-bold transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
                >
                  {isSaving ? <FiRefreshCw className="animate-spin text-xs" /> : <FiCheck className="text-xs" />}
                  <span>Save Inventory Changes</span>
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 5: BOOKINGS & CUSTOMER LEDGER                                         */}
          {/* ========================================================================= */}
          {manageActiveTab === 'bookings' && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E4DA] shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8E4DA] pb-3">
                <div>
                  <h3 className="font-bold text-lg text-[#0C0B0A]">
                    Customer Bookings & Ownership Ledger
                  </h3>
                  <p className="text-xs text-[#706B62] font-light mt-0.5">
                    Official financial registry of all Under Booking and Sold units for this project.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <FiSearch className="absolute left-2.5 top-2.5 text-[#A39B8F] text-xs" />
                    <input
                      type="text"
                      placeholder="Search customer / unit..."
                      value={bookingsSearch}
                      onChange={(e) => setBookingsSearch(e.target.value)}
                      className="pl-7 pr-3 py-1.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs outline-none w-44"
                    />
                  </div>

                  <select
                    value={bookingsStatusFilter}
                    onChange={(e) => setBookingsStatusFilter(e.target.value)}
                    className="px-2.5 py-1.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs font-semibold outline-none"
                  >
                    <option value="all">All Bookings</option>
                    <option value="Under Booking">🔵 Under Booking</option>
                    <option value="Sold">🔴 Sold Units</option>
                  </select>
                </div>
              </div>

              {/* Bookings Table */}
              <div className="overflow-x-auto border border-[#E8E4DA] rounded-2xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#FAF9F5] border-b border-[#E8E4DA] text-[#706B62] font-bold">
                    <tr>
                      <th className="p-3">Flat Number</th>
                      <th className="p-3">Customer Name</th>
                      <th className="p-3">Contact</th>
                      <th className="p-3">Booking / Sale Date</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Payment Status</th>
                      <th className="p-3">Token Amount</th>
                      <th className="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E4DA] font-medium">
                    {(() => {
                      const allBookings = (manageProjectTarget.towers || []).flatMap((t) =>
                        (t.flats || [])
                          .filter((f) => f.status === 'Sold' || f.status === 'Under Booking')
                          .map((f) => ({ flat: f, tower: t }))
                      );

                      const filtered = allBookings.filter(({ flat }) => {
                        const matchSearch =
                          bookingsSearch === '' ||
                          flat.flatNumber?.toLowerCase().includes(bookingsSearch.toLowerCase()) ||
                          flat.customer?.name?.toLowerCase().includes(bookingsSearch.toLowerCase()) ||
                          flat.customer?.phone?.includes(bookingsSearch);

                        const matchStatus =
                          bookingsStatusFilter === 'all' || flat.status === bookingsStatusFilter;

                        return matchSearch && matchStatus;
                      });

                      if (filtered.length === 0) {
                        return (
                          <tr>
                            <td colSpan="8" className="p-8 text-center text-slate-400">
                              No booking records found for this project.
                            </td>
                          </tr>
                        );
                      }

                      return filtered.map(({ flat: bf, tower }) => (
                        <tr key={bf.flatNumber} className="hover:bg-[#FAF9F5]">
                          <td className="p-3 font-bold text-[#0C0B0A]">{bf.flatNumber}</td>
                          <td className="p-3 font-semibold text-[#0C0B0A]">
                            {bf.customer?.name || 'Customer'}
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              {bf.customer?.phone && (
                                <a
                                  href={`tel:${bf.customer.phone}`}
                                  className="text-blue-600 hover:underline flex items-center gap-1"
                                >
                                  <FiPhone className="text-[10px]" />
                                  <span>{bf.customer.phone}</span>
                                </a>
                              )}
                              {bf.customer?.email && (
                                <a
                                  href={`mailto:${bf.customer.email}`}
                                  className="text-[#706B62] hover:text-[#0C0B0A]"
                                  title={bf.customer.email}
                                >
                                  <FiMail className="text-[11px]" />
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="p-3">{bf.booking?.bookingDate || '12 Aug 2026'}</td>
                          <td className="p-3">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                bf.status === 'Sold'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-blue-100 text-blue-800'
                              }`}
                            >
                              {bf.status}
                            </span>
                          </td>
                          <td className="p-3 font-bold text-[#706B62]">
                            {bf.booking?.paymentStatus || (bf.status === 'Sold' ? '100% Completed' : 'Pending')}
                          </td>
                          <td className="p-3 font-bold text-[#0C0B0A]">
                            {bf.booking?.bookingAmount || '₹5,00,000'}
                          </td>
                          <td className="p-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleFlatClick(bf, tower, manageProjectTarget)}
                              className="px-2.5 py-1 bg-white hover:bg-[#0C0B0A] hover:text-white border border-[#E8E4DA] rounded-lg text-[10px] font-bold cursor-pointer transition-colors shadow-2xs"
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. MODAL: CREATE NEW PROJECT (CUSTOM FLOORS & FLATS PER FLOOR)             */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {showCreateProjectModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-2xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#E8E4DA] text-left max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#F5A623] bg-amber-50 px-2.5 py-1 rounded-full">
                    Portfolio Creation
                  </span>
                  <h3 className="text-xl font-bold text-[#0C0B0A] mt-2">
                    Create New Real Estate Project
                  </h3>
                  <p className="text-xs text-[#706B62] font-light mt-0.5">
                    Configure building parameters. The system generates the complete dynamic unit matrix.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreateProjectModal(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Close"
                >
                  <FiX />
                </button>
              </div>

              <form onSubmit={handleCreateNewProjectSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Project Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sayan Villa or Tabadaya Skyline"
                    value={newProjectForm.name}
                    onChange={(e) => setNewProjectForm({ ...newProjectForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm outline-none focus:border-[#F5A623]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                      Display Price *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="₹1.85 Cr"
                      value={newProjectForm.price}
                      onChange={(e) => setNewProjectForm({ ...newProjectForm, price: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm outline-none focus:border-[#F5A623]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                      Category
                    </label>
                    <select
                      value={newProjectForm.category}
                      onChange={(e) => setNewProjectForm({ ...newProjectForm, category: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs font-semibold outline-none"
                    >
                      <option value="Apartment">Apartment</option>
                      <option value="Villa">Villa</option>
                      <option value="Penthouse">Penthouse</option>
                      <option value="Commercial">Commercial</option>
                      <option value="Residential">Residential</option>
                      <option value="Townhouse">Townhouse</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Location Address *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Plot 104, Marine Drive, Patia, Bhubaneswar"
                    value={newProjectForm.address}
                    onChange={(e) => setNewProjectForm({ ...newProjectForm, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm outline-none focus:border-[#F5A623]"
                  />
                </div>

                {/* OPTION FOR HOW MANY FLOORS & FLATS PER FLOOR */}
                <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E8E4DA] space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F5A623]">
                    <FiSliders />
                    <span>Tower & Unit Layout Configuration</span>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#706B62] mb-1">
                        Tower Name
                      </label>
                      <input
                        type="text"
                        value={newProjectForm.towerName}
                        onChange={(e) => setNewProjectForm({ ...newProjectForm, towerName: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8E4DA] text-xs font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#706B62] mb-1">
                        Total Floors *
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        required
                        value={newProjectForm.numFloors}
                        onChange={(e) => setNewProjectForm({ ...newProjectForm, numFloors: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8E4DA] text-xs font-bold text-center"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#706B62] mb-1">
                        Flats / Floor *
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="16"
                        required
                        value={newProjectForm.flatsPerFloor}
                        onChange={(e) => setNewProjectForm({ ...newProjectForm, flatsPerFloor: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-[#E8E4DA] text-xs font-bold text-center"
                      />
                    </div>
                  </div>

                  <div className="text-[11px] text-[#706B62] flex items-center justify-between pt-1">
                    <span>Generated Units:</span>
                    <strong className="text-[#0C0B0A]">
                      {newProjectForm.numFloors * newProjectForm.flatsPerFloor} Units (All starting Available 🟢)
                    </strong>
                  </div>
                </div>

                {/* Cover Image Upload (Cloudinary / File) */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Project Cover Photo (Upload File or Paste URL)
                  </label>
                  <input
                    type="file"
                    ref={newProjectImageRef}
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        setNewProjectForm({
                          ...newProjectForm,
                          imageFile: e.target.files[0],
                          image: URL.createObjectURL(e.target.files[0])
                        });
                      }
                    }}
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="https://images.unsplash.com/..."
                      value={newProjectForm.image}
                      onChange={(e) => setNewProjectForm({ ...newProjectForm, image: e.target.value })}
                      className="flex-1 px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => newProjectImageRef.current?.click()}
                      className="px-3 py-2 rounded-xl bg-white border border-[#E8E4DA] hover:border-[#F5A623] text-xs font-bold text-[#0C0B0A] cursor-pointer"
                    >
                      Browse
                    </button>
                  </div>
                  {newProjectForm.imageFile && (
                    <span className="text-[10px] text-emerald-600 font-semibold block mt-1">
                      ✓ File selected: {newProjectForm.imageFile.name} (will upload to Cloudinary/storage)
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Description
                  </label>
                  <textarea
                    rows="2"
                    placeholder="Key architectural highlights and luxury specifications..."
                    value={newProjectForm.description}
                    onChange={(e) => setNewProjectForm({ ...newProjectForm, description: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs outline-none focus:border-[#F5A623]"
                  />
                </div>

                <div className="pt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateProjectModal(false)}
                    className="flex-1 py-3 rounded-2xl border border-[#E8E4DA] text-xs font-bold text-[#706B62] hover:bg-[#FAF9F5] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-3 rounded-2xl bg-[#0C0B0A] hover:bg-[#F5A623] hover:text-[#0C0B0A] text-white text-xs font-bold transition-all cursor-pointer shadow-md flex items-center justify-center gap-1.5"
                  >
                    {loading ? <FiRefreshCw className="animate-spin" /> : <FiPlus />}
                    <span>Create Real Project</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProjectManagementView;
