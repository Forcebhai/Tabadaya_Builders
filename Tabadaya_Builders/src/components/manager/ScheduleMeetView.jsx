// src/components/manager/ScheduleMeetView.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiCalendar,
  FiPlus,
  FiClock,
  FiMapPin,
  FiPhone,
  FiChevronLeft,
  FiChevronRight,
  FiX,
  FiCheck,
  FiShare2,
  FiPrinter,
  FiDownload,
  FiSend,
  FiBell,
  FiUser,
  FiRefreshCw
} from 'react-icons/fi';

const ScheduleMeetView = ({
  meetings,
  setMeetings,
  projects,
  meetingFilter,
  setMeetingFilter,
  calendarViewMode,
  setCalendarViewMode,
  showMeetingModal,
  setShowMeetingModal,
  newMeetingForm,
  setNewMeetingForm,
  handleScheduleMeetingSubmit,
  selectedMeetingDetail,
  setSelectedMeetingDetail,
  handleUpdateMeetingStatus,
  refreshMeetings,
  user,
  showAlert
}) => {
  // Calendar functional navigation state
  const todayIso = new Date().toISOString().split('T')[0];
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(todayIso);
  const [phoneNotificationAlert, setPhoneNotificationAlert] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Month navigation
  const handlePrevMonth = () => {
    setCurrentCalendarDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentCalendarDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const currentYear = currentCalendarDate.getFullYear();
  const currentMonth = currentCalendarDate.getMonth();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Days in current month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay(); // 0 is Sunday

  // Helper to format date string: YYYY-MM-DD
  const formatIsoDate = (year, month, day) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  // =========================================================================
  // 1. ADD TO PERSONAL GOOGLE CALENDAR
  // =========================================================================
  const generateGoogleCalendarUrl = (meeting) => {
    if (!meeting) return '#';
    try {
      const [timeStr, modifier] = (meeting.time || '11:00 AM').split(' ');
      let [hours, minutes] = (timeStr || '11:00').split(':').map(Number);
      if (isNaN(minutes)) minutes = 0;
      if (modifier === 'PM' && hours < 12) hours += 12;
      if (modifier === 'AM' && hours === 12) hours = 0;

      const dateParts = (meeting.date || '2026-10-12').split('-').map(Number);
      const startDateTime = new Date(dateParts[0], dateParts[1] - 1, dateParts[2], hours, minutes);
      const endDateTime = new Date(startDateTime.getTime() + 60 * 60 * 1000); // 1 hour duration

      const formatGCal = (d) => {
        return d.toISOString().replace(/-|:|\.\d\d\d/g, '');
      };

      const title = encodeURIComponent(`${meeting.meetingType || 'Site Visit'}: ${meeting.customerName} (Flat ${meeting.flatNumber || 'N/A'})`);
      const details = encodeURIComponent(
        `Tabadaya Builders Meeting Dossier\n\nCustomer: ${meeting.customerName}\nPhone: ${meeting.phone}\nProject: ${meeting.projectName}\nFlat: ${meeting.flatNumber}\nAttendees: ${meeting.attendees || 2} Persons\nNotes: ${meeting.notes || 'Property inspection & discussion'}\nStatus: ${meeting.status}`
      );
      const location = encodeURIComponent(meeting.location || 'Project Site Experience Center');

      return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${formatGCal(startDateTime)}/${formatGCal(endDateTime)}&details=${details}&location=${location}`;
    } catch (e) {
      return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(meeting.customerName + ' Site Visit')}`;
    }
  };

  // Helper to generate and download an .ics file for Outlook, Apple, or mobile calendars
  const handleDownloadIcs = (meeting) => {
    if (!meeting) return;
    const [timeStr, modifier] = (meeting.time || '11:00 AM').split(' ');
    let [hours, minutes] = (timeStr || '11:00').split(':').map(Number);
    if (isNaN(minutes)) minutes = 0;
    if (modifier === 'PM' && hours < 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;

    const dateParts = (meeting.date || '2026-10-12').split('-').map(Number);
    const start = new Date(dateParts[0], dateParts[1] - 1, dateParts[2], hours, minutes);
    const end = new Date(start.getTime() + 60 * 60 * 1000);

    const formatIcs = (d) => d.toISOString().replace(/-|:|\.\d\d\d/g, '');

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Tabadaya Builders//Manager Workspace//EN',
      'BEGIN:VEVENT',
      `UID:${meeting.id || Date.now()}@tabadaya.com`,
      `DTSTAMP:${formatIcs(new Date())}`,
      `DTSTART:${formatIcs(start)}`,
      `DTEND:${formatIcs(end)}`,
      `SUMMARY:${meeting.meetingType}: ${meeting.customerName} - Flat ${meeting.flatNumber}`,
      `DESCRIPTION:Customer: ${meeting.customerName}\\nPhone: ${meeting.phone}\\nProject: ${meeting.projectName}\\nNotes: ${meeting.notes || 'Site Visit'}`,
      `LOCATION:${meeting.location || 'Site Office'}`,
      `STATUS:${meeting.status?.toUpperCase() || 'CONFIRMED'}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `Meeting_${meeting.customerName.replace(/\s+/g, '_')}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (showAlert) showAlert('success', 'Calendar invitation (.ics) downloaded!');
  };

  // =========================================================================
  // 2. EXPORT & SHARE MEETING DETAILS AS PDF
  // =========================================================================
  const handleExportMeetingPdf = (meeting) => {
    if (!meeting) return;

    const printWindow = window.open('', '_blank', 'width=850,height=900');
    if (!printWindow) {
      if (showAlert) showAlert('error', 'Please allow popups to export the PDF itinerary.');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Meeting Dossier - ${meeting.customerName} - Tabadaya Builders</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
            body {
              font-family: 'Plus Jakarta Sans', sans-serif;
              color: #0C0B0A;
              background: #FFF;
              margin: 0;
              padding: 40px;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-bottom: 2px solid #E8E4DA;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .brand {
              font-size: 24px;
              font-weight: 800;
              letter-spacing: -0.5px;
            }
            .brand span {
              color: #F5A623;
            }
            .badge {
              background: #FAF9F5;
              border: 1px solid #E8E4DA;
              padding: 6px 14px;
              border-radius: 20px;
              font-size: 11px;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .title {
              font-size: 22px;
              font-weight: 800;
              margin-bottom: 6px;
            }
            .subtitle {
              font-size: 13px;
              color: #706B62;
              margin-bottom: 24px;
            }
            .section {
              background: #FAF9F5;
              border: 1px solid #E8E4DA;
              border-radius: 16px;
              padding: 20px;
              margin-bottom: 20px;
            }
            .section-title {
              font-size: 11px;
              font-weight: 800;
              text-transform: uppercase;
              letter-spacing: 1px;
              color: #F5A623;
              margin-bottom: 12px;
            }
            .grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 16px;
              font-size: 13px;
            }
            .row {
              display: flex;
              justify-content: space-between;
              padding: 6px 0;
              border-bottom: 1px dashed #E8E4DA;
            }
            .label {
              color: #706B62;
            }
            .value {
              font-weight: 700;
              color: #0C0B0A;
            }
            .notes-box {
              background: #FFF;
              border: 1px solid #E8E4DA;
              padding: 14px;
              border-radius: 10px;
              font-style: italic;
              font-size: 12px;
              color: #4A463F;
              margin-top: 10px;
            }
            .footer {
              margin-top: 50px;
              padding-top: 20px;
              border-top: 1px solid #E8E4DA;
              display: flex;
              justify-content: space-between;
              font-size: 11px;
              color: #A39B8F;
            }
            .signoff {
              margin-top: 40px;
              display: flex;
              justify-content: space-between;
            }
            .sign-box {
              width: 200px;
              border-top: 1px solid #0C0B0A;
              text-align: center;
              padding-top: 8px;
              font-size: 11px;
              font-weight: 700;
            }
            @media print {
              body { padding: 20px; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="brand">Tabadaya <span>Builders</span></div>
            <div class="badge">Official Meeting Itinerary</div>
          </div>

          <div class="title">${meeting.meetingType} Itinerary</div>
          <div class="subtitle">Scheduled offline property walkthrough and site consultation.</div>

          <div class="section">
            <div class="section-title">Client & Contact Details</div>
            <div class="grid">
              <div class="row"><span class="label">Customer Name:</span><span class="value">${meeting.customerName}</span></div>
              <div class="row"><span class="label">Phone:</span><span class="value">${meeting.phone}</span></div>
              <div class="row"><span class="label">Email:</span><span class="value">${meeting.email || 'N/A'}</span></div>
              <div class="row"><span class="label">Total Attendees:</span><span class="value">${meeting.attendees || 2} Persons</span></div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Appointment Specifications</div>
            <div class="grid">
              <div class="row"><span class="label">Scheduled Date:</span><span class="value">${meeting.date}</span></div>
              <div class="row"><span class="label">Time Slot:</span><span class="value">${meeting.time}</span></div>
              <div class="row"><span class="label">Project:</span><span class="value">${meeting.projectName}</span></div>
              <div class="row"><span class="label">Inspected Unit:</span><span class="value">Flat ${meeting.flatNumber}</span></div>
              <div class="row"><span class="label">Location:</span><span class="value">${meeting.location}</span></div>
              <div class="row"><span class="label">Status:</span><span class="value">${meeting.status}</span></div>
            </div>

            <div style="margin-top: 14px;">
              <span class="label" style="font-size: 11px; font-weight: 700;">Meeting Agenda / Notes:</span>
              <div class="notes-box">"${meeting.notes || 'Inspection of structural foundation, layout dimensions, and luxury finish samples.'}"</div>
            </div>
          </div>

          <div class="signoff">
            <div class="sign-box">Lead Site Supervisor</div>
            <div class="sign-box">Client Signature</div>
          </div>

          <div class="footer">
            <span>Tabadaya Builders • Executive Site Management Desk</span>
            <span>Generated on ${new Date().toLocaleDateString('en-GB')}</span>
          </div>

          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  // =========================================================================
  // 3. AUTOMATICALLY NOTIFY THE MANAGER IN PHONE
  // =========================================================================
  const handleNotifyManagerPhone = (meeting) => {
    if (!meeting) return;
    const managerPhone = user?.phone || '+919861054321';
    const cleanPhone = managerPhone.replace(/\D/g, '');

    const messageText = `📅 *TABADAYA SITE VISIT ALERT*\n\nHello Manager,\nA meeting has been scheduled with *${meeting.customerName}*.\n\n• *Project:* ${meeting.projectName}\n• *Flat:* ${meeting.flatNumber}\n• *Type:* ${meeting.meetingType}\n• *Date:* ${meeting.date} at ${meeting.time}\n• *Location:* ${meeting.location}\n• *Attendees:* ${meeting.attendees || 2} persons\n• *Notes:* ${meeting.notes || 'Inspection walkthrough'}\n\nPlease confirm availability on site.`;

    // 1. Try Browser Web Push Notification
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification(`Site Visit Alert: ${meeting.customerName}`, {
          body: `${meeting.projectName} (Flat ${meeting.flatNumber}) on ${meeting.date} at ${meeting.time}`,
          icon: '/favicon.ico'
        });
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then((permission) => {
          if (permission === 'granted') {
            new Notification(`Site Visit Alert: ${meeting.customerName}`, {
              body: `${meeting.projectName} on ${meeting.date}`,
              icon: '/favicon.ico'
            });
          }
        });
      }
    }

    // 2. Open WhatsApp Web or SMS intent to manager's phone
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(messageText)}`;
    window.open(whatsappUrl, '_blank');

    setPhoneNotificationAlert({
      phone: managerPhone,
      customer: meeting.customerName,
      time: meeting.time,
      date: meeting.date
    });

    setTimeout(() => {
      setPhoneNotificationAlert(null);
    }, 6000);

    if (showAlert) showAlert('success', `Mobile notification dispatched to manager's phone (${managerPhone})!`);
  };

  return (
    <div className="space-y-6">
      {/* Phone Notification Toast Banner */}
      <AnimatePresence>
        {phoneNotificationAlert && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-4 rounded-2xl bg-[#0C0B0A] text-white border border-[#F5A623] shadow-xl flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F5A623] text-[#0C0B0A] flex items-center justify-center text-lg font-bold">
                <FiBell className="animate-bounce" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#F5A623] uppercase tracking-wider">
                  Mobile Alert Dispatched
                </h4>
                <p className="text-xs text-gray-200">
                  Manager notified on phone <strong>{phoneNotificationAlert.phone}</strong> regarding meeting with {phoneNotificationAlert.customer} ({phoneNotificationAlert.date} at {phoneNotificationAlert.time}).
                </p>
              </div>
            </div>

            <button
              onClick={() => setPhoneNotificationAlert(null)}
              className="text-gray-400 hover:text-white p-1"
            >
              <FiX />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#E8E4DA] shadow-sm">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#F5A623]">
            Site Visits & Direct Customer Meetings
          </span>
          <h1 className="text-2xl font-bold text-[#0C0B0A] mt-1">Schedule Meet</h1>
          <p className="text-xs text-[#706B62] font-light mt-0.5">
            Coordinate private walkthroughs, boardroom contract sessions, and property discussions.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {refreshMeetings && (
            <button
              onClick={async () => {
                setIsSyncing(true);
                await refreshMeetings();
                setTimeout(() => setIsSyncing(false), 600);
              }}
              title="Fetch latest user bookings from database"
              className="px-4 py-3 rounded-2xl bg-[#FAF9F5] hover:bg-[#F3EFE7] text-[#0C0B0A] border border-[#E8E4DA] text-xs font-bold flex items-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <FiRefreshCw className={`text-[#F5A623] ${isSyncing ? 'animate-spin' : ''}`} />
              <span>Sync Updates</span>
            </button>
          )}

          <button
            onClick={() => setShowMeetingModal(true)}
            className="px-5 py-3 rounded-2xl bg-[#0C0B0A] hover:bg-[#F5A623] hover:text-[#0C0B0A] text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
          >
            <FiPlus />
            <span>+ Schedule Meeting</span>
          </button>
        </div>
      </div>

      {/* Calendar Controls & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex bg-[#FAF9F5] p-1 rounded-2xl border border-[#E8E4DA] gap-1 overflow-x-auto">
          {['All', 'Site Visit', 'Office Meeting', 'Property Discussion', 'Confirmed'].map((f) => (
            <button
              key={f}
              onClick={() => setMeetingFilter(f)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                meetingFilter === f ? 'bg-white text-[#0C0B0A] shadow-xs' : 'text-[#706B62] hover:text-[#0C0B0A]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-[#E8E4DA] text-xs font-semibold text-[#0C0B0A]">
          <span className="text-[#706B62]">View:</span>
          {['month', 'week', 'day'].map((mode) => (
            <button
              key={mode}
              onClick={() => setCalendarViewMode(mode)}
              className={`px-2.5 py-1 rounded-lg capitalize transition-colors ${
                calendarViewMode === mode ? 'bg-[#FAF9F5] text-[#F5A623] font-bold border border-[#E8E4DA]' : 'hover:bg-slate-50'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* FUNCTIONAL CALENDAR WITH MONTH / WEEK / DAY VIEWS                         */}
      {/* ========================================================================= */}
      <div className="bg-white p-6 rounded-3xl border border-[#E8E4DA] shadow-sm">
        {/* Month Navigation Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-lg text-[#0C0B0A]">
              {monthNames[currentMonth]} {currentYear}
            </h3>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#FAF9F5] border border-[#E8E4DA] text-[#706B62] font-semibold">
              {meetings.filter((m) => (m.date || m.preferredDate || '').startsWith(`${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`)).length} appointments
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                const now = new Date();
                setCurrentCalendarDate(now);
                setSelectedCalendarDate(now.toISOString().split('T')[0]);
              }}
              className="px-3 py-1 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] hover:bg-slate-100 text-[#0C0B0A] text-xs font-bold transition-colors cursor-pointer"
            >
              Today
            </button>
            <button
              onClick={handlePrevMonth}
              title="Previous Month"
              className="p-2 rounded-xl border border-[#E8E4DA] hover:bg-[#FAF9F5] text-[#0C0B0A] cursor-pointer"
            >
              <FiChevronLeft />
            </button>
            <button
              onClick={handleNextMonth}
              title="Next Month"
              className="p-2 rounded-xl border border-[#E8E4DA] hover:bg-[#FAF9F5] text-[#0C0B0A] cursor-pointer"
            >
              <FiChevronRight />
            </button>
          </div>
        </div>

        {/* 1. MONTH VIEW */}
        {calendarViewMode === 'month' && (
          <div>
            <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs text-[#A39B8F] mb-2">
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {/* Empty leading day cells */}
              {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                <div key={`lead-${i}`} className="min-h-[78px] rounded-2xl bg-transparent border-transparent opacity-10 pointer-events-none" />
              ))}

              {/* Day cells of the month */}
              {Array.from({ length: daysInMonth }, (_, i) => {
                const day = i + 1;
                const dateStr = formatIsoDate(currentYear, currentMonth, day);
                const dayMeetings = meetings.filter((m) => (m.date || m.preferredDate) === dateStr);
                const isSelected = selectedCalendarDate === dateStr;

                return (
                  <div
                    key={dateStr}
                    onClick={() => setSelectedCalendarDate(dateStr)}
                    className={`min-h-[84px] p-2 rounded-2xl border transition-all flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-[#FAF9F5] border-[#F5A623] shadow-xs'
                        : 'bg-[#FAF9F5]/70 border-[#E8E4DA] hover:bg-[#F3EFE7]'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className={`text-xs font-bold ${isSelected ? 'text-[#F5A623]' : 'text-[#0C0B0A]'}`}>
                        {day}
                      </span>
                      {dayMeetings.length > 0 && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#F5A623]" />
                      )}
                    </div>

                    <div className="space-y-1 overflow-hidden">
                      {dayMeetings.map((dm) => (
                        <div
                          key={dm.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMeetingDetail(dm);
                          }}
                          className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#0C0B0A] text-[#F5A623] truncate cursor-pointer hover:bg-[#F5A623] hover:text-[#0C0B0A] transition-colors"
                          title={`${dm.customerName} - ${dm.time || dm.preferredTime} (${dm.meetingType})`}
                        >
                          {(dm.time || dm.preferredTime || '').split(' ')[0]} {(dm.customerName || 'Client').split(' ')[0]}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. WEEK VIEW */}
        {calendarViewMode === 'week' && (() => {
          const baseDate = selectedCalendarDate ? new Date(selectedCalendarDate + 'T00:00:00') : new Date(currentCalendarDate);
          const dayOfWeek = baseDate.getDay();
          const startOfWeek = new Date(baseDate);
          startOfWeek.setDate(baseDate.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));

          const weekDays = Array.from({ length: 7 }, (_, i) => {
            const d = new Date(startOfWeek);
            d.setDate(startOfWeek.getDate() + i);
            const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            return {
              name: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
              dayNum: d.getDate(),
              monthShort: monthNames[d.getMonth()]?.slice(0, 3),
              isoDate: iso
            };
          });

          const weekMeetings = meetings.filter((m) => {
            const mDate = m.date || m.preferredDate;
            return weekDays.some((wd) => wd.isoDate === mDate);
          });

          return (
            <div className="space-y-4">
              <div className="grid grid-cols-7 gap-2">
                {weekDays.map((wd) => {
                  const isDaySelected = selectedCalendarDate === wd.isoDate;
                  const dayCount = meetings.filter((m) => (m.date || m.preferredDate) === wd.isoDate).length;
                  return (
                    <div
                      key={wd.isoDate}
                      onClick={() => setSelectedCalendarDate(wd.isoDate)}
                      className={`p-3 border rounded-2xl text-center cursor-pointer transition-all ${
                        isDaySelected
                          ? 'bg-[#FAF9F5] border-[#F5A623] shadow-xs'
                          : 'bg-[#FAF9F5]/70 border-[#E8E4DA] hover:bg-[#F3EFE7]'
                      }`}
                    >
                      <div className="text-[11px] font-bold text-[#706B62] uppercase">{wd.name}</div>
                      <div className={`text-base font-bold mt-1 ${isDaySelected ? 'text-[#F5A623]' : 'text-[#0C0B0A]'}`}>
                        {wd.dayNum} {wd.monthShort}
                      </div>
                      {dayCount > 0 && (
                        <span className="inline-block mt-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[#0C0B0A] text-[#F5A623]">
                          {dayCount}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="divide-y divide-[#E8E4DA] border border-[#E8E4DA] rounded-2xl p-4 bg-[#FAF9F5]">
                {weekMeetings.length === 0 ? (
                  <div className="text-center py-6 text-xs text-[#706B62]">
                    No appointments scheduled for this week.
                  </div>
                ) : (
                  weekMeetings.map((m) => (
                    <div key={m.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2">
                      <div>
                        <span className="font-bold text-[#0C0B0A]">{m.customerName}</span>
                        <span className="text-[#706B62] ml-2">• {m.projectName} (Flat {m.flatNumber || 'N/A'})</span>
                        <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-white border border-[#E8E4DA] text-[#F5A623] font-semibold">
                          {m.meetingType}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-[#F5A623]">
                          {m.date || m.preferredDate} ({m.time || m.preferredTime})
                        </span>
                        <button
                          onClick={() => setSelectedMeetingDetail(m)}
                          className="px-2.5 py-1 rounded bg-white border border-[#E8E4DA] hover:bg-[#0C0B0A] hover:text-white font-bold cursor-pointer transition-colors"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })()}

        {/* 3. DAY VIEW */}
        {calendarViewMode === 'day' && (() => {
          const dayMeetings = meetings.filter(
            (m) => (m.date || m.preferredDate) === selectedCalendarDate
          );

          return (
            <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E8E4DA] space-y-4">
              <div className="flex justify-between items-center border-b border-[#E8E4DA] pb-2">
                <span className="text-xs font-bold text-[#0C0B0A]">
                  Scheduled for: <strong>{selectedCalendarDate}</strong>
                </span>
                <span className="text-xs text-[#F5A623] font-bold">
                  {dayMeetings.length} {dayMeetings.length === 1 ? 'Appointment' : 'Appointments'}
                </span>
              </div>

              {dayMeetings.length === 0 ? (
                <div className="text-center py-8">
                  <FiClock className="mx-auto text-2xl text-[#A39B8F] mb-2" />
                  <p className="text-xs text-[#706B62]">No appointments scheduled for {selectedCalendarDate}.</p>
                  <button
                    onClick={() => {
                      setNewMeetingForm((prev) => ({ ...prev, date: selectedCalendarDate }));
                      setShowMeetingModal(true);
                    }}
                    className="mt-3 px-3.5 py-1.5 rounded-xl bg-[#0C0B0A] hover:bg-[#F5A623] hover:text-[#0C0B0A] text-white text-xs font-bold transition-all cursor-pointer"
                  >
                    + Schedule on this Day
                  </button>
                </div>
              ) : (
                <div className="space-y-2 text-xs">
                  {dayMeetings.map((m) => (
                    <div
                      key={m.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-white rounded-xl border border-[#E8E4DA]"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-24 font-bold text-[#706B62] shrink-0">
                          {m.time || m.preferredTime}
                        </span>
                        <div>
                          <h5 className="font-bold text-[#0C0B0A]">{m.customerName}</h5>
                          <p className="text-[#706B62] text-[11px]">
                            {m.projectName} • Flat {m.flatNumber || 'N/A'} • {m.meetingType}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            m.status === 'Confirmed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {m.status}
                        </span>
                        <button
                          onClick={() => setSelectedMeetingDetail(m)}
                          className="px-2.5 py-1 rounded bg-[#0C0B0A] text-[#F5A623] font-bold hover:bg-[#F5A623] hover:text-[#0C0B0A] cursor-pointer transition-colors"
                        >
                          Inspect
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
      </div>

      {/* Scheduled Meetings Cards Grid */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-lg text-[#0C0B0A]">
            Scheduled Appointments ({meetings.length})
          </h3>
          <span className="text-xs text-[#706B62]">
            Filter: <strong>{meetingFilter}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {meetings
            .filter((m) => {
              if (meetingFilter === 'All') return true;
              if (meetingFilter === 'Confirmed') return m.status === 'Confirmed';
              return m.meetingType === meetingFilter;
            })
            .map((m) => (
              <div
                key={m.id}
                className="bg-white p-5 rounded-3xl border border-[#E8E4DA] shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#FAF9F5] text-[#0C0B0A] border border-[#E8E4DA]">
                      {m.date || m.preferredDate} • {m.time || m.preferredTime}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        m.status === 'Confirmed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : m.status === 'Completed'
                          ? 'bg-slate-100 text-slate-800'
                          : m.status === 'Cancelled'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>

                  <h4 className="font-bold text-base text-[#0C0B0A]">{m.customerName || m.name}</h4>
                  <div className="text-xs text-[#706B62] font-medium mt-0.5">
                    {m.projectName || m.propertyName} {m.flatNumber && m.flatNumber !== 'N/A' ? <>• <strong>Flat {m.flatNumber}</strong></> : ''}
                  </div>

                  <div className="space-y-1.5 text-xs text-[#706B62] mt-3 pt-3 border-t border-[#E8E4DA]">
                    <div className="flex items-center gap-2">
                      <FiPhone className="text-[#F5A623]" />
                      <span>{m.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 truncate">
                      <FiMapPin className="text-[#F5A623] shrink-0" />
                      <span className="truncate">{m.location}</span>
                    </div>
                    <div className="text-[11px] text-[#A39B8F] italic">
                      "{m.notes || 'Site visit and floor-plan review'}"
                    </div>
                  </div>
                </div>

                {/* Action Buttons: Add to Google Cal, Export PDF, Notify Phone */}
                <div className="pt-3 border-t border-[#E8E4DA] space-y-2">
                  <div className="flex items-center gap-1.5">
                    {/* Add to Google Calendar Button */}
                    <a
                      href={generateGoogleCalendarUrl(m)}
                      target="_blank"
                      rel="noreferrer"
                      title="Add to personal Google Calendar"
                      className="flex-1 py-1.5 px-2 rounded-xl bg-[#FAF9F5] hover:bg-[#F3EFE7] border border-[#E8E4DA] text-[11px] font-bold text-[#0C0B0A] flex items-center justify-center gap-1 transition-all"
                    >
                      <FiCalendar className="text-[#F5A623]" />
                      <span>+ Google Cal</span>
                    </a>

                    {/* Export PDF Button */}
                    <button
                      onClick={() => handleExportMeetingPdf(m)}
                      title="Share / Export meeting dossier into PDF"
                      className="py-1.5 px-2.5 rounded-xl bg-[#FAF9F5] hover:bg-[#F3EFE7] border border-[#E8E4DA] text-[11px] font-bold text-[#0C0B0A] flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <FiPrinter />
                      <span>PDF</span>
                    </button>

                    {/* Notify Manager on Phone */}
                    <button
                      onClick={() => handleNotifyManagerPhone(m)}
                      title="Notify manager on phone via WhatsApp & Push Alert"
                      className="py-1.5 px-2.5 rounded-xl bg-[#0C0B0A] hover:bg-[#F5A623] hover:text-[#0C0B0A] text-white text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                    >
                      <FiBell className="text-[#F5A623]" />
                      <span>Notify</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold pt-1">
                    <button
                      onClick={() => setSelectedMeetingDetail(m)}
                      className="text-[#0C0B0A] hover:text-[#F5A623] py-1 px-2.5 rounded-xl border border-[#E8E4DA] hover:bg-[#FAF9F5] cursor-pointer text-[11px]"
                    >
                      View Details
                    </button>

                    <div className="flex items-center gap-1">
                      {m.status !== 'Confirmed' && (
                        <button
                          onClick={() => handleUpdateMeetingStatus(m.id, 'Confirmed')}
                          className="px-2.5 py-1 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-[11px] cursor-pointer"
                        >
                          Confirm
                        </button>
                      )}
                      {m.status !== 'Completed' && (
                        <button
                          onClick={() => handleUpdateMeetingStatus(m.id, 'Completed')}
                          className="px-2.5 py-1 rounded-xl bg-[#0C0B0A] text-white hover:bg-black text-[11px] cursor-pointer"
                        >
                          Done
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL: MEETING DETAILS INSPECTOR WITH PDF & GOOGLE CALENDAR ACTIONS       */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {selectedMeetingDetail && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-2xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#E8E4DA] text-left space-y-4"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#F5A623] bg-amber-50 px-2.5 py-1 rounded-full">
                    {selectedMeetingDetail.meetingType}
                  </span>
                  <h3 className="text-xl font-bold text-[#0C0B0A] mt-2">
                    {selectedMeetingDetail.customerName}
                  </h3>
                  <div className="text-xs text-[#706B62]">
                    {selectedMeetingDetail.projectName} • Flat {selectedMeetingDetail.flatNumber}
                  </div>
                </div>
                <button onClick={() => setSelectedMeetingDetail(null)} className="p-1.5 text-slate-400 hover:text-slate-700">
                  <FiX />
                </button>
              </div>

              <div className="bg-[#FAF9F5] p-4 rounded-2xl border border-[#E8E4DA] space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#706B62]">Scheduled Date:</span>
                  <strong className="text-[#0C0B0A]">{selectedMeetingDetail.date} ({selectedMeetingDetail.time})</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#706B62]">Phone:</span>
                  <strong className="text-[#0C0B0A]">{selectedMeetingDetail.phone}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#706B62]">Location:</span>
                  <strong className="text-[#0C0B0A]">{selectedMeetingDetail.location}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#706B62]">Attendees:</span>
                  <strong className="text-[#0C0B0A]">{selectedMeetingDetail.attendees || 2} Persons</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#706B62]">Status:</span>
                  <span className="font-bold text-blue-600">{selectedMeetingDetail.status}</span>
                </div>
                {selectedMeetingDetail.notes && (
                  <p className="pt-2 text-[#706B62] border-t border-[#E8E4DA] italic">
                    "{selectedMeetingDetail.notes}"
                  </p>
                )}
              </div>

              {/* Functional Integration Buttons */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                {/* 1. Add to Google Calendar */}
                <a
                  href={generateGoogleCalendarUrl(selectedMeetingDetail)}
                  target="_blank"
                  rel="noreferrer"
                  className="py-2.5 px-2 rounded-xl bg-[#FAF9F5] hover:bg-[#F3EFE7] border border-[#E8E4DA] text-xs font-bold text-[#0C0B0A] flex flex-col items-center justify-center gap-1 text-center"
                >
                  <FiCalendar className="text-[#F5A623]" />
                  <span>Google Cal</span>
                </a>

                {/* 2. Export / Print PDF */}
                <button
                  onClick={() => handleExportMeetingPdf(selectedMeetingDetail)}
                  className="py-2.5 px-2 rounded-xl bg-[#FAF9F5] hover:bg-[#F3EFE7] border border-[#E8E4DA] text-xs font-bold text-[#0C0B0A] flex flex-col items-center justify-center gap-1 text-center cursor-pointer"
                >
                  <FiPrinter className="text-[#F5A623]" />
                  <span>Export PDF</span>
                </button>

                {/* 3. Notify Manager Phone */}
                <button
                  onClick={() => handleNotifyManagerPhone(selectedMeetingDetail)}
                  className="py-2.5 px-2 rounded-xl bg-[#0C0B0A] hover:bg-[#F5A623] hover:text-[#0C0B0A] text-white text-xs font-bold flex flex-col items-center justify-center gap-1 text-center cursor-pointer transition-all"
                >
                  <FiBell className="text-[#F5A623]" />
                  <span>Notify Phone</span>
                </button>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => handleDownloadIcs(selectedMeetingDetail)}
                  className="py-2.5 px-3 rounded-xl border border-[#E8E4DA] text-xs font-bold text-[#706B62] hover:bg-[#FAF9F5] cursor-pointer flex items-center justify-center gap-1"
                >
                  <FiDownload />
                  <span>Download .ics</span>
                </button>
                <button
                  onClick={() => handleUpdateMeetingStatus(selectedMeetingDetail.id, 'Completed')}
                  className="flex-1 py-2.5 rounded-xl bg-[#0C0B0A] text-white font-bold text-xs hover:bg-black cursor-pointer"
                >
                  Mark Completed
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================================= */}
      {/* MODAL: SCHEDULE NEW MEETING FORM                                          */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {showMeetingModal && (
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
                    Site Visit Booking
                  </span>
                  <h3 className="text-xl font-bold text-[#0C0B0A] mt-2">
                    Schedule Property Inspection
                  </h3>
                  <p className="text-xs text-[#706B62] font-light mt-0.5">
                    Will automatically sync with Google Calendar & notify manager's phone.
                  </p>
                </div>
                <button onClick={() => setShowMeetingModal(false)} className="p-1.5 text-slate-400 hover:text-slate-700">
                  <FiX />
                </button>
              </div>

              <form onSubmit={handleScheduleMeetingSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                    Customer Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={newMeetingForm.customerName}
                    onChange={(e) => setNewMeetingForm({ ...newMeetingForm, customerName: e.target.value })}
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
                      placeholder="+91 98301 23456"
                      value={newMeetingForm.phone}
                      onChange={(e) => setNewMeetingForm({ ...newMeetingForm, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm outline-none focus:border-[#F5A623]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      placeholder="customer@example.com"
                      value={newMeetingForm.email}
                      onChange={(e) => setNewMeetingForm({ ...newMeetingForm, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm outline-none focus:border-[#F5A623]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                      Select Project *
                    </label>
                    <select
                      value={newMeetingForm.projectId}
                      onChange={(e) => setNewMeetingForm({ ...newMeetingForm, projectId: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs font-semibold outline-none"
                    >
                      {projects.map((p) => (
                        <option key={p._id || p.id} value={p._id || p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                      Flat Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. A-1803"
                      value={newMeetingForm.flatNumber}
                      onChange={(e) => setNewMeetingForm({ ...newMeetingForm, flatNumber: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm outline-none focus:border-[#F5A623]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                      Meeting Type
                    </label>
                    <select
                      value={newMeetingForm.meetingType}
                      onChange={(e) => setNewMeetingForm({ ...newMeetingForm, meetingType: e.target.value })}
                      className="w-full px-2 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs font-semibold outline-none"
                    >
                      <option value="Site Visit">Site Visit</option>
                      <option value="Office Meeting">Office Meeting</option>
                      <option value="Property Discussion">Property Discussion</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                      Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={newMeetingForm.date}
                      onChange={(e) => setNewMeetingForm({ ...newMeetingForm, date: e.target.value })}
                      className="w-full px-2 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                      Time
                    </label>
                    <input
                      type="text"
                      placeholder="11:00 AM"
                      value={newMeetingForm.time}
                      onChange={(e) => setNewMeetingForm({ ...newMeetingForm, time: e.target.value })}
                      className="w-full px-2 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-xs outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      placeholder="Project Experience Center"
                      value={newMeetingForm.location}
                      onChange={(e) => setNewMeetingForm({ ...newMeetingForm, location: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm outline-none focus:border-[#F5A623]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#706B62] mb-1">
                      Attendees Count
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={newMeetingForm.attendees}
                      onChange={(e) => setNewMeetingForm({ ...newMeetingForm, attendees: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E8E4DA] text-sm outline-none"
                    />
                  </div>
                </div>

                <div className="pt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowMeetingModal(false)}
                    className="flex-1 py-3 rounded-2xl border border-[#E8E4DA] text-xs font-bold text-[#706B62] hover:bg-[#FAF9F5] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-2xl bg-[#0C0B0A] hover:bg-[#F5A623] hover:text-[#0C0B0A] text-white text-xs font-bold transition-all cursor-pointer shadow-md flex items-center justify-center gap-1.5"
                  >
                    <FiCalendar />
                    <span>Schedule & Notify Manager</span>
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

export default ScheduleMeetView;
