import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FaChevronLeft, FaChevronRight, FaCalendarAlt, FaSave, FaSpinner, FaTrash } from 'react-icons/fa';

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL;

// Token retrieval function matching dashboard logic
function getToken() {
  const userString = localStorage.getItem('user');
  if (userString) {
    try {
      const userObj = JSON.parse(userString);
      if (userObj.token) return userObj.token;
    } catch (e) {}
  }
  return null;
}

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

// Normalize date to ISO date string YYYY-MM-DD (local)
const toKey = (date) => {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const today = toKey(new Date());

/**
 * Debug VendorAvailabilityCalendar
 */
const VendorAvailabilityCalendarDebug = ({ vendorId, mode = 'readonly', onDateClick }) => {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [availability, setAvailability] = useState({});
  const [pendingChanges, setPendingChanges] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);

  // Fetch availability from backend
  const fetchAvailability = useCallback(async () => {
    if (!vendorId) return;
    setLoading(true);
    try {
      const token = getToken();
      console.log('DEBUG: Fetching availability with token:', token ? 'YES' : 'NO');
      console.log('DEBUG: Vendor ID:', vendorId);
      
      const res = await axios.get(`${BACKEND}/api/vendor/availability/${vendorId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        withCredentials: true
      });
      
      console.log('DEBUG: Fetch response:', res.data);
      const map = {};
      (res.data.availability || []).forEach((entry) => {
        const key = toKey(entry.date);
        map[key] = { status: entry.status, note: entry.note || '' };
      });
      setAvailability(map);
      setPendingChanges({});
      console.log('DEBUG: Availability loaded:', Object.keys(map).length, 'entries');
    } catch (err) {
      console.error('DEBUG: Fetch error:', err);
      toast.error('Failed to fetch availability');
    } finally {
      setLoading(false);
    }
  }, [vendorId]);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  // Handle day click
  const handleDayClick = (key, isPast) => {
    if (mode === 'readonly') {
      const status = getStatusForDate(key);
      if (onDateClick) onDateClick(key, status);
      return;
    }
    if (isPast) return; // can't mark past dates in edit mode
    setPendingChanges(prev => {
      const current = getStatusForDate(key);
      let next;
      if (current === null) next = 'available';
      else if (current === 'available') next = 'unavailable';
      else if (current === 'unavailable') next = 'not_booked';
      else next = null; // remove
      return { ...prev, [key]: { status: next, note: getNoteForDate(key) } };
    });
    setSelectedDate(next !== null ? key : null);
  };

  const getStatusForDate = (key) => {
    if (pendingChanges[key] !== undefined) return pendingChanges[key].status;
    if (availability[key]) return availability[key].status;
    return null;
  };

  const getNoteForDate = (key) => {
    if (pendingChanges[key] !== undefined) return pendingChanges[key].note;
    if (availability[key]) return availability[key].note;
    return '';
  };

  // Save all pending changes to backend
  const saveChanges = async () => {
    const token = getToken();
    console.log('DEBUG: Save changes called');
    console.log('DEBUG: Token available:', token ? 'YES' : 'NO');
    console.log('DEBUG: Pending changes:', Object.keys(pendingChanges).length);
    
    setSaving(true);
    try {
      const toSet = [];
      const toDelete = [];

      for (const [key, val] of Object.entries(pendingChanges)) {
        if (val.status === null) {
          if (availability[key]) toDelete.push(key);
        } else {
          toSet.push({ date: key, status: val.status, note: val.note || '' });
        }
      }

      console.log('DEBUG: To set entries:', toSet.length);
      console.log('DEBUG: To delete entries:', toDelete.length);

      // Upsert entries
      if (toSet.length > 0) {
        console.log('DEBUG: Making POST request to:', `${BACKEND}/api/vendor/availability/${vendorId}`);
        const res = await axios.post(
          `${BACKEND}/api/vendor/availability/${vendorId}`,
          { entries: toSet },
          token ? { headers: { Authorization: `Bearer ${token}` }, withCredentials: true } : { withCredentials: true }
        );
        console.log('DEBUG: POST response:', res.data);
      }

      // Delete removed entries
      for (const dateKey of toDelete) {
        console.log('DEBUG: Making DELETE request for:', dateKey);
        await axios.delete(
          `${BACKEND}/api/vendor/availability/${vendorId}`,
          {
            data: { date: dateKey },
            ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
            withCredentials: true,
          }
        );
      }

      toast.success('Availability saved!');
      await fetchAvailability();
    } catch (err) {
      console.error('DEBUG: Save error:', err);
      if (err.response) {
        console.error('DEBUG: Error response:', err.response.data);
        console.error('DEBUG: Error status:', err.response.status);
      }
      toast.error('Failed to save availability');
    } finally {
      setSaving(false);
    }
  };

  // Build calendar grid for current month
  const getDaysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfMonth = (y, m) => new Date(y, m, 1).getDay();

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y - 1); }
    else { setMonth(m - 1); }
  };

  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y + 1); }
    else { setMonth(m + 1); }
  };

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const getStatusForDate = (key) => {
    if (pendingChanges[key] !== undefined) return pendingChanges[key].status;
    if (availability[key]) return availability[key].status;
    return null;
  };

  const getNoteForDate = (key) => {
    if (pendingChanges[key] !== undefined) return pendingChanges[key].note;
    if (availability[key]) return availability[key].note;
    return '';
  };

  const cellStyle = (key, isPast) => {
    const status = getStatusForDate(key);
    const isToday = key === today;
    const isSelected = selectedDate === key;
    let bg = 'bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200';
    if (status === 'available') bg = 'bg-green-100 hover:bg-green-200 text-green-800 border-green-300';
    if (status === 'unavailable') bg = 'bg-red-100 hover:bg-red-200 text-red-800 border-red-300';
    if (status === 'not_booked') bg = 'bg-yellow-100 hover:bg-yellow-200 text-yellow-800 border-yellow-300';
    if (isPast && mode === 'edit') bg = 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-60 border-gray-200';
    if (isToday) bg += ' ring-2 ring-pink-500';
    if (isSelected && mode === 'edit') bg += ' ring-2 ring-blue-500';

    return `w-full aspect-square flex flex-col items-center justify-center rounded-lg border text-sm font-medium transition-all ${
      mode === 'edit' && !isPast ? 'cursor-pointer' : mode === 'readonly' ? 'cursor-pointer' : ''
    } ${bg}`;
  };

  return (
    <div className="w-full">
      {/* Debug Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
        <h3 className="text-lg font-semibold text-blue-800 mb-2">Debug Information</h3>
        <div className="text-sm space-y-1">
          <p><strong>Vendor ID:</strong> {vendorId}</p>
          <p><strong>Token Available:</strong> {getToken() ? 'YES' : 'NO'}</p>
          <p><strong>Pending Changes:</strong> {Object.keys(pendingChanges).length}</p>
          <button
            onClick={saveChanges}
            disabled={Object.keys(pendingChanges).length === 0 || saving}
            className="bg-blue-600 text-white px-4 py-2 rounded disabled:bg-gray-400"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-4 text-sm">
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-green-200 border border-green-400 inline-block"></span>
          Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-red-200 border border-red-400 inline-block"></span>
          Unavailable
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-yellow-200 border border-yellow-400 inline-block"></span>
          Not Booked
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-gray-100 border border-gray-300 inline-block"></span>
          Not Marked
        </span>
        <span className="text-xs text-gray-500 ml-2">Click to cycle: Available → Unavailable → Not Booked → Clear</span>
      </div>

      {/* Month navigator */}
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={prevMonth}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <FaChevronLeft className="text-gray-600" />
        </button>
        <h3 className="text-lg font-semibold text-gray-900">
          {MONTHS[month]} {year}
        </h3>
        <button
          type="button"
          onClick={nextMonth}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <FaChevronRight className="text-gray-600" />
        </button>
      </div>

      {/* Calendar grid */}
      {loading ? (
        <div className="flex justify-center items-center py-16">
          <FaSpinner className="animate-spin text-pink-500 text-3xl" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-7 gap-1 mb-1">
            {DAYS.map(d => (
              <div key={d} className="text-center text-xs font-semibold text-gray-500 py-1">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} />;
              const key = toKey(new Date(year, month, day));
              const isPast = key < today;
              return (
                <div
                  key={key}
                  className={cellStyle(key, isPast)}
                  onClick={() => handleDayClick(key, isPast)}
                  title={getStatusForDate(key) ? `${getStatusForDate(key)}: ${getNoteForDate(key) || 'no note'}` : undefined}
                >
                  <span className="text-xs font-bold">{day}</span>
                  {getStatusForDate(key) === 'available' && <span className="text-xs leading-none">A</span>}
                  {getStatusForDate(key) === 'unavailable' && <span className="text-xs leading-none">U</span>}
                  {getStatusForDate(key) === 'not_booked' && <span className="text-xs leading-none">N</span>}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default VendorAvailabilityCalendarDebug;
