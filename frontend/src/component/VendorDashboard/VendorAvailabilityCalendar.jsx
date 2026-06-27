import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FaChevronLeft, FaChevronRight, FaCalendarAlt, FaSave, FaSpinner, FaTrash } from 'react-icons/fa';

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL;

// Token retrieval function matching dashboard logic
function getToken() {
  // Check standalone token first
  const standaloneToken = localStorage.getItem('token');
  if (standaloneToken) return standaloneToken;
  
  // Check user object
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
 * VendorAvailabilityCalendar
 *
 * Props:
 *   vendorId  {string}  required
 *   mode     'edit' | 'readonly'   default 'readonly'
 *   onDateClick  optional callback (date, status) => void  (readonly mode, e.g. select booking date)
 */
const VendorAvailabilityCalendar = ({ vendorId, mode = 'readonly', onDateClick }) => {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-based
  const [availability, setAvailability] = useState({}); // { 'YYYY-MM-DD': { status, note } }
  const [pendingChanges, setPendingChanges] = useState({}); // unsaved changes in edit mode
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null); // for note editing

  // Fetch availability from backend
  const fetchAvailability = useCallback(async () => {
    if (!vendorId) return;
    setLoading(true);
    try {
      const token = getToken();
      const res = await axios.get(`${BACKEND}/vendor/availability/${vendorId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        withCredentials: true
      });
      const map = {};
      (res.data.availability || []).forEach((entry) => {
        const key = toKey(entry.date);
        map[key] = { status: entry.status, note: entry.note || '' };
      });
      setAvailability(map);
      setPendingChanges({});
    } catch (err) {
      // Silent fail on fetch
    } finally {
      setLoading(false);
    }
  }, [vendorId]);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  // Build calendar grid for current month
  const getDaysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfMonth = (y, m) => new Date(y, m, 1).getDay();

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  // Merge saved + pending
  const getStatusForDate = (key) => {
    if (pendingChanges[key] !== undefined) return pendingChanges[key].status;
    if (availability[key]) return availability[key].status;
    return null; // unmarked
  };

  const getNoteForDate = (key) => {
    if (pendingChanges[key] !== undefined) return pendingChanges[key].note || '';
    if (availability[key]) return availability[key].note || '';
    return '';
  };

  // Cycle status: null -> available -> unavailable -> not_booked -> null (removes)
  const handleDayClick = (key, isPast) => {
    if (mode === 'readonly') {
      const status = getStatusForDate(key);
      if (onDateClick) onDateClick(key, status);
      return;
    }
    if (isPast) return; // can't mark past dates in edit mode

    const current = getStatusForDate(key);
    let next;
    if (current === null) next = 'available';
    else if (current === 'available') next = 'unavailable';
    else if (current === 'unavailable') next = 'not_booked';
    else next = null; // remove

    setPendingChanges(prev => {
      const updated = { ...prev };
      if (next === null) {
        updated[key] = { status: null, note: '' }; // mark for deletion
      } else {
        updated[key] = { status: next, note: getNoteForDate(key) };
      }
      return updated;
    });
    setSelectedDate(next !== null ? key : null);
  };

  const handleNoteChange = (key, note) => {
    setPendingChanges(prev => ({
      ...prev,
      [key]: { ...prev[key], note },
    }));
  };

  // Save all pending changes to backend
  const saveChanges = async () => {
    const token = getToken();
    
    if (!token) {
      toast.error('Please login again');
      return;
    }
    
    if (!vendorId) {
      toast.error('Vendor ID missing');
      return;
    }
    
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

      // Upsert entries
      if (toSet.length > 0) {
        await axios.post(
          `${BACKEND}/vendor/availability/${vendorId}`,
          { entries: toSet },
          { headers: { Authorization: `Bearer ${token}` }, withCredentials: true }
        );
      }

      // Delete removed entries
      for (const dateKey of toDelete) {
        await axios.delete(
          `${BACKEND}/vendor/availability/${vendorId}`,
          {
            data: { date: dateKey },
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }
        );
      }

      toast.success('Saved!');
      await fetchAvailability();
    } catch (err) {
      if (err.response?.status === 401) {
        toast.error('Please login again');
      } else {
        toast.error('Failed to save');
      }
    } finally {
      setSaving(false);
    }
  };

  // Build calendar cells
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const hasPending = Object.keys(pendingChanges).length > 0;

  const getMergedAvailability = () => {
    const merged = { ...availability };
    for (const [key, val] of Object.entries(pendingChanges)) {
      if (val.status === null) {
        delete merged[key]; 
      } else {
        merged[key] = val;
      }
    }
    return merged;
  };

  const mergedAvailability = getMergedAvailability();
  const availableCount = Object.values(mergedAvailability).filter(v => v.status === 'available').length;
  const unavailableCount = Object.values(mergedAvailability).filter(v => v.status === 'unavailable').length;
  const notBookedCount = Object.values(mergedAvailability).filter(v => v.status === 'not_booked').length;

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
        {mode === 'edit' && (
          <span className="text-xs text-gray-500 ml-2">Click a date to cycle: Available {'->'} Unavailable {'->'} Not Booked {'->'} Clear</span>
        )}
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
        <h3 className="text-lg font-semibold text-gray-800">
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

      {loading ? (
        <div className="flex justify-center items-center py-16">
          <FaSpinner className="animate-spin text-pink-500 text-3xl" />
        </div>
      ) : (
        <>
          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {DAYS.map(d => (
              <div key={d} className="text-center text-xs font-semibold text-gray-500 py-1">{d}</div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} />;
              const key = toKey(new Date(year, month, day));
              const isPast = key < today;
              const status = getStatusForDate(key);

              return (
                <div
                  key={key}
                  className={cellStyle(key, isPast)}
                  onClick={() => handleDayClick(key, isPast)}
                  title={status ? `${status}${getNoteForDate(key) ? ': ' + getNoteForDate(key) : ''}` : undefined}
                >
                  <span className="text-xs font-bold">{day}</span>
                  {status === 'available' && <span className="text-xs leading-none">A</span>}
                  {status === 'unavailable' && <span className="text-xs leading-none">U</span>}
                  {status === 'not_booked' && <span className="text-xs leading-none">N</span>}
                </div>
              );
            })}
          </div>

          {/* Note editor for selected date (edit mode) */}
          {mode === 'edit' && selectedDate && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm font-semibold text-blue-800 mb-2">
                Note for {selectedDate}
                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                  getStatusForDate(selectedDate) === 'available' ? 'bg-green-200 text-green-700' :
                  getStatusForDate(selectedDate) === 'unavailable' ? 'bg-red-200 text-red-700' :
                  'bg-yellow-200 text-yellow-700'
                }`}>
                  {getStatusForDate(selectedDate)}
                </span>
              </p>
              <input
                type="text"
                placeholder="Optional note (e.g., Morning slot only)"
                value={getNoteForDate(selectedDate)}
                onChange={e => handleNoteChange(selectedDate, e.target.value)}
                className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-300 focus:outline-none"
              />
            </div>
          )}

          {/* Summary count */}
          <div className="mt-4 flex gap-4 text-sm text-gray-600">
            <span>
              <span className="font-semibold text-green-700">{availableCount}</span>{' '}Available dates
            </span>
            <span>
              <span className="font-semibold text-red-700">{unavailableCount}</span>{' '}Unavailable dates
            </span>
            <span>
              <span className="font-semibold text-yellow-700">{notBookedCount}</span>{' '}Not booked dates
            </span>
          </div>

          {/* Save button (edit mode) */}
          {mode === 'edit' && (
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={saveChanges}
                disabled={!hasPending || saving}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm transition-all ${
                  hasPending && !saving
                    ? 'bg-pink-600 hover:bg-pink-700 text-white shadow-md'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                {saving ? <FaSpinner className="animate-spin" /> : <FaSave />}
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              {hasPending && (
                <button
                  type="button"
                  onClick={() => { setPendingChanges({}); setSelectedDate(null); }}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm border border-gray-300 text-gray-600 hover:bg-gray-50"
                >
                  <FaTrash className="text-xs" /> Discard
                </button>
              )}
              <span className="self-center text-xs text-gray-400">
                {hasPending ? `${Object.keys(pendingChanges).length} unsaved change(s)` : 'All saved'}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default VendorAvailabilityCalendar;
