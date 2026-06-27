import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import {
  FiEdit, FiEye, FiStar, FiCheckCircle, FiXCircle,
  FiAlertCircle, FiExternalLink
} from "react-icons/fi";
import CreateQRVenueModal from "./Modals/CreateQRVenueModal";
import EditQRVenueModal from "./Modals/EditQRVenueModal";

const QRVenueManagement = () => {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [selectedType, setSelectedType] = useState("All");

  useEffect(() => {
    fetchVenues();
  }, []);

  const fetchVenues = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/venue/`,
        { withCredentials: true }
      );
      const venueList = response.data?.venues || response.data || [];
      setVenues(Array.isArray(venueList) ? venueList : []);
    } catch (error) {
      console.error("Error fetching venues:", error);
      toast.error("Failed to fetch venues");
    } finally {
      setLoading(false);
    }
  };

  const handleEditVenue = (venue) => {
    setSelectedVenue(venue);
    setShowEditModal(true);
  };

  const handleViewProfile = (venue) => {
    setSelectedVenue(venue);
    setShowProfileModal(true);
  };

  const handleVenueAction = async (venueId, action) => {
    try {
      await axios.put(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/venue/admin/${venueId}/status`,
        {
          status:
            action === "approve"
              ? "approved"
              : action === "activate"
              ? "active"
              : action === "reject"
              ? "rejected"
              : "suspended",
        },
        { withCredentials: true }
      );
      fetchVenues();
      toast.success(`Venue ${action}d successfully`);
    } catch (error) {
      console.error("Error performing venue action:", error);
      toast.error("Failed to perform action");
    }
  };

  const generateSlug = (name) => {
    return name
      ?.toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="mt-2 text-gray-600">Loading QR venues...</p>
      </div>
    );
  }

  const venueTypes = [
    "All",
    ...new Set(venues.map((v) => v.type || "N/A").filter(Boolean)),
  ];
  const filteredVenues =
    selectedType === "All"
      ? venues
      : venues.filter((v) => (v.type || "N/A") === selectedType);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          QR Venue Management
        </h2>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-600">
            Total Venues: {filteredVenues.length}
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add QR Venue
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Venue
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <div className="flex items-center">
                  <span>Type</span>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="ml-2 bg-transparent text-gray-500 text-xs font-medium uppercase tracking-wider border border-gray-200 rounded outline-none cursor-pointer focus:ring-0 p-1"
                  >
                    {venueTypes.map((t, idx) => (
                      <option key={idx} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Location
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Menu Pkgs
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredVenues.map((venue) => (
              <tr key={venue._id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="h-10 w-10 flex-shrink-0">
                      <img
                        className="h-10 w-10 rounded-full object-cover"
                        src={
                          venue.CoverImage ||
                          venue.coverImgSrc ||
                          venue.photos?.[0] ||
                          "https://via.placeholder.com/40x40?text=V"
                        }
                        alt={venue.name}
                      />
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {venue.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {venue.email}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {venue.type || "N/A"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {venue.location || venue.city || "N/A"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      venue.status === "approved"
                        ? "bg-green-100 text-green-800"
                        : venue.status === "active"
                        ? "bg-blue-100 text-blue-800"
                        : venue.status === "pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {venue.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {venue.menu?.packages?.length || 0}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    {/* View Page Link */}
                    <button
                      onClick={() => {
                        const slug = generateSlug(venue.name);
                        window.open(`/venue/${slug}`, "_blank");
                      }}
                      className="text-indigo-600 hover:text-indigo-900"
                      title="View Venue Page"
                    >
                      <FiExternalLink className="w-4 h-4" />
                    </button>

                    {/* View Profile */}
                    <button
                      onClick={() => handleViewProfile(venue)}
                      className="text-blue-600 hover:text-blue-900"
                      title="View Profile"
                    >
                      <FiEye className="w-4 h-4" />
                    </button>

                    {/* Edit */}
                    <button
                      onClick={() => handleEditVenue(venue)}
                      className="text-green-600 hover:text-green-900"
                      title="Edit"
                    >
                      <FiEdit className="w-4 h-4" />
                    </button>

                    {/* Status Actions */}
                    {venue.status === "pending" && (
                      <>
                        <button
                          onClick={() =>
                            handleVenueAction(venue._id, "approve")
                          }
                          className="text-green-600 hover:text-green-900"
                          title="Approve"
                        >
                          <FiCheckCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() =>
                            handleVenueAction(venue._id, "reject")
                          }
                          className="text-red-600 hover:text-red-900"
                          title="Reject"
                        >
                          <FiXCircle className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    {venue.status === "approved" && (
                      <>
                        <button
                          onClick={() =>
                            handleVenueAction(venue._id, "activate")
                          }
                          className="text-green-600 hover:text-green-900"
                          title="Activate"
                        >
                          <FiCheckCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() =>
                            handleVenueAction(venue._id, "suspend")
                          }
                          className="text-orange-600 hover:text-orange-900"
                          title="Suspend"
                        >
                          <FiAlertCircle className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    {venue.status === "active" && (
                      <button
                        onClick={() =>
                          handleVenueAction(venue._id, "suspend")
                        }
                        className="text-orange-600 hover:text-orange-900"
                        title="Suspend"
                      >
                        <FiAlertCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filteredVenues.length === 0 && (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                  No venues found. Click "Add QR Venue" to create one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modals */}
      {showCreateModal && (
        <CreateQRVenueModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={fetchVenues}
        />
      )}

      {showEditModal && selectedVenue && (
        <EditQRVenueModal
          venue={selectedVenue}
          onClose={() => {
            setShowEditModal(false);
            setSelectedVenue(null);
          }}
          onSuccess={fetchVenues}
        />
      )}

      {showProfileModal && selectedVenue && (
        <VenueProfileModal
          venue={selectedVenue}
          onClose={() => {
            setShowProfileModal(false);
            setSelectedVenue(null);
          }}
        />
      )}
    </div>
  );
};

export default QRVenueManagement;

/* ─── Venue Profile Modal ─── */
const VenueProfileModal = ({ venue, onClose }) => {
  const generateSlug = (name) => {
    return name
      ?.toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-3xl shadow-lg rounded-md bg-white mb-10">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Venue Profile</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl"
          >
            ✕
          </button>
        </div>

        {/* Cover Image */}
        {(venue.CoverImage || venue.coverImgSrc) && (
          <div className="mb-4 rounded-lg overflow-hidden h-48">
            <img
              src={venue.CoverImage || venue.coverImgSrc}
              alt={venue.name}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="space-y-3">
          <div>
            <b>Venue Name:</b> {venue.name}
          </div>
          <div>
            <b>Email:</b> {venue.email}
          </div>
          <div>
            <b>Phone:</b> {venue.phone}
          </div>
          <div>
            <b>Type:</b> {venue.type}
          </div>
          <div>
            <b>Location:</b> {venue.location || venue.address}
          </div>
          <div>
            <b>City:</b> {venue.city}
          </div>
          <div>
            <b>Capacity:</b> {venue.capacity || "N/A"}
          </div>
          <div>
            <b>Status:</b>{" "}
            <span
              className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                venue.status === "approved"
                  ? "bg-green-100 text-green-800"
                  : venue.status === "active"
                  ? "bg-blue-100 text-blue-800"
                  : venue.status === "pending"
                  ? "bg-yellow-100 text-yellow-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {venue.status}
            </span>
          </div>
          <div>
            <b>Description:</b>
            <p className="text-gray-600 text-sm mt-1">
              {venue.description || "No description"}
            </p>
          </div>

          {/* Menu Packages */}
          {venue.menu?.packages?.length > 0 && (
            <div>
              <b>Menu Packages:</b>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                {venue.menu.packages.map((pkg, i) => (
                  <div
                    key={i}
                    className="border rounded-lg p-3 bg-blue-50/50"
                  >
                    <h5 className="font-bold text-blue-700">
                      {pkg.name} — ₹{pkg.pricePerPlate}/plate
                    </h5>
                    {pkg.menu &&
                      Object.entries(pkg.menu).map(
                        ([section, dishes]) =>
                          dishes?.length > 0 && (
                            <div key={section} className="mt-1">
                              <span className="text-xs font-bold capitalize text-gray-700">
                                {section}:
                              </span>{" "}
                              <span className="text-xs text-gray-600">
                                {Array.isArray(dishes)
                                  ? dishes.join(", ")
                                  : dishes}
                              </span>
                            </div>
                          )
                      )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Amenities */}
          {venue.amenities?.length > 0 && (
            <div>
              <b>Amenities:</b>
              <div className="flex flex-wrap gap-1 mt-1">
                {venue.amenities.map((a, i) => (
                  <span
                    key={i}
                    className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Gallery */}
          {venue.photos?.length > 0 && (
            <div>
              <b>Gallery Photos:</b>
              <div className="grid grid-cols-3 md:grid-cols-4 gap-2 mt-2">
                {venue.photos.map((photo, i) => (
                  <img
                    key={i}
                    src={photo}
                    alt={`Photo ${i + 1}`}
                    className="w-full h-20 object-cover rounded"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Venue Page Link */}
          <div className="pt-3 border-t">
            <b>Venue Page URL:</b>
            <a
              href={`/venue/${generateSlug(venue.name)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline ml-2 text-sm"
            >
              /venue/{generateSlug(venue.name)}
            </a>
          </div>
        </div>

        <div className="mt-4 flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
