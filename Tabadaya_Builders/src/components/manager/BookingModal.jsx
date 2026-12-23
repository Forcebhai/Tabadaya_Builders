// src/components/manager/BookingModal.jsx
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiCheck } from 'react-icons/fi';

/**
 * Reusable modal for placing a flat under booking and linking customer information
 */
const BookingModal = ({
  showBookingModal,
  setShowBookingModal,
  selectedFlat,
  bookingForm,
  setBookingForm,
  handleConfirmBooking
}) => {
  if (!showBookingModal || !selectedFlat) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-2xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#E8E4DA] text-left"
        >
          <div className="flex justify-between items-start mb-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                Initiate Booking
              </span>
              <h3 className="text-xl font-bold text-[#0C0B0A] mt-2">
                Book Flat {selectedFlat?.flatNumber}
              </h3>
              <p className="text-xs text-[#706B62] font-light mt-0.5">
                Connect customer to flat. Status will turn Blue (Under Booking).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowBookingModal(false)}
              className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label="Close"
            >
              <FiX />
            </button>
          </div>

          <form onSubmit={handleConfirmBooking} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                Customer Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Amit Roy"
                value={bookingForm.customerName}
                onChange={(e) => setBookingForm({ ...bookingForm, customerName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm outline-none focus:border-[#F5A623]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98300 00000"
                  value={bookingForm.customerPhone}
                  onChange={(e) => setBookingForm({ ...bookingForm, customerPhone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm outline-none focus:border-[#F5A623]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="client@gmail.com"
                  value={bookingForm.customerEmail}
                  onChange={(e) => setBookingForm({ ...bookingForm, customerEmail: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm outline-none focus:border-[#F5A623]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                  Token Amount
                </label>
                <input
                  type="text"
                  value={bookingForm.tokenAmount}
                  onChange={(e) => setBookingForm({ ...bookingForm, tokenAmount: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm outline-none focus:border-[#F5A623]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                  Token Expiry (Days)
                </label>
                <input
                  type="number"
                  min="1"
                  max="90"
                  value={bookingForm.expiryDays}
                  onChange={(e) => setBookingForm({ ...bookingForm, expiryDays: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm outline-none focus:border-[#F5A623]"
                />
              </div>
            </div>

            <div className="pt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setShowBookingModal(false)}
                className="flex-1 py-3 rounded-2xl border border-[#E8E4DA] text-xs font-bold text-[#706B62] hover:bg-[#FAF9F5] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FiCheck />
                <span>Confirm Booking</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default BookingModal;
