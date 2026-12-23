// src/components/manager/FlatDetailDrawer.jsx
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiX,
  FiEdit,
  FiClock,
  FiCheckCircle,
  FiPhone,
  FiMail,
  FiDollarSign,
  FiUser
} from 'react-icons/fi';

/**
 * Reusable slide-over drawer for inspecting and editing flat specifications,
 * status transitions (Available, Under Booking, Sold), and customer ownership.
 */
const FlatDetailDrawer = ({
  selectedFlat,
  closeFlatDrawer,
  drawerTab,
  setDrawerTab,
  activeTower,
  currentProject,
  editFlatForm,
  setEditFlatForm,
  handleSaveFlatEdit,
  setShowBookingModal,
  handleConfirmSale,
  handleCancelBooking
}) => {
  if (!selectedFlat) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="flat-drawer-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeFlatDrawer}
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-2xs"
      />

      <motion.div
        key="flat-drawer-content"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 220 }}
        className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-white shadow-2xl flex flex-col justify-between overflow-y-auto text-left"
      >
        <div className="p-6 space-y-6">
          {/* Header with Edit Toggle */}
          <div className="flex items-center justify-between border-b border-[#E8E4DA] pb-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#A39B8F]">
                {currentProject?.name || 'Project'} • {activeTower?.name || 'Tower A'}
              </span>
              <h3 className="text-2xl font-bold text-[#0C0B0A] leading-tight">
                Flat {selectedFlat.flatNumber}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDrawerTab(drawerTab === 'view' ? 'edit' : 'view')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 border ${
                  drawerTab === 'edit'
                    ? 'bg-[#0C0B0A] text-white border-[#0C0B0A]'
                    : 'bg-[#FAF9F5] text-[#0C0B0A] border-[#E8E4DA] hover:border-[#F5A623]'
                }`}
              >
                <FiEdit className="text-xs" />
                <span>{drawerTab === 'edit' ? 'Close Edit' : 'Edit Details'}</span>
              </button>

              <button
                type="button"
                onClick={closeFlatDrawer}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 cursor-pointer"
                aria-label="Close Flat Drawer"
              >
                <FiX className="text-lg" />
              </button>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* MODE 1: INSPECTION & OPERATIONAL ACTIONS                                  */}
          {/* ========================================================================= */}
          {drawerTab === 'view' && (
            <div className="space-y-6">
              {/* Status Banner */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#706B62] block mb-1">
                  Current Status:
                </span>
                <div
                  className={`p-3.5 rounded-2xl font-bold text-sm flex items-center justify-between ${
                    selectedFlat.status === 'Available'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : selectedFlat.status === 'Under Booking'
                      ? 'bg-blue-50 border border-blue-200 text-blue-800'
                      : 'bg-rose-50 border border-rose-200 text-rose-800'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`w-3 h-3 rounded-full ${
                        selectedFlat.status === 'Available'
                          ? 'bg-emerald-500'
                          : selectedFlat.status === 'Under Booking'
                          ? 'bg-blue-600'
                          : 'bg-rose-600'
                      }`}
                    />
                    <span>
                      {selectedFlat.status === 'Available'
                        ? '🟢 AVAILABLE'
                        : selectedFlat.status === 'Under Booking'
                        ? '🔵 UNDER BOOKING'
                        : '🔴 SOLD'}
                    </span>
                  </span>
                  <span className="text-xs font-semibold opacity-90">{selectedFlat.price}</span>
                </div>
              </div>

              {/* Property Details */}
              <div className="bg-[#FAF9F5] p-4 rounded-2xl border border-[#E8E4DA] space-y-2.5 text-xs">
                <div className="font-bold text-[#0C0B0A] uppercase tracking-wider text-[11px] mb-1">
                  Property Specifications
                </div>
                <div className="flex justify-between">
                  <span className="text-[#706B62]">Tower:</span>
                  <strong className="text-[#0C0B0A]">{activeTower?.name || 'Tower A'}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#706B62]">Floor:</span>
                  <strong className="text-[#0C0B0A]">{selectedFlat.floor}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#706B62]">Configuration:</span>
                  <strong className="text-[#0C0B0A]">{selectedFlat.configuration}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#706B62]">Area:</span>
                  <strong className="text-[#0C0B0A]">{selectedFlat.area}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#706B62]">Valuation Price:</span>
                  <strong className="text-[#0C0B0A] text-sm">{selectedFlat.price}</strong>
                </div>
              </div>

              {/* Status Action: AVAILABLE */}
              {selectedFlat.status === 'Available' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl border border-[#E8E4DA] bg-[#FAF9F5] text-xs flex justify-between items-center">
                    <span className="text-[#706B62]">Customer / Owner:</span>
                    <strong className="text-[#A39B8F]">None (Open for Booking)</strong>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowBookingModal(true)}
                    className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
                  >
                    <FiClock />
                    <span>Mark Under Booking (Blue 🔵)</span>
                  </button>
                </div>
              )}

              {/* Status Action: UNDER BOOKING */}
              {selectedFlat.status === 'Under Booking' && (
                <div className="space-y-4">
                  <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-200 space-y-2 text-xs">
                    <div className="font-bold text-blue-900 uppercase tracking-wider text-[11px] mb-1">
                      Active Booking Details
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#706B62]">Customer:</span>
                      <strong className="text-[#0C0B0A]">{selectedFlat.customer?.name}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#706B62]">Phone:</span>
                      <strong className="text-[#0C0B0A]">{selectedFlat.customer?.phone}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#706B62]">Email:</span>
                      <strong className="text-[#0C0B0A]">{selectedFlat.customer?.email}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#706B62]">Booking Amount:</span>
                      <strong className="text-[#0C0B0A]">{selectedFlat.booking?.bookingAmount}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#706B62]">Payment Status:</span>
                      <span className="px-2 py-0.5 rounded font-bold bg-amber-100 text-amber-800 text-[10px]">
                        {selectedFlat.booking?.paymentStatus || 'Pending'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2">
                    <button
                      type="button"
                      onClick={handleConfirmSale}
                      className="w-full py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
                    >
                      <FiCheckCircle />
                      <span>Confirm Sale (Mark Sold 🔴)</span>
                    </button>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleCancelBooking}
                        className="flex-1 py-3 rounded-2xl border border-[#E8E4DA] hover:bg-[#FAF9F5] text-[#0C0B0A] font-bold text-xs transition-colors cursor-pointer"
                      >
                        Cancel Booking
                      </button>
                      {selectedFlat.customer?.phone && (
                        <a
                          href={`tel:${selectedFlat.customer.phone}`}
                          className="flex-1 py-3 rounded-2xl border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-xs text-center flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <FiPhone /> Call Customer
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Status Action: SOLD */}
              {selectedFlat.status === 'Sold' && (
                <div className="space-y-4">
                  <div className="bg-[#FAF9F5] p-4 rounded-2xl border border-[#E8E4DA] space-y-2 text-xs">
                    <div className="font-bold text-[#0C0B0A] uppercase tracking-wider text-[11px] mb-1">
                      Owner Information
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#706B62]">Name:</span>
                      <strong className="text-[#0C0B0A]">{selectedFlat.customer?.name || 'Owner'}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#706B62]">Phone:</span>
                      <strong className="text-[#0C0B0A]">{selectedFlat.customer?.phone || '—'}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#706B62]">Email:</span>
                      <strong className="text-[#0C0B0A]">{selectedFlat.customer?.email || '—'}</strong>
                    </div>
                  </div>

                  <div className="bg-[#FAF9F5] p-4 rounded-2xl border border-[#E8E4DA] space-y-2 text-xs">
                    <div className="font-bold text-[#0C0B0A] uppercase tracking-wider text-[11px] mb-1">
                      Sale & Payment Records
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#706B62]">Booking / Sale Date:</span>
                      <strong className="text-[#0C0B0A]">{selectedFlat.booking?.bookingDate || '12 Aug 2026'}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#706B62]">Payment Status:</span>
                      <span className="px-2 py-0.5 rounded font-bold bg-emerald-100 text-emerald-800 text-[10px]">
                        {selectedFlat.booking?.paymentStatus || '100% Completed'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* MODE 2: DIRECT EDITING OF FLAT & OWNER DETAILS                            */}
          {/* ========================================================================= */}
          {drawerTab === 'edit' && (
            <form onSubmit={handleSaveFlatEdit} className="space-y-4">
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                <strong>Manager Edit Mode:</strong> Update flat specifications or manually set customer ownership details.
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Flat Number
                  </label>
                  <input
                    type="text"
                    value={editFlatForm.flatNumber}
                    onChange={(e) => setEditFlatForm({ ...editFlatForm, flatNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Floor
                  </label>
                  <input
                    type="number"
                    value={editFlatForm.floor}
                    onChange={(e) => setEditFlatForm({ ...editFlatForm, floor: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Configuration
                  </label>
                  <input
                    type="text"
                    value={editFlatForm.configuration}
                    onChange={(e) => setEditFlatForm({ ...editFlatForm, configuration: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Area
                  </label>
                  <input
                    type="text"
                    value={editFlatForm.area}
                    onChange={(e) => setEditFlatForm({ ...editFlatForm, area: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Valuation Price
                  </label>
                  <input
                    type="text"
                    value={editFlatForm.price}
                    onChange={(e) => setEditFlatForm({ ...editFlatForm, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Status
                  </label>
                  <select
                    value={editFlatForm.status}
                    onChange={(e) => setEditFlatForm({ ...editFlatForm, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs font-bold outline-none cursor-pointer"
                  >
                    <option value="Available">🟢 Available</option>
                    <option value="Under Booking">🔵 Under Booking</option>
                    <option value="Sold">🔴 Sold</option>
                  </select>
                </div>
              </div>

              {/* Owner / Booking customer fields */}
              {editFlatForm.status !== 'Available' && (
                <div className="space-y-3 pt-3 border-t border-[#E8E4DA]">
                  <h4 className="text-xs font-bold text-[#0C0B0A] uppercase tracking-wider">
                    Owner / Customer Information
                  </h4>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                      Customer / Owner Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Sayan Ankur"
                      value={editFlatForm.customerName}
                      onChange={(e) => setEditFlatForm({ ...editFlatForm, customerName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs font-semibold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                        Phone
                      </label>
                      <input
                        type="tel"
                        placeholder="+91 98301 ..."
                        value={editFlatForm.customerPhone}
                        onChange={(e) => setEditFlatForm({ ...editFlatForm, customerPhone: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        placeholder="client@gmail.com"
                        value={editFlatForm.customerEmail}
                        onChange={(e) => setEditFlatForm({ ...editFlatForm, customerEmail: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                        Booking / Sale Date
                      </label>
                      <input
                        type="text"
                        value={editFlatForm.bookingDate}
                        onChange={(e) => setEditFlatForm({ ...editFlatForm, bookingDate: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                        Payment Status
                      </label>
                      <select
                        value={editFlatForm.paymentStatus}
                        onChange={(e) => setEditFlatForm({ ...editFlatForm, paymentStatus: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs"
                      >
                        <option value="100% Completed">100% Completed</option>
                        <option value="80% Completed">80% Completed</option>
                        <option value="Payment Pending">Payment Pending</option>
                        <option value="Token Paid">Token Paid</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setDrawerTab('view')}
                  className="flex-1 py-2.5 rounded-xl border border-[#E8E4DA] text-xs font-bold text-[#706B62] hover:bg-[#FAF9F5] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#0C0B0A] hover:bg-[#F5A623] hover:text-[#0C0B0A] text-white text-xs font-bold shadow-sm cursor-pointer transition-all"
                >
                  Save Changes
                </button>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default FlatDetailDrawer;
