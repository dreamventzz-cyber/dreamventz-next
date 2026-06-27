import { useState } from "react";

const AVAILABLE_SERVICES = [
  { id: "venue", label: "Venue" },
  { id: "catering", label: "Catering" },
  { id: "decor", label: "Decor" },
  { id: "photo", label: "Photography & Videography" },
];

const SERVICE_OPTIONS = {
  venue: [
    { id: "indoor", label: "Indoor" },
    { id: "outdoor", label: "Outdoor" },
    { id: "ac", label: "AC (+₹2000)" },
    { id: "parking", label: "Parking (+₹1000)" },
    { id: "accessible", label: "Accessible (+₹500)" },
  ],
  catering: [
    { id: "veg", label: "Veg" },
    { id: "nonveg", label: "Non-Veg (+₹200/guest)" },
    { id: "dessert", label: "Dessert Counter (+₹3000)" },
  ],
  decor: [
    { id: "minimal", label: "Minimal" },
    { id: "floral", label: "Floral (+₹3000)" },
    { id: "neon", label: "Neon (+₹4000)" },
    { id: "festive", label: "Festive (+₹5000)" },
  ],
  photo: [
    { id: "drone", label: "Drone (+₹5000)" },
    { id: "livestream", label: "Livestream (+₹4000)" },
    { id: "teaser", label: "Teaser Video (+₹3000)" },
  ],
};

export default function AddServices({ form, setForm, onNext, onBack }) {
  const toggleService = (svcId) => {
    setForm((f) => {
      const has = f.services.includes(svcId);
      return {
        ...f,
        services: has ? f.services.filter((s) => s !== svcId) : [...f.services, svcId],
        serviceOptions: has
          ? Object.fromEntries(Object.entries(f.serviceOptions).filter(([k]) => k !== svcId))
          : f.serviceOptions,
      };
    });
  };

  const toggleOption = (svcId, optId) => {
    setForm((f) => {
      const opts = f.serviceOptions[svcId] || [];
      const has = opts.includes(optId);
      return {
        ...f,
        serviceOptions: {
          ...f.serviceOptions,
          [svcId]: has ? opts.filter((o) => o !== optId) : [...opts, optId],
        },
      };
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <h2 className="text-2xl font-bold mb-4">Select Services</h2>
      <div className="space-y-4">
        {AVAILABLE_SERVICES.map((svc) => {
          const selected = form.services.includes(svc.id);
          return (
            <div key={svc.id} className="border rounded-xl p-4">
              <label className="flex items-center gap-3 cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => toggleService(svc.id)}
                  className="w-5 h-5"
                />
                {svc.label}
              </label>
              {selected && SERVICE_OPTIONS[svc.id] && (
                <div className="mt-3 ml-8 flex flex-wrap gap-2">
                  {SERVICE_OPTIONS[svc.id].map((opt) => (
                    <label key={opt.id} className="flex items-center gap-1 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={(form.serviceOptions[svc.id] || []).includes(opt.id)}
                        onChange={() => toggleOption(svc.id, opt.id)}
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex justify-between mt-6">
        <button
          className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 text-gray-700 font-medium"
          onClick={onBack}
        >
          Back
        </button>
        <button
          className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold"
          onClick={onNext}
          disabled={form.services.length === 0}
        >
          Next: Suggested Combos
        </button>
      </div>
    </div>
  );
}
