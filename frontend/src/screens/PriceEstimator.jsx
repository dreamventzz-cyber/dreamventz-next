import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {FaUsers, FaMapMarkerAlt, FaCalendarAlt} from 'react-icons/fa';
/* ------------------ CONSTANTS ------------------ */

const EVENT_MULTIPLIER = {
  Wedding: 1.3,
  Reception: 1.2,
  Engagement: 1.0,
  Birthday: 0.9,
  Anniversary: 1.0,
  "Cocktail Party": 1.15,
  "Corporate Event": 1.1,
  "Baby Shower": 0.85,
  "Get-together": 0.9,
};

const CITY_MULTIPLIER = {
  Mumbai: 1.2,
  "Navi Mumbai": 1.1,
  Thane: 1.1,
  Kalyan: 1.0,
  Dombivli: 1.0,
  Mulund: 1.15,
  Andheri: 1.2,
  Bandra: 1.25,
  Pune: 1.0,
};

const SEASON_MULTIPLIER = (date) => {
  const month = new Date(date).getMonth() + 1;
  if ([11, 12, 1, 2].includes(month)) return 1.25;
  if ([3, 10].includes(month)) return 1.1;
  return 0.9;
};

const DAY_MULTIPLIER = (date) => {
  const day = new Date(date).getDay();
  if (day === 0 || day === 6) return 1.15;
  if (day === 5) return 1.1;
  return 1.0;
};

/* ------------------ COMPONENT ------------------ */

export default function PriceEstimator() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    eventType: "Wedding",
    city: "Mumbai",
    guests: 200,
    budget: 100000,
    date: "",
  });

  const [estimate, setEstimate] = useState(null);
  const [activeTab, setActiveTab] = useState("venues");
  const [venues, setVenues] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);

  /* ------------------ HANDLERS ------------------ */

  const handleVenueClick = (venue) => {
    navigate(`/event-venues/${venue.slug || venue._id}`, {
      state: { venue },
    });
  };

    const getDiscountedDisplay = (price) => {
  const numeric = Number(price);
  if (isNaN(numeric)) return null;

  const discounted = Math.round(numeric * 0.7); // 30% OFF
  return {
    original: numeric.toLocaleString(),
    discounted: discounted.toLocaleString(),
  };
};
  const handleEstimate = async () => {
    if (!form.date) {
      alert("Please select an event date");
      return;
    }




    const basePerGuest = 400;
    const estimated =
      basePerGuest *
      form.guests *
      (CITY_MULTIPLIER[form.city] || 1) *
      (EVENT_MULTIPLIER[form.eventType] || 1) *
      SEASON_MULTIPLIER(form.date) *
      DAY_MULTIPLIER(form.date);

    setEstimate({
      min: Math.round(estimated * 0.9),
      max: Math.round(estimated * 1.1),
    });

    setActiveTab("venues");

    const payload = {
      eventType: form.eventType,
      city: form.city,
      guestCount: form.guests,
      budget: form.budget,
    };

    setLoading(true);
    try {
      const venueRes = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/venue/estimate`,
        payload
      );

      // const packageRes = await axios.post(
      //   `${process.env.NEXT_PUBLIC_BACKEND_URL}/package/estimate`,
      //   payload
      // );

      setVenues(venueRes.data?.venues || []);
      // setPackages(packageRes.data?.packages || []);
    } catch (err) {
      console.error(err);
      setVenues([]);
      setPackages([]);
    } finally {
      setLoading(false);
    }
  };

  /* ------------------ JSX ------------------ */

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-white to-blue-50/50 py-20 px-4"> 
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-serif font-bold text-[#001B44] mb-2">
          Event Price Estimator
        </h1>
        <p className="text-gray-600 mb-8">
          Instantly estimate your event cost and explore matching venues.
        </p>

        {/* INPUT CARD */}
        <div className="bg-white rounded-3xl shadow-2xl p-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
            {[
              ["Event Type", "eventType", EVENT_MULTIPLIER],
              ["City", "city", CITY_MULTIPLIER],
            ].map(([label, key, options]) => (
              <div key={key}>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  {label}
                </label>
                <select
                  value={form[key]}
                  onChange={(e) =>
                    setForm({ ...form, [key]: e.target.value })
                  }
                  className="w-full rounded-xl border-gray-300 px-4 py-3"
                >
                  {Object.keys(options).map((opt) => (
                    <option key={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            ))}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Event Date
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full rounded-xl border-gray-300 px-4 py-3"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Guest Count
              </label>
              <input
                type="number"
                value={form.guests}
                onChange={(e) =>
                  setForm({ ...form, guests: Number(e.target.value) })
                }
                className="w-full rounded-xl border-gray-300 px-4 py-3"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Budget (₹)
              </label>
              <input
                type="number"
                value={form.budget}
                onChange={(e) =>
                  setForm({ ...form, budget: Number(e.target.value) })
                }
                className="w-full rounded-xl border-gray-300 px-4 py-3"
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={handleEstimate}
                className="w-full bg-[#0B71B9] hover:bg-[#001B44] text-white py-3 rounded-xl font-semibold shadow-lg"
              >
                Estimate Price
              </button>
            </div>
          </div>
        </div>

        {/* ESTIMATE CARD */}
        {estimate && (
          <div className="mt-14 bg-white rounded-3xl shadow-xl p-10 border border-blue-100">
            <p className="text-sm text-gray-500 mb-2">
              Estimated budget range
            </p>
            <p className="text-4xl font-bold text-[#0B71B9]">
              ₹{estimate.min.toLocaleString()} – ₹
              {estimate.max.toLocaleString()}
            </p>
          </div>
        )}

        {/* TABS */}
        {estimate && (
          <>
            <div className="flex gap-4 mt-12 mb-8">
              {["venues", "packages"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-2 rounded-full font-semibold ${
                    activeTab === tab
                      ? "bg-[#0B71B9] text-white"
                      : "bg-blue-100 text-[#0B71B9]"
                  }`}
                >
                  {tab === "venues" ? "Venues" : "Predefined Packages"}
                </button>
              ))}
            </div>

            {/* VENUES */}
            {activeTab === "venues" && (
              <div>
                {loading && (
                  <div className="text-center p-12 bg-white rounded-2xl">
                    Loading venues…
                  </div>
                )}

                {!loading && venues.length === 0 && (
                  <div className="text-center p-12 bg-white rounded-2xl">
                    No venues match your criteria.
                  </div>
                )}

                { venues.length > 0 && (
                  <div className="grid md:grid-cols-3 sm:grid-cols-2 gap-8">
                    {venues.map((venue) => (
                      <div
                        key={venue._id}
                        className="bg-white rounded-xl shadow hover:shadow-xl transition flex flex-col"
                      >
                        <img
                          src={venue.coverImgSrc}
                          alt={venue.name}
                          className="h-56 w-full object-cover rounded-t-xl"
                        />

                        <div className="p-5 flex flex-col flex-1">
                          <h3 className="font-bold text-black mb-1">{venue.name}</h3>
                          <p className="text-sm text-gray-600 mb-2">
                            {venue.location}
                          </p>

                          <span className="inline-flex items-center my-1 gap-1 text-gray-700 text-xs font-semibold">
                            <FaUsers/>Guest:{" "}
                            {venue.capacity?.maxCapacity ||
                              venue.capacity ||
                              venue.oldCapacity?.maxCapacity}
                          </span>
{/* Pricing Section */}
<div className="mb-8 space-y-1">
  {/* Veg Pricing */}
  {venue.price?.veg &&
    !["NA", "N/A", "On Request"].includes(venue.price.veg) &&
    (() => {
      const veg = getDiscountedDisplay(venue.price.veg);
      return (
        veg && (
          <div className="text-sm font-semibold flex gap-2 items-center">
            <span>Veg-</span>
            <span className="line-through text-gray-400 text-xs">
              ₹{veg.original}
            </span>
            <span className="text-green-600">₹{veg.discounted}</span>
            <span className="text-xs bg-green-100 text-green-700 px-2 rounded-full">
              30% OFF
            </span>
          </div>
        )
      );
    })()}

  {/* Non-Veg Pricing */}
  {venue.price?.nonVeg &&
    !["NA", "N/A", "On Request"].includes(venue.price.nonVeg) &&
    (() => {
      const nv = getDiscountedDisplay(venue.price.nonVeg);
      return (
        nv && (
          <div className="text-sm font-semibold flex gap-2 items-center">
            <span>Non-Veg-</span>
            <span className="line-through text-gray-400 text-xs">
              ₹{nv.original}
            </span>
            <span className="text-red-600">₹{nv.discounted}</span>
            <span className="text-xs bg-red-100 text-red-700 px-2 rounded-full">
              30% OFF
            </span>
          </div>
        )
      );
    })()}

  {/* Package / Rent Pricing */}
  {venue.rentPrice &&
    !["NA", "N/A", "On Request"].includes(venue.rentPrice) &&
    (() => {
      const rent = getDiscountedDisplay(venue.rentPrice);
      return (
        rent && (
          <div className="text-sm font-bold flex gap-2 items-center">
            <span>Packages</span>
            <span className="line-through text-gray-400 text-xs">
              ₹{rent.original}
            </span>
            <span className="text-[#0B71B9]">₹{rent.discounted}</span>
            <span className="text-xs bg-blue-100 text-[#0B71B9] px-2 rounded-full">
              30% OFF
            </span>
          </div>
        )
      );
    })()}

  {/* On Request */}
  {venue.rentPrice === "On Request" && (
    <div className="text-sm font-bold text-[#0B71B9]">
      Packages: On Request
    </div>
  )}
</div>

                          <button
                            onClick={() => handleVenueClick(venue)}
                            className="mt-auto bg-[#0B71B9] text-white py-2 rounded-lg font-semibold"
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PACKAGES */}
            {activeTab === "packages" && (
              <div className="bg-white rounded-2xl p-12 text-center">
                {loading
                  ? "Fetching packages…"
                  : packages.length === 0
                  ? "No packages available."
                  : "Package cards go here"}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
