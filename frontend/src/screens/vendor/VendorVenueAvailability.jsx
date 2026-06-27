import React from "react";
import { FiCalendar, FiMapPin } from "react-icons/fi";
import VenueAvailabilityCalendar from "../../component/VenueDashboard/VenueAvailabilityCalendar";

const VendorVenueAvailability = ({ venue }) => {
  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <FiCalendar className="text-blue-600 text-2xl" />
          <h2 className="text-2xl font-bold text-gray-900">
            Availability — {venue.name}
          </h2>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500 mt-2 ml-9">
          <FiMapPin className="w-3.5 h-3.5" />
          <span>{venue.location || venue.city || "N/A"}</span>
        </div>
        <p className="text-sm text-gray-500 mt-2 ml-9">
          Mark dates as available or booked. Customers will see this on your
          venue page to check availability before booking.
        </p>
      </div>

      {/* Calendar */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <VenueAvailabilityCalendar
          venueId={venue._id}
          mode="edit"
        />
      </div>

      {/* Legend */}
      <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          How it works
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="flex items-start gap-3">
            <div className="w-4 h-4 rounded-full bg-emerald-400 mt-0.5 flex-shrink-0"></div>
            <div>
              <p className="font-medium text-gray-700">Available</p>
              <p className="text-gray-500 text-xs">
                Date is open for bookings. Customers can see this.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-4 h-4 rounded-full bg-red-400 mt-0.5 flex-shrink-0"></div>
            <div>
              <p className="font-medium text-gray-700">Booked</p>
              <p className="text-gray-500 text-xs">
                Date is already booked. Customers will see it as unavailable.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-4 h-4 rounded-full bg-gray-200 mt-0.5 flex-shrink-0"></div>
            <div>
              <p className="font-medium text-gray-700">Unmarked</p>
              <p className="text-gray-500 text-xs">
                No status set. Click on a date to set its availability.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorVenueAvailability;
