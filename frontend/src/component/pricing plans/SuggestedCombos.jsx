const COMBOS = [
  {
    id: "proposal_combo",
    title: "Proposal Package",
    description: "Decor + Photography — perfect for intimate proposals",
    services: ["Decor (Custom)", "Photography"],
  },
  {
    id: "wedding_combo",
    title: "Wedding Essentials",
    description: "Venue + Catering + Floral Decor — all-in-one wedding bundle",
    services: ["Venue", "Catering (Veg)", "Decor (Floral)"],
  },
  {
    id: "photo_booth",
    title: "Photo Booth Add-on",
    description: "Add a fun photo booth to your photography package",
    services: ["Photography + Booth"],
  },
  {
    id: "dj_band",
    title: "Entertainment Bundle",
    description: "DJ + Live Band — keep the energy going all night",
    services: ["DJ", "Live Band"],
  },
];

export default function SuggestedCombos({ onAddCombo }) {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <h2 className="text-2xl font-bold mb-2">Suggested Combos</h2>
      <p className="text-gray-500 mb-4">Add a pre-built combo to your package</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {COMBOS.map((combo) => (
          <div key={combo.id} className="border rounded-xl p-4 flex flex-col gap-2">
            <h3 className="font-semibold text-lg">{combo.title}</h3>
            <p className="text-gray-500 text-sm">{combo.description}</p>
            <ul className="text-sm text-gray-700 list-disc ml-4">
              {combo.services.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <button
              className="mt-auto px-4 py-2 bg-blue-50 text-blue-700 rounded-lg font-medium hover:bg-blue-100"
              onClick={() => onAddCombo(combo)}
            >
              Add Combo
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
