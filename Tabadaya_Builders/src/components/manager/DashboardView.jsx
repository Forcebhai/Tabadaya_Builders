// src/components/manager/DashboardView.jsx
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiLayers,
  FiHome,
  FiCheckCircle,
  FiClock,
  FiCheck,
  FiRefreshCw,
  FiPlus,
  FiMinus,
  FiSliders,
  FiCalendar,
  FiChevronRight
} from 'react-icons/fi';

const DashboardView = ({
  projects,
  selectedProjectId,
  setSelectedProjectId,
  selectedTowerName,
  setSelectedTowerName,
  buildingProjectId,
  setBuildingProjectId,
  metrics,
  activeTower,
  activeTowerMetrics,
  currentSelectedProject,
  currentTowers,
  handleIncreaseFloor,
  handleDecreaseFloor,
  handleAddFlatToFloor,
  handleApplyLayoutReconfiguration,
  layoutFloorInput,
  setLayoutFloorInput,
  layoutFlatsPerFloorInput,
  setLayoutFlatsPerFloorInput,
  showLayoutConfig,
  setShowLayoutConfig,
  handleFlatClick,
  meetings,
  setActiveView,
  recentActivities,
  setShowCreateProjectModal,
  loadData,
  loading,
  user
}) => {
  return (
    <div className="space-y-6">
      {/* Header Greeting & Scope Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0C0B0A]">
            Good Morning, {user?.fullName?.split(' ')[0] || 'Sayan'} 👋
          </h1>
          <p className="text-xs sm:text-sm text-[#706B62] font-light mt-0.5">
            Live operational overview of real-estate project inventory.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Top Project Selector */}
          <div className="bg-white px-4 py-2 rounded-2xl border border-[#E8E4DA] shadow-xs flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#A39B8F]">
              Project:
            </span>
            <select
              value={selectedProjectId}
              onChange={(e) => {
                setSelectedProjectId(e.target.value);
                setBuildingProjectId(e.target.value);
              }}
              className="bg-transparent text-xs sm:text-sm font-bold text-[#0C0B0A] outline-none cursor-pointer pr-1"
            >
              <option value="all">All Projects ({projects.length})</option>
              {projects.map((p) => (
                <option key={p._id || p.id} value={p._id || p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={loadData}
            className="px-3.5 py-2 rounded-xl border border-[#E8E4DA] bg-white hover:bg-[#FAF9F5] text-[#0C0B0A] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <FiRefreshCw className={loading ? 'animate-spin' : ''} />
            <span>Sync</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCreateProjectModal(true)}
            className="px-4 py-2 rounded-xl bg-[#0C0B0A] hover:bg-[#F5A623] hover:text-[#0C0B0A] text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
          >
            <FiPlus />
            <span>Add Project</span>
          </button>
        </div>
      </div>

      {/* Dynamic Top Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Projects */}
        <div className="bg-white p-5 rounded-3xl border border-[#E8E4DA] shadow-sm flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#0C0B0A] text-[#F5A623] flex items-center justify-center text-xl shrink-0 shadow-xs">
            <FiLayers />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#706B62] block">
              Total Projects
            </span>
            <span className="text-2xl font-bold text-[#0C0B0A] leading-tight">
              {metrics.totalProjects}
            </span>
          </div>
        </div>

        {/* Total Flats */}
        <div className="bg-white p-5 rounded-3xl border border-[#E8E4DA] shadow-sm flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FAF9F5] border border-[#E8E4DA] text-[#0C0B0A] flex items-center justify-center text-xl shrink-0">
            <FiHome />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#706B62] block">
              Total Flats
            </span>
            <span className="text-2xl font-bold text-[#0C0B0A] leading-tight">
              {metrics.totalFlats}
            </span>
          </div>
        </div>

        {/* Sold (RED) */}
        <div className="bg-white p-5 rounded-3xl border border-rose-200 shadow-sm flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-xl shrink-0">
            <FiCheckCircle />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 block">
              Sold (Red 🔴)
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-rose-600 leading-tight">
                {metrics.soldCount}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                ({metrics.soldPercentage}%)
              </span>
            </div>
          </div>
        </div>

        {/* Under Booking (BLUE) */}
        <div className="bg-white p-5 rounded-3xl border border-blue-200 shadow-sm flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl shrink-0">
            <FiClock />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block">
              Under Booking (Blue 🔵)
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-blue-600 leading-tight">
                {metrics.underBookingCount}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                ({metrics.underBookingPercentage}%)
              </span>
            </div>
          </div>
        </div>

        {/* Available (GREEN) */}
        <div className="bg-white p-5 rounded-3xl border border-emerald-200 shadow-sm flex items-center gap-3 col-span-2 lg:col-span-1">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl shrink-0">
            <FiCheck />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 block">
              Available (Green 🟢)
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-emerald-600 leading-tight">
                {metrics.availableCount}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                ({metrics.availablePercentage}%)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* =============================================================== */}
      {/* DYNAMIC FLOOR-WISE FLAT INVENTORY GRID (CIRCLED IN RED IN PROMPT) */}
      {/* =============================================================== */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E4DA] shadow-sm">
        {currentSelectedProject ? (
          <>
            {/* Top Bar of Building Facade */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E8E4DA] mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#F5A623]">
                    Physical Architectural Inventory
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="text-xs font-semibold text-[#706B62]">
                    {activeTowerMetrics.totalFlats} Flats ({activeTowerMetrics.soldCount} Sold 🔴 • {activeTowerMetrics.underBookingCount} Booking 🔵 • {activeTowerMetrics.availableCount} Available 🟢)
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl font-bold text-[#0C0B0A] tracking-tight">
                  {currentSelectedProject?.name} — {selectedTowerName}
                </h2>
                <p className="text-xs text-[#706B62] font-light mt-0.5">
                  Click any individual flat tile to inspect specs, modify status, or edit owner details.
                </p>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                {/* Project selector if scope is all */}
                {selectedProjectId === 'all' && (
                  <div className="flex items-center gap-1.5 bg-[#FAF9F5] px-3 py-1.5 rounded-xl border border-[#E8E4DA] text-xs">
                    <span className="font-bold text-[#706B62] uppercase text-[10px]">Project:</span>
                    <select
                      value={buildingProjectId === 'all' ? (projects[0]?._id || '') : buildingProjectId}
                      onChange={(e) => setBuildingProjectId(e.target.value)}
                      className="bg-transparent font-bold text-[#0C0B0A] outline-none cursor-pointer"
                    >
                      {projects.map((p) => (
                        <option key={p._id || p.id} value={p._id || p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Tower Selector */}
                <div className="flex items-center gap-1.5 bg-[#FAF9F5] px-3 py-1.5 rounded-xl border border-[#E8E4DA] text-xs">
                  <span className="font-bold text-[#706B62] uppercase text-[10px]">Tower:</span>
                  <select
                    value={selectedTowerName}
                    onChange={(e) => setSelectedTowerName(e.target.value)}
                    className="bg-transparent font-bold text-[#0C0B0A] outline-none cursor-pointer"
                  >
                    {currentTowers.map((t) => (
                      <option key={t.name} value={t.name}>
                        {t.name} ({t.totalFloors} Floors)
                      </option>
                    ))}
                  </select>
                </div>

                {/* DYNAMIC FLOOR ADJUSTMENT CONTROLS */}
                <div className="flex items-center gap-1 bg-[#FAF9F5] p-1 rounded-xl border border-[#E8E4DA]">
                  <button
                    type="button"
                    onClick={handleIncreaseFloor}
                    title="Add Floor at Top"
                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#F5A623] hover:text-[#0C0B0A] text-[#0C0B0A] text-xs font-bold border border-[#E8E4DA] flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                  >
                    <FiPlus className="text-xs" />
                    <span>Add Floor</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDecreaseFloor}
                    title="Remove Top Floor"
                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-rose-50 hover:text-rose-600 text-[#706B62] text-xs font-bold border border-[#E8E4DA] flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                  >
                    <FiMinus className="text-xs" />
                    <span>Remove Floor</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowLayoutConfig(!showLayoutConfig)}
                    title="Adjust Floor Matrix"
                    className={`p-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                      showLayoutConfig
                        ? 'bg-[#0C0B0A] text-white border-[#0C0B0A]'
                        : 'bg-white hover:bg-slate-50 text-[#0C0B0A] border-[#E8E4DA]'
                    }`}
                  >
                    <FiSliders />
                  </button>
                </div>

                {/* EXACT REQUIRED STATUS LEGEND */}
                <div className="flex items-center gap-3 bg-[#FAF9F5] px-3.5 py-1.5 rounded-xl border border-[#E8E4DA]">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block shadow-2xs" />
                    <span>Available</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block shadow-2xs" />
                    <span>Under Booking</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block shadow-2xs" />
                    <span>Sold</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Expandable Floor Matrix Layout Settings */}
            <AnimatePresence>
              {showLayoutConfig && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 p-4 rounded-2xl bg-[#FAF9F5] border border-[#E8E4DA] overflow-hidden"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-[#0C0B0A] uppercase tracking-wider">
                        Dynamically Adjust Floors & Flats
                      </h4>
                      <p className="text-[11px] text-[#706B62] mt-0.5">
                        Set the exact number of floors and flats per floor for {activeTower?.name}.
                      </p>
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="flex items-center gap-1.5 text-xs font-bold">
                        <span>Floors:</span>
                        <input
                          type="number"
                          min="1"
                          max="50"
                          value={layoutFloorInput}
                          onChange={(e) => setLayoutFloorInput(e.target.value)}
                          className="w-16 px-2 py-1 rounded-lg bg-white border border-[#E8E4DA] text-center font-bold"
                        />
                      </div>

                      <div className="flex items-center gap-1.5 text-xs font-bold">
                        <span>Flats/Floor:</span>
                        <input
                          type="number"
                          min="1"
                          max="16"
                          value={layoutFlatsPerFloorInput}
                          onChange={(e) => setLayoutFlatsPerFloorInput(e.target.value)}
                          className="w-16 px-2 py-1 rounded-lg bg-white border border-[#E8E4DA] text-center font-bold"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={handleApplyLayoutReconfiguration}
                        className="px-4 py-1.5 rounded-xl bg-[#0C0B0A] hover:bg-[#F5A623] hover:text-[#0C0B0A] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                      >
                        Apply Matrix
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Building Floor Stack */}
            {activeTower?.flats?.length > 0 ? (
              <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-2">
                {Array.from({ length: activeTower.totalFloors || 20 }, (_, idx) => {
                  const floorNumber = (activeTower.totalFloors || 20) - idx; // Top floor down to Floor 1
                  const floorFlats = (activeTower.flats || []).filter((f) => f.floor === floorNumber);

                  return (
                    <div
                      key={floorNumber}
                      className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#FAF9F5] border border-[#E8E4DA] hover:bg-[#F3EFE7] transition-colors"
                    >
                      {/* Floor Label & inline +Unit button */}
                      <div className="w-24 sm:w-28 shrink-0 text-left font-bold text-xs text-[#0C0B0A] flex items-center justify-between">
                        <span className="tracking-tight">Floor {floorNumber}</span>
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-[#706B62] font-normal">({floorFlats.length})</span>
                          <button
                            type="button"
                            onClick={() => handleAddFlatToFloor(floorNumber)}
                            title={`Add unit to Floor ${floorNumber}`}
                            className="p-1 rounded hover:bg-white text-[#706B62] hover:text-[#F5A623] transition-colors cursor-pointer"
                          >
                            <FiPlus className="text-[10px]" />
                          </button>
                        </div>
                      </div>

                      {/* Flat Tiles Row */}
                      <div className="flex-1 flex gap-2 overflow-x-auto py-1">
                        {floorFlats.map((flat) => {
                          const isGreen = flat.status === 'Available';
                          const isBlue = flat.status === 'Under Booking';

                          const bgColor = isGreen
                            ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-200'
                            : isBlue
                            ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200'
                            : 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-200';

                          return (
                            <motion.button
                              key={flat.flatNumber}
                              whileHover={{ scale: 1.06 }}
                              whileTap={{ scale: 0.95 }}
                              type="button"
                              onClick={() => handleFlatClick(flat, activeTower, currentSelectedProject)}
                              className={`min-w-[48px] sm:min-w-[56px] h-10 px-2 rounded-xl font-bold text-xs flex flex-col items-center justify-center shadow-xs cursor-pointer transition-all ${bgColor}`}
                              title={`${flat.flatNumber} • ${flat.configuration} • ${flat.status} ${
                                flat.customer?.name ? `(${flat.customer.name})` : ''
                              }`}
                            >
                              <span className="leading-none text-[11px] sm:text-xs">
                                {String(flat.unitIndex).padStart(2, '0')}
                              </span>
                              <span className="text-[8px] opacity-85 uppercase leading-none mt-0.5">
                                {flat.configuration?.split(' ')[0]}
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 text-sm">
                No flats configured for this tower yet. Click "Add Floor" to begin generating units.
              </div>
            )}
          </>
        ) : (
          /* Empty state when no projects exist in database */
          <div className="text-center py-16 space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-[#FAF9F5] border border-[#E8E4DA] text-[#F5A623] flex items-center justify-center text-3xl mx-auto shadow-sm">
              <FiLayers />
            </div>
            <h3 className="text-xl font-bold text-[#0C0B0A]">No Projects In Portfolio Yet</h3>
            <p className="text-xs sm:text-sm text-[#706B62] max-w-md mx-auto font-light">
              Let's set up your first real estate development with customized towers, floor counts, and unit configurations.
            </p>
            <button
              type="button"
              onClick={() => setShowCreateProjectModal(true)}
              className="px-6 py-3 rounded-2xl bg-[#0C0B0A] hover:bg-[#F5A623] hover:text-[#0C0B0A] text-white font-bold text-xs transition-all shadow-md cursor-pointer"
            >
              + Create First Project
            </button>
          </div>
        )}
      </div>

      {/* Lower Dashboard: Upcoming Meetings & Live Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upcoming Meetings Preview */}
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-[#E8E4DA] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FiCalendar className="text-[#F5A623]" />
                <h3 className="font-bold text-base text-[#0C0B0A]">Upcoming Site Visits & Meetings</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveView('schedule')}
                className="text-xs font-bold text-[#0C0B0A] hover:text-[#F5A623] cursor-pointer flex items-center gap-1"
              >
                <span>View All ({meetings.length})</span>
                <FiChevronRight />
              </button>
            </div>

            <div className="space-y-3">
              {meetings.slice(0, 3).map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-2xl bg-[#FAF9F5] border border-[#E8E4DA] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-white border border-[#E8E4DA] text-[#0C0B0A] flex flex-col items-center justify-center font-bold leading-tight shrink-0 shadow-2xs">
                      <span className="text-xs">{m.date.split('-')[2] || '12'}</span>
                      <span className="text-[9px] uppercase font-semibold text-[#F5A623]">
                        {m.date.split('-')[1] === '10' ? 'Oct' : 'Nov'}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-[#0C0B0A] truncate">{m.customerName}</div>
                      <div className="text-[#706B62] truncate">
                        {m.projectName} • Flat {m.flatNumber}
                      </div>
                      <div className="text-[11px] text-[#A39B8F] mt-0.5 flex items-center gap-1">
                        <FiClock /> {m.time} • {m.meetingType}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                      m.status === 'Confirmed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-[#E8E4DA] flex justify-end">
            <button
              type="button"
              onClick={() => setActiveView('schedule')}
              className="text-xs font-bold text-[#0C0B0A] hover:text-[#F5A623] flex items-center gap-1.5 cursor-pointer"
            >
              <FiPlus /> Schedule New Site Visit
            </button>
          </div>
        </div>

        {/* Recent Operational Activity Feed */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-[#E8E4DA] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base text-[#0C0B0A]">Recent Operational Activity</h3>
            <span className="text-[10px] text-[#A39B8F] font-bold uppercase">Live Feed</span>
          </div>

          <div className="space-y-3.5 max-h-72 overflow-y-auto pr-1">
            {recentActivities.map((act) => {
              const dotColor =
                act.color === 'red'
                  ? 'bg-rose-500'
                  : act.color === 'blue'
                  ? 'bg-blue-600'
                  : act.color === 'gold'
                  ? 'bg-[#F5A623]'
                  : act.color === 'purple'
                  ? 'bg-purple-600'
                  : 'bg-emerald-500';

              return (
                <div key={act.id} className="flex items-start gap-2.5 text-xs">
                  <span className={`w-2.5 h-2.5 rounded-full ${dotColor} shrink-0 mt-1`} />
                  <div className="min-w-0">
                    <div className="font-semibold text-[#0C0B0A]">{act.message}</div>
                    <div className="text-[11px] text-[#706B62] truncate">{act.detail}</div>
                    <div className="text-[10px] text-[#A39B8F]">{act.timestamp}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
