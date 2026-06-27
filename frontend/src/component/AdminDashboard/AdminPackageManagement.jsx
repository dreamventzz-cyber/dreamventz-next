import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import {
    FiPlus, FiEdit, FiTrash2, FiX, FiSave,
    FiToggleLeft, FiToggleRight, FiSearch
} from "react-icons/fi";
import { FaMapMarkerAlt, FaBuilding, FaUsers, FaTrash, FaUpload, FaPlus } from "react-icons/fa";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL;
// Cloudinary Upload Helper
async function uploadToCloudinary(file) {
    const formData = new FormData();
    formData.append("image", file);
    const res = await fetch(`${BACKEND}/upload/image`, {
        method: "POST",
        body: formData,
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message || "Upload failed");
    return data.url;
}

const CATEGORIES = [
    "Wedding", "Destination", "Birthday", "Anniversary",
    "International", "Engagement", "Clubs", "Celebration", "Other",
];

const PACKAGE_TYPES = [
    {
        value: "general",
        label: "General Package",
        description: "Standard package without a specific venue or vendor",
        icon: "",
    },
    {
        value: "venue-predefined",
        label: "Venue Pre-Defined",
        description: "Package provided by / tied to a specific venue",
        icon: "",
    },
    {
        value: "predefined-with-venue-vendors",
        label: "Pre-Defined with Venue & Vendors",
        description: "Admin curates a full package — specific venue + handpicked vendors",
        icon: "",
    },
];

const PACKAGE_INCLUDES_TAGS = [
    "Venue", "Catering", "Decoration", "DJ", "Rooms", "Dhol", "LED Wall",
    "Mehndi Artist", "Pandit Ji", "Shehnai", "Entertainment", "Cake",
    "Photography", "Videography", "Drone Shoot", "Live Streaming",
    "Makeup Artist", "Hair Stylist", "Bridal Entry", "Groom Entry",
    "Luxury Car", "Baraat Band", "Fireworks", "Sound System", "Lighting",
    "Stage Setup", "Floral Decor", "Theme Decor", "Welcome Drinks",
    "Buffet Service", "Live Counters", "Dessert Stall", "Ice Cream Cart",
    "Chocolate Fountain", "Photo Booth", "Props & Backdrop", "Anchor/Host",
    "Choreographer", "Dance Troupe", "Live Singer", "Band Performance",
    "Kids Entertainment", "Bouncer Security", "Valet Parking",
    "Guest Management", "Invitation Design", "Return Gifts",
    "Hospitality Desk", "Travel Arrangements", "Accommodation Setup",
    "Generator Backup"
];

const EMPTY_FORM = {
    title: "",
    category: "Wedding",
    packageType: "general",
    location: "",
    city: "",
    description: "",
    price: "",
    image: "",
    images: [],
    inclusions: "",
    offerEndsAt: "",
    isActive: true,
    // venue fields
    venueId: "",
    venueName: "",
    venueLocation: "",
    // vendor list
    vendorIds: [], // [{vendorId, vendorName, vendorCategory}]
    // package includes tags
    packageIncludes: [],
    // pricing image/flyer
    pricingImage: "",
    // optional metadata
    rooms: "",
    packageDetails: "",
    addOns: "",
    contactPhone: "",
    contactEmail: "",
};

// ── Venue Search Dropdown ─────────────────────────────────────────────────────
function VenueSelector({ selectedVenueId, selectedVenueName, onChange }) {
    const [venues, setVenues] = useState([]);
    const [search, setSearch] = useState("");
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchVenues = async () => {
            setLoading(true);
            try {
                const { data } = await axios.get(`${BACKEND}/admin/dashboard/venues`, {
                    withCredentials: true,
                });
                setVenues(data.venues || []);
            } catch {
                setVenues([]);
            } finally {
                setLoading(false);
            }
        };
        fetchVenues();
    }, []);

    const filtered = venues.filter(
        (v) =>
            (v.name || v.venueName || "")
                .toLowerCase()
                .includes(search.toLowerCase()) ||
            (v.location || v.city || "")
                .toLowerCase()
                .includes(search.toLowerCase())
    );

    const handleSelect = (venue) => {
        onChange({
            venueId: venue._id,
            venueName: venue.name || venue.venueName || "",
            venueLocation: venue.location || venue.city || "",
        });
        setOpen(false);
        setSearch("");
    };

    // Show inline list instead of absolute dropdown to avoid scroll-clipping issues
    return (
        <div>
            {/* Trigger */}
            <div
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm cursor-pointer flex items-center justify-between hover:border-[#0B71B9] transition bg-white"
                onClick={() => setOpen((o) => !o)}
            >
                {selectedVenueName ? (
                    <span className="text-gray-800 font-medium flex items-center gap-1">
                        <FaBuilding className="text-[#0B71B9]" /> {selectedVenueName}
                    </span>
                ) : (
                    <span className="text-gray-400">Click to search a venue…</span>
                )}
                <FiSearch className="text-gray-400 w-4 h-4" />
            </div>

            {/* Inline expandable search panel */}
            {open && (
                <div className="mt-1 border border-gray-200 rounded-xl bg-white shadow-md">
                    <div className="p-2 border-b">
                        <input
                            autoFocus
                            type="text"
                            placeholder="Search venues…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full text-sm px-3 py-1.5 rounded-lg border border-gray-100 focus:outline-none focus:ring-1 focus:ring-[#0B71B9]"
                        />
                    </div>
                    <div className="max-h-40 overflow-y-auto">
                        {loading ? (
                            <p className="py-4 text-center text-xs text-gray-400">Loading venues…</p>
                        ) : filtered.length === 0 ? (
                            <p className="py-4 text-center text-xs text-gray-400">No venues found</p>
                        ) : (
                            filtered.map((v) => (
                                <button
                                    key={v._id}
                                    type="button"
                                    onClick={() => handleSelect(v)}
                                    className="w-full text-left px-4 py-2 hover:bg-blue-50 transition text-sm border-b border-gray-50 last:border-0"
                                >
                                    <p className="font-medium text-gray-800">{v.name || v.venueName}</p>
                                    <p className="text-xs text-gray-400 flex items-center gap-1">
                                        <FaMapMarkerAlt /> {v.location || v.city || "N/A"}
                                    </p>
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Vendor Multi-Select (VenueSelector-style) ────────────────────────────────
function VendorSelector({ selectedVendors, onChange }) {
    const [vendors, setVendors] = useState([]);
    const [search, setSearch] = useState("");
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchVendors = async () => {
            setLoading(true);
            try {
                const { data } = await axios.get(`${BACKEND}/vendorList`, {
                    withCredentials: true,
                });
                const list = data.data || data || [];
                setVendors(Array.isArray(list) ? list : []);
            } catch {
                setVendors([]);
            } finally {
                setLoading(false);
            }
        };
        fetchVendors();
    }, []);

    const isSelected = (id) =>
        selectedVendors.some((s) => s.vendorId === String(id));

    const filtered = vendors.filter((v) => {
        const name = (v.name || v.businessName || "").toLowerCase();
        const type = (v.businessType || v.category || "").toLowerCase();
        const q = search.toLowerCase();
        return name.includes(q) || type.includes(q);
    });

    const handleToggle = (vendor) => {
        const id = String(vendor._id);
        if (isSelected(id)) {
            onChange(selectedVendors.filter((v) => v.vendorId !== id));
        } else {
            onChange([
                ...selectedVendors,
                {
                    vendorId: id,
                    vendorName: vendor.name || vendor.businessName || "Vendor",
                    vendorCategory: vendor.businessType || vendor.category || "",
                },
            ]);
        }
    };

    const handleRemove = (vendorId) => {
        onChange(selectedVendors.filter((v) => v.vendorId !== vendorId));
    };

    return (
        <div>
            {/* Selected vendor chips */}
            {selectedVendors.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                    {selectedVendors.map((v) => (
                        <div
                            key={v.vendorId}
                            className="flex items-center gap-1 bg-purple-50 border border-purple-200 text-purple-700 rounded-full px-3 py-1 text-xs font-medium"
                        >
                            <FaUsers className="w-3 h-3" />
                            <span>{v.vendorName}</span>
                            {v.vendorCategory && (
                                <span className="text-purple-400">· {v.vendorCategory}</span>
                            )}
                            <button
                                type="button"
                                onClick={() => handleRemove(v.vendorId)}
                                className="ml-1 text-purple-400 hover:text-red-500 transition"
                            >
                                <FiX className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Trigger — matches VenueSelector style */}
            <div
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm cursor-pointer flex items-center justify-between hover:border-purple-400 transition bg-white"
                onClick={() => setOpen((o) => !o)}
            >
                {selectedVendors.length > 0 ? (
                    <span className="text-gray-700 font-medium flex items-center gap-1">
                        <FaUsers className="text-purple-500" />
                        {selectedVendors.length} vendor{selectedVendors.length > 1 ? "s" : ""} selected — click to add/remove
                    </span>
                ) : (
                    <span className="text-gray-400">Click to search and add vendors…</span>
                )}
                <FiSearch className="text-gray-400 w-4 h-4" />
            </div>

            {/* Inline expandable panel — same structure as VenueSelector */}
            {open && (
                <div className="mt-1 border border-gray-200 rounded-xl bg-white shadow-md">
                    <div className="p-2 border-b">
                        <input
                            autoFocus
                            type="text"
                            placeholder="Search vendors by name or type…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full text-sm px-3 py-1.5 rounded-lg border border-gray-100 focus:outline-none focus:ring-1 focus:ring-purple-400"
                        />
                    </div>
                    <div className="max-h-52 overflow-y-auto">
                        {loading ? (
                            <p className="py-4 text-center text-xs text-gray-400">Loading vendors…</p>
                        ) : filtered.length === 0 ? (
                            <p className="py-4 text-center text-xs text-gray-400">No vendors found</p>
                        ) : (
                            filtered.map((v) => {
                                const selected = isSelected(v._id);
                                return (
                                    <button
                                        key={v._id}
                                        type="button"
                                        onClick={() => handleToggle(v)}
                                        className={`w-full text-left px-4 py-2.5 text-sm border-b border-gray-50 last:border-0 flex items-center justify-between transition ${selected
                                            ? "bg-purple-50 hover:bg-purple-100"
                                            : "hover:bg-gray-50"
                                            }`}
                                    >
                                        <div>
                                            <p className={`font-medium ${selected ? "text-purple-700" : "text-gray-800"
                                                }`}>
                                                {v.name || v.businessName}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                                                <FaUsers className="w-2.5 h-2.5" />
                                                {v.businessType || v.category || "Vendor"}
                                            </p>
                                        </div>
                                        {selected && (
                                            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-purple-500 flex items-center justify-center">
                                                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                </svg>
                                            </span>
                                        )}
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Tag Multi-Select Component ──────────────────────────────────────────────────
function TagSelector({ selectedTags, onChange }) {
    const [search, setSearch] = useState("");
    const [open, setOpen] = useState(false);

    const isSelected = (tag) => selectedTags.includes(tag);

    const filtered = PACKAGE_INCLUDES_TAGS.filter((tag) =>
        tag.toLowerCase().includes(search.toLowerCase())
    );

    const handleToggle = (tag) => {
        if (isSelected(tag)) {
            onChange(selectedTags.filter((t) => t !== tag));
        } else {
            onChange([...selectedTags, tag]);
        }
    };

    const handleRemove = (tag) => {
        onChange(selectedTags.filter((t) => t !== tag));
    };

    return (
        <div>
            {/* Selected tags - chips display */}
            {selectedTags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                    {selectedTags.map((tag) => (
                        <div
                            key={tag}
                            className="flex items-center gap-1 bg-green-50 border border-green-200 text-green-700 rounded-full px-3 py-1 text-xs font-medium"
                        >
                            <span>{tag}</span>
                            <button
                                type="button"
                                onClick={() => handleRemove(tag)}
                                className="ml-1 text-green-400 hover:text-red-500 transition"
                            >
                                <FiX className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Trigger button */}
            <div
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm cursor-pointer flex items-center justify-between hover:border-green-400 transition bg-white"
                onClick={() => setOpen((o) => !o)}
            >
                {selectedTags.length > 0 ? (
                    <span className="text-gray-700 font-medium flex items-center gap-1">
                        ✓ {selectedTags.length} tag{selectedTags.length > 1 ? "s" : ""} selected — click to edit
                    </span>
                ) : (
                    <span className="text-gray-400">Click to select package includes…</span>
                )}
                <FiSearch className="text-gray-400 w-4 h-4" />
            </div>

            {/* Expandable search panel */}
            {open && (
                <div className="mt-1 border border-gray-200 rounded-xl bg-white shadow-md z-50">
                    <div className="p-2 border-b">
                        <input
                            autoFocus
                            type="text"
                            placeholder="Search tags…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full text-sm px-3 py-1.5 rounded-lg border border-gray-100 focus:outline-none focus:ring-1 focus:ring-green-400"
                        />
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                        {filtered.length === 0 ? (
                            <p className="py-4 text-center text-xs text-gray-400">No tags found</p>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 p-2">
                                {filtered.map((tag) => {
                                    const selected = isSelected(tag);
                                    return (
                                        <button
                                            key={tag}
                                            type="button"
                                            onClick={() => handleToggle(tag)}
                                            className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg text-left transition ${selected
                                                ? "bg-green-50 border border-green-300 text-green-700 font-medium"
                                                : "bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100"
                                                }`}
                                        >
                                            <span className="text-lg">
                                                {selected ? "✓" : "○"}
                                            </span>
                                            <span className="flex-1">{tag}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Package Form Modal ────────────────────────────────────────────────────────
function PackageFormModal({ initial, onClose, onSaved }) {
    const [form, setForm] = useState(() => {
        if (!initial) return EMPTY_FORM;
        const existingImages = initial.images || (initial.image ? [initial.image] : []);
        return {
            ...initial,
            inclusions: (initial.inclusions || []).join(", "),
            images: existingImages,
            offerEndsAt: initial.offerEndsAt
                ? new Date(initial.offerEndsAt).toISOString().slice(0, 16)
                : "",
            packageIncludes: initial.packageIncludes || [],
            pricingImage: initial.pricingImage || "",
            // Normalize vendorIds
            vendorIds: (initial.vendorIds || []).map((v) => {
                if (v.vendorId) return v;
                return {
                    vendorId: v._id || v.id || "",
                    vendorName: v.vendorName || v.name || v.businessName || "Vendor",
                    vendorCategory: v.vendorCategory || v.businessType || v.category || "",
                };
            }),
            packageDetails: initial.packageDetails || "",
            addOns: Array.isArray(initial.addOns) ? initial.addOns.join(", ") : initial.addOns || "",
            pax: initial.pax || "",
            rooms: initial.rooms || "",
            contactPhone: initial.contactPhone || "",
            contactEmail: initial.contactEmail || "",
        };
    });
    const [saving, setSaving] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);

    const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
    const toggle = (k) => setForm((f) => ({ ...f, [k]: !f[k] }));

    const handleImageUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        setUploadingImage(true);
        const toastId = toast.loading("Uploading images...");

        try {
            const uploadPromises = files.map(file => {
                if (file.type.startsWith("image/")) {
                    return uploadToCloudinary(file);
                } else {
                    toast.error(`${file.name} is not an image file`, { id: toastId });
                    return null;
                }
            });

            const urls = await Promise.all(uploadPromises);
            const validUrls = urls.filter(url => url);

            if (validUrls.length > 0) {
                setForm(prev => ({
                    ...prev,
                    images: [...(prev.images || []), ...validUrls]
                }));
                toast.success(`${validUrls.length} image(s) uploaded successfully!`, { id: toastId });
            } else {
                toast.dismiss(toastId);
            }
        } catch (error) {
            console.error("Image upload failed:", error);
            toast.error(error.message || "Failed to upload images", { id: toastId });
        } finally {
            setUploadingImage(false);
            e.target.value = ""; // Reset input
        }
    };

    const removeImage = (idxToRemove) => {
        setForm(prev => ({
            ...prev,
            images: prev.images.filter((_, idx) => idx !== idxToRemove)
        }));
    };

    const handlePricingImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingImage(true);
        const toastId = toast.loading("Uploading pricing image...");

        try {
            if (!file.type.startsWith("image/")) {
                toast.error(`${file.name} is not an image file`, { id: toastId });
                setUploadingImage(false);
                e.target.value = "";
                return;
            }

            const url = await uploadToCloudinary(file);
            setForm(prev => ({
                ...prev,
                pricingImage: url
            }));
            toast.success("Pricing image uploaded successfully!", { id: toastId });
        } catch (error) {
            console.error("Pricing image upload failed:", error);
            toast.error(error.message || "Failed to upload pricing image", { id: toastId });
        } finally {
            setUploadingImage(false);
            e.target.value = "";
        }
    };

    const removePricingImage = () => {
        setForm(prev => ({
            ...prev,
            pricingImage: ""
        }));
    };

    const handleVenueChange = ({ venueId, venueName, venueLocation }) => {
        setForm((f) => ({ ...f, venueId, venueName, venueLocation }));
    };

    const handleVendorsChange = (newList) => {
        setForm((f) => ({ ...f, vendorIds: newList }));
    };

    const handleTagsChange = (newTags) => {
        setForm((f) => ({ ...f, packageIncludes: newTags }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        const filteredImages = (form.images || []).map(s => s.trim()).filter(Boolean);
        const payload = {
            ...form,
            price: Number(form.price),
            images: filteredImages,
            image: filteredImages[0] || form.image || "",
            inclusions: form.inclusions
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            addOns: (form.addOns || "")
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            pax: form.pax ? Number(form.pax) : 0,
            rooms: form.rooms ? Number(form.rooms) : 0,
            contactPhone: form.contactPhone,
            contactEmail: form.contactEmail,
            packageIncludes: form.packageIncludes || [],
            pricingImage: form.pricingImage || "",
            // clear venue/vendor data if not applicable
            venueId: form.packageType !== "general" ? form.venueId || null : null,
            venueName: form.packageType !== "general" ? form.venueName : "",
            venueLocation: form.packageType !== "general" ? form.venueLocation : "",
            vendorIds:
                form.packageType === "predefined-with-venue-vendors"
                    ? form.vendorIds
                    : [],
        };
        try {
            if (initial?._id) {
                await axios.put(
                    `${BACKEND}/pre-designed-packages/${initial._id}`,
                    payload,
                    { withCredentials: true }
                );
                toast.success("Package updated");
            } else {
                await axios.post(`${BACKEND}/pre-designed-packages`, payload, {
                    withCredentials: true,
                });
                toast.success("Package created");
            }
            onSaved();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to save package");
        } finally {
            setSaving(false);
        }
    };

    const selectedType = PACKAGE_TYPES.find((t) => t.value === form.packageType);

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 w-full max-w-4xl mx-auto flex flex-col overflow-hidden animate-fadeIn">

            {/* ── Header ── */}
            <div className="bg-gradient-to-r from-[#0B71B9] to-blue-700 px-6 py-5 flex items-center justify-between flex-shrink-0">
                <h2 className="text-white font-bold text-xl">
                    {initial ? "Edit Package" : "Add New Package"}
                </h2>
                <button onClick={onClose} className="text-white/80 hover:text-white">
                    <FiX className="w-5 h-5" />
                </button>
            </div>

            {/* ── Form body ── */}
            <div className="flex-1">
                <form onSubmit={handleSubmit} className="p-6 space-y-5">

                    {/* ── Package Type cards ── */}
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-2 uppercase tracking-wider">
                            Package Type *
                        </label>
                        <div className="flex flex-col gap-2">
                            {PACKAGE_TYPES.map((pt) => (
                                <button
                                    key={pt.value}
                                    type="button"
                                    onClick={() => setForm((f) => ({ ...f, packageType: pt.value }))}
                                    className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all ${form.packageType === pt.value
                                        ? "border-[#0B71B9] bg-blue-50"
                                        : "border-gray-200 hover:border-gray-300 bg-white"
                                        }`}
                                >
                                    <span className="text-2xl flex-shrink-0">{pt.icon}</span>
                                    <div className="min-w-0">
                                        <p className={`text-sm font-bold leading-tight ${form.packageType === pt.value ? "text-[#0B71B9]" : "text-gray-700"
                                            }`}>
                                            {pt.label}
                                        </p>
                                        <p className="text-xs text-gray-400 mt-0.5 leading-snug">
                                            {pt.description}
                                        </p>
                                    </div>
                                    {form.packageType === pt.value && (
                                        <span className="ml-auto flex-shrink-0 w-4 h-4 rounded-full bg-[#0B71B9] flex items-center justify-center">
                                            <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* ── Venue Selector ── */}
                    {(form.packageType === "venue-predefined" ||
                        form.packageType === "predefined-with-venue-vendors") && (
                            <div className="bg-blue-50 rounded-xl p-4 border border-blue-100 space-y-3">
                                <div className="flex items-center gap-2">
                                    <FaBuilding className="text-[#0B71B9]" />
                                    <span className="font-semibold text-gray-800 text-sm">
                                        {form.packageType === "venue-predefined"
                                            ? "Select Venue — Package belongs to this venue"
                                            : "Select Venue"}
                                    </span>
                                </div>
                                <VenueSelector
                                    selectedVenueId={form.venueId}
                                    selectedVenueName={form.venueName}
                                    onChange={handleVenueChange}
                                />
                                {form.venueName && (
                                    <p className="text-xs text-green-600 flex items-center gap-1">
                                        ✅ Selected: <strong>{form.venueName}</strong>
                                        {form.venueLocation && (
                                            <span className="text-gray-400"> · {form.venueLocation}</span>
                                        )}
                                    </p>
                                )}
                            </div>
                        )}

                    {/* ── Vendor Multi-Select ── */}
                    {form.packageType === "predefined-with-venue-vendors" && (
                        <div className="bg-purple-50 rounded-xl p-4 border border-purple-100 space-y-3">
                            <div className="flex items-center gap-2">
                                <FaUsers className="text-purple-600" />
                                <span className="font-semibold text-gray-800 text-sm">
                                    Add Vendors to this Package
                                </span>
                            </div>
                            <VendorSelector
                                selectedVendors={form.vendorIds}
                                onChange={handleVendorsChange}
                            />
                        </div>
                    )}

                    {/* ── Package Includes Tags ── */}
                    <div className="bg-green-50 rounded-xl p-4 border border-green-100 space-y-3">
                        <div className="flex items-center gap-2">
                            <span className="text-lg">✓</span>
                            <span className="font-semibold text-gray-800 text-sm">
                                Package Includes - Select Services & Amenities
                            </span>
                        </div>
                        <TagSelector
                            selectedTags={form.packageIncludes}
                            onChange={handleTagsChange}
                        />
                        <p className="text-xs text-gray-500 italic">
                            Select all services and amenities that are included in this package. These will be displayed prominently to help customers understand what's offered.
                        </p>
                    </div>

                    {/* Divider */}
                    <hr className="border-gray-100" />

                    {/* ── 2-col grid: Category + Price ── */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Category *</label>
                            <select
                                value={form.category}
                                onChange={set("category")}
                                required
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]"
                            >
                                {CATEGORIES.map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Price (₹) *</label>
                            <input
                                type="number"
                                value={form.price}
                                onChange={set("price")}
                                required
                                min={0}
                                placeholder="e.g. 500000"
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]"
                            />
                        </div>
                    </div>

                    {/* Title */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Package Title *</label>
                        <input
                            type="text"
                            value={form.title}
                            onChange={set("title")}
                            required
                            placeholder="e.g. Royal Wedding Package at Taj, Mumbai"
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]"
                        />
                    </div>

                    {/* Location + City — 2-col grid */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Location *</label>
                            <input
                                type="text"
                                value={form.location}
                                onChange={set("location")}
                                required
                                placeholder="e.g. Mumbai, Maharashtra, India"
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">City <span className="font-normal text-gray-400">(optional)</span></label>
                            <input
                                type="text"
                                value={form.city || ""}
                                onChange={set("city")}
                                placeholder="e.g. Mumbai"
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]"
                            />
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
                        <textarea
                            value={form.description}
                            onChange={set("description")}
                            rows={2}
                            placeholder="Brief description of the package"
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9] resize-none"
                        />
                    </div>

                    {/* Package Images (Unlimited Cloudinary Upload) */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider">
                                Package Images <span className="font-normal text-gray-400">({form.images.length} uploaded)</span>
                            </label>
                        </div>

                        <div className="space-y-3 border border-gray-200 rounded-lg p-3 bg-gray-50/50">
                            {/* Image Grid */}
                            {form.images.length > 0 ? (
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                    {form.images.map((img, idx) => (
                                        <div key={idx} className="relative group rounded-lg overflow-hidden border border-gray-200 aspect-[4/3] bg-gray-100">
                                            <img src={img} alt="" className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <button
                                                    type="button"
                                                    onClick={() => removeImage(idx)}
                                                    className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transform hover:scale-110 transition-all shadow-lg"
                                                    title="Remove Image"
                                                >
                                                    <FaTrash className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                            {idx === 0 && (
                                                <span className="absolute top-2 left-2 bg-blue-600 text-white text-[10px] uppercase font-bold px-2 py-0.5 rounded shadow">
                                                    Primary
                                                </span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-4 bg-white border border-dashed border-gray-300 rounded-lg">
                                    <FaUpload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                                    <p className="text-sm text-gray-500">No images uploaded yet</p>
                                </div>
                            )}

                            {/* Upload Button */}
                            <div>
                                <input
                                    type="file"
                                    id="package-images-upload"
                                    multiple
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    className="hidden"
                                    disabled={uploadingImage}
                                />
                                <label
                                    htmlFor="package-images-upload"
                                    className={`flex items-center justify-center gap-2 w-full py-2.5 border-2 border-dashed rounded-lg text-sm font-semibold transition-colors cursor-pointer ${uploadingImage
                                        ? "border-gray-300 text-gray-400 bg-gray-50 cursor-not-allowed"
                                        : "border-blue-300 text-blue-600 hover:bg-blue-50 hover:border-blue-400 bg-white"
                                        }`}
                                >
                                    {uploadingImage ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-500 rounded-full animate-spin"></div>
                                            Uploading...
                                        </>
                                    ) : (
                                        <>
                                            <FaPlus /> Add Images
                                        </>
                                    )}
                                </label>
                                <p className="text-center text-xs text-gray-400 mt-2">You can select multiple images at once.</p>
                            </div>
                        </div>
                    </div>

                    {/* Pricing Image / Flyer */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider">
                                Pricing Details Flyer <span className="font-normal text-gray-400">(optional)</span>
                            </label>
                        </div>

                        <div className="space-y-3 border border-gray-200 rounded-lg p-3 bg-gray-50/50">
                            {/* Pricing Image Display */}
                            {form.pricingImage ? (
                                <div className="relative group rounded-lg overflow-hidden border border-gray-200 bg-gray-100">
                                    <img src={form.pricingImage} alt="Pricing Flyer" className="w-full h-48 object-cover" />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <button
                                            type="button"
                                            onClick={removePricingImage}
                                            className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transform hover:scale-110 transition-all shadow-lg"
                                            title="Remove Image"
                                        >
                                            <FaTrash className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-6 bg-white border border-dashed border-gray-300 rounded-lg">
                                    <FaUpload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                                    <p className="text-sm text-gray-500">No pricing flyer uploaded</p>
                                </div>
                            )}

                            {/* Upload Button */}
                            <div>
                                <input
                                    type="file"
                                    id="pricing-image-upload"
                                    single
                                    accept="image/*"
                                    onChange={handlePricingImageUpload}
                                    className="hidden"
                                    disabled={uploadingImage}
                                />
                                <label
                                    htmlFor="pricing-image-upload"
                                    className={`flex items-center justify-center gap-2 w-full py-2.5 border-2 border-dashed rounded-lg text-sm font-semibold transition-colors cursor-pointer ${uploadingImage
                                        ? "border-gray-300 text-gray-400 bg-gray-50 cursor-not-allowed"
                                        : "border-orange-300 text-orange-600 hover:bg-orange-50 hover:border-orange-400 bg-white"
                                        }`}
                                >
                                    {uploadingImage ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-500 rounded-full animate-spin"></div>
                                            Uploading...
                                        </>
                                    ) : (
                                        <>
                                            <FaPlus /> Upload Pricing Flyer
                                        </>
                                    )}
                                </label>
                                <p className="text-center text-xs text-gray-400 mt-2">Upload a high-quality image or document showing pricing details</p>
                            </div>
                        </div>
                    </div>

                    {/* Inclusions */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                            Inclusions <span className="text-gray-400 font-normal">(comma-separated)</span>
                        </label>
                        <input
                            type="text"
                            value={form.inclusions}
                            onChange={set("inclusions")}
                            placeholder="Venue, Catering, Decoration, DJ, Photography"
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]"
                        />
                    </div>

                    {/* Offer Ends At */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Offer Ends At <span className="font-normal text-gray-400">(optional)</span></label>
                        <input
                            type="datetime-local"
                            value={form.offerEndsAt}
                            onChange={set("offerEndsAt")}
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]"
                        />
                    </div>

                    {/* Optional: Food Type, Pax, Rooms */}
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Food Type</label>
                            <select
                                value={form.foodType}
                                onChange={set("foodType")}
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]"
                            >
                                <option value="">None</option>
                                <option value="Veg">Veg</option>
                                <option value="Non-Veg">Non-Veg</option>
                                <option value="Mix Menu">Mix Menu</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Pax (Guests)</label>
                            <input
                                type="number"
                                value={form.pax}
                                onChange={set("pax")}
                                min={0}
                                placeholder="e.g. 200"
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Rooms</label>
                            <input
                                type="number"
                                value={form.rooms}
                                onChange={set("rooms")}
                                min={0}
                                placeholder="e.g. 100"
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]"
                            />
                        </div>
                    </div>

                    {/* Contact Information */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Contact Phone <span className="font-normal text-gray-400">(optional)</span></label>
                            <input
                                type="text"
                                value={form.contactPhone}
                                onChange={set("contactPhone")}
                                placeholder="e.g. +91 98765 43210"
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Contact Email <span className="font-normal text-gray-400">(optional)</span></label>
                            <input
                                type="email"
                                value={form.contactEmail}
                                onChange={set("contactEmail")}
                                placeholder="e.g. hello@venue.com"
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]"
                            />
                        </div>
                    </div>

                    {/* Package Details / Itinerary */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                            Package Details / Itinerary <span className="text-gray-400 font-normal">(optional — day-wise breakdown)</span>
                        </label>
                        <textarea
                            value={form.packageDetails}
                            onChange={set("packageDetails")}
                            rows={4}
                            placeholder={"Day 1:\n• Arrival and check-in\n• Welcome dinner\n\nDay 2:\n• Haldi Ceremony\n• Sangeet Night"}
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9] resize-none"
                        />
                    </div>

                    {/* Add-ons */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                            Add-ons <span className="text-gray-400 font-normal">(comma-separated, optional)</span>
                        </label>
                        <input
                            type="text"
                            value={form.addOns}
                            onChange={set("addOns")}
                            placeholder="Make-up Artist, Photographer, Mehendi Artist, Live Music Band"
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B71B9]"
                        />
                    </div>

                    {/* Active toggle */}
                    <div className="flex items-center gap-3 py-1">
                        <button type="button" onClick={() => toggle("isActive")}>
                            {form.isActive ? (
                                <FiToggleRight className="w-8 h-8 text-green-500" />
                            ) : (
                                <FiToggleLeft className="w-8 h-8 text-gray-400" />
                            )}
                        </button>
                        <span className="text-sm text-gray-600">
                            {form.isActive ? "Active (visible on website)" : "Inactive (hidden)"}
                        </span>
                    </div>

                </form>
            </div>

            {/* ── Fixed footer with action buttons ── */}
            <div className="flex gap-3 p-4 border-t border-gray-100 bg-white rounded-b-2xl flex-shrink-0">
                <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    form="package-form"
                    disabled={saving}
                    onClick={handleSubmit}
                    className="flex-1 py-2.5 bg-[#0B71B9] text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2 disabled:opacity-60"
                >
                    {saving ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                        <FiSave className="w-4 h-4" />
                    )}
                    {saving ? "Saving…" : initial ? "Update Package" : "Create Package"}
                </button>
            </div>

        </div>
    );
}

// ── Delete Confirm ─────────────────────────────────────────────────────────────
function DeleteConfirmModal({ pkg, onClose, onDeleted }) {
    const [deleting, setDeleting] = useState(false);
    const handleDelete = async () => {
        setDeleting(true);
        try {
            await axios.delete(`${BACKEND}/pre-designed-packages/${pkg._id}`, {
                withCredentials: true,
            });
            toast.success("Package deleted");
            onDeleted();
        } catch {
            toast.error("Failed to delete package");
            setDeleting(false);
        }
    };
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
                <h3 className="font-bold text-gray-900 text-lg mb-2">Delete Package?</h3>
                <p className="text-sm text-gray-500 mb-5">
                    Are you sure you want to permanently delete{" "}
                    <span className="font-semibold text-gray-800">"{pkg.title}"</span>? This
                    cannot be undone.
                </p>
                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleDelete}
                        disabled={deleting}
                        className="flex-1 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 disabled:opacity-60 flex items-center justify-center"
                    >
                        {deleting ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                            "Delete"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─────────────────────────── Main Component ───────────────────────────────────
const AdminPackageManagement = () => {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editPkg, setEditPkg] = useState(null);
    const [deletePkg, setDeletePkg] = useState(null);
    const [categoryFilter, setCategoryFilter] = useState("All");

    const fetchPackages = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get(
                `${BACKEND}/pre-designed-packages/admin/all`,
                { withCredentials: true }
            );
            setPackages(data.data || []);
        } catch {
            toast.error("Failed to fetch packages");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPackages();
    }, []);

    const filtered =
        categoryFilter === "All"
            ? packages
            : packages.filter((p) => p.category === categoryFilter);

    const pkgTypeBadge = (type) => {
        const map = {
            general: { label: "General", cls: "bg-gray-100 text-gray-600" },
            "venue-predefined": {
                label: "Venue Pre-Defined",
                cls: "bg-blue-100 text-blue-700",
            },
            "predefined-with-venue-vendors": {
                label: "Venue + Vendors",
                cls: "bg-purple-100 text-purple-700",
            },
        };
        const info = map[type] || map["general"];
        return (
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${info.cls}`}>
                {info.label}
            </span>
        );
    };

    return (
        <div className="p-6">
            {!showForm ? (
                <>
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">Package Management</h2>
                            <p className="text-sm text-gray-500 mt-0.5">
                                {packages.length} total · {packages.filter((p) => p.isActive).length} active
                            </p>
                        </div>
                        <button
                            onClick={() => {
                                setEditPkg(null);
                                setShowForm(true);
                            }}
                            className="flex items-center gap-2 bg-[#0B71B9] text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition font-semibold text-sm"
                        >
                            <FiPlus className="w-4 h-4" />
                            Add Package
                        </button>
                    </div>

                    {/* Category filter tabs */}
                    <div className="flex flex-wrap gap-2 mb-5">
                        {["All", ...CATEGORIES].map((c) => (
                            <button
                                key={c}
                                onClick={() => setCategoryFilter(c)}
                                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${categoryFilter === c
                                    ? "bg-[#0B71B9] text-white"
                                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                    }`}
                            >
                                {c}
                            </button>
                        ))}
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center py-20">
                            <div className="w-8 h-8 border-4 border-[#0B71B9] border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : (
                        <div className="overflow-x-auto rounded-xl border border-gray-200">
                            <table className="min-w-full divide-y divide-gray-200 text-sm">
                                <thead className="bg-gray-50">
                                    <tr>
                                        {[
                                            "Image",
                                            "Title",
                                            "Type",
                                            "Category",
                                            "Venue / Vendors",
                                            "Price",
                                            "Offer Ends",
                                            "Status",
                                            "Actions",
                                        ].map((h) => (
                                            <th
                                                key={h}
                                                className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
                                            >
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-100">
                                    {filtered.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={9}
                                                className="text-center py-10 text-gray-400"
                                            >
                                                No packages found. Click "Add Package" to create one.
                                            </td>
                                        </tr>
                                    ) : (
                                        filtered.map((pkg) => (
                                            <tr key={pkg._id} className="hover:bg-gray-50 transition">
                                                <td className="px-4 py-3">
                                                    <img
                                                        src={pkg.image || "https://via.placeholder.com/60x40"}
                                                        alt=""
                                                        className="w-14 h-10 object-cover rounded-lg border border-gray-100"
                                                    />
                                                </td>
                                                <td className="px-4 py-3 max-w-[180px]">
                                                    <p className="font-semibold text-gray-900 truncate">
                                                        {pkg.title}
                                                    </p>
                                                    <p className="text-xs text-gray-400 mt-0.5 truncate">
                                                        {(pkg.inclusions || []).slice(0, 3).join(", ")}
                                                        {pkg.inclusions?.length > 3 &&
                                                            ` +${pkg.inclusions.length - 3}`}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    {pkgTypeBadge(pkg.packageType || "general")}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className="bg-blue-50 text-[#0B71B9] text-xs font-semibold px-2 py-0.5 rounded-full">
                                                        {pkg.category}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-xs text-gray-500 max-w-[160px]">
                                                    {pkg.venueName && (
                                                        <p className="flex items-center gap-1 text-blue-700 font-medium truncate">
                                                            <FaBuilding className="flex-shrink-0" />{" "}
                                                            {pkg.venueName}
                                                        </p>
                                                    )}
                                                    {pkg.vendorIds?.length > 0 && (
                                                        <p className="text-purple-600 font-medium">
                                                            {pkg.vendorIds.length} vendor
                                                            {pkg.vendorIds.length > 1 ? "s" : ""}
                                                        </p>
                                                    )}
                                                    {!pkg.venueName && !pkg.vendorIds?.length && (
                                                        <span className="text-gray-300">—</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 font-bold text-gray-900 whitespace-nowrap">
                                                    ₹{Number(pkg.price).toLocaleString("en-IN")}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                                                    {new Date(pkg.offerEndsAt) < new Date() ? (
                                                        <span className="text-red-500 font-semibold">
                                                            Expired
                                                        </span>
                                                    ) : (
                                                        new Date(pkg.offerEndsAt).toLocaleDateString(
                                                            "en-IN"
                                                        )
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span
                                                        className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${pkg.isActive
                                                            ? "bg-green-100 text-green-700"
                                                            : "bg-gray-100 text-gray-500"
                                                            }`}
                                                    >
                                                        {pkg.isActive ? "Active" : "Inactive"}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => {
                                                                setEditPkg(pkg);
                                                                setShowForm(true);
                                                            }}
                                                            className="text-blue-600 hover:text-blue-800 p-1.5 rounded-lg hover:bg-blue-50 transition"
                                                            title="Edit"
                                                        >
                                                            <FiEdit className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => setDeletePkg(pkg)}
                                                            className="text-red-500 hover:text-red-700 p-1.5 rounded-lg hover:bg-red-50 transition"
                                                            title="Delete"
                                                        >
                                                            <FiTrash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            ) : (
                <PackageFormModal
                    initial={editPkg}
                    onClose={() => {
                        setShowForm(false);
                        setEditPkg(null);
                    }}
                    onSaved={() => {
                        setShowForm(false);
                        setEditPkg(null);
                        fetchPackages();
                    }}
                />
            )}

            {deletePkg && (
                <DeleteConfirmModal
                    pkg={deletePkg}
                    onClose={() => setDeletePkg(null)}
                    onDeleted={() => {
                        setDeletePkg(null);
                        fetchPackages();
                    }}
                />
            )}
        </div>
    );
};

export default AdminPackageManagement;
