import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiX, FiUpload } from "react-icons/fi";
import { toast } from "react-toastify";

const EditVenueModal = ({ venue, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [coverPreview, setCoverPreview] = useState(null);
  const [galleryPreview, setGalleryPreview] = useState([]);
  const [youtubeLinks, setYoutubeLinks] = useState([""]);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    type: "",
    description: "",
    website: "",
    capacity: "",
    amenities: "",
    pricing: {
      basePrice: "",
      perPerson: "",
      packages: []
    },
    price: {
      veg: "",
      nonVeg: ""
    },
    coverImage: null,
    galleryImages: []
  });

  /* ---------- PREFILL DATA ---------- */
  useEffect(() => {
    if (!venue) return;

    setFormData({
      name: venue.name || "",
      phone: venue.phone || "",
      address: venue.address || "",
      city: venue.city || "",
      type: venue.type || "",
      description: venue.description || "",
      website: venue.website || "",
      capacity: venue.capacity || "",
      amenities: venue.amenities?.join(", ") || "",
      pricing: {
        basePrice: venue.pricing?.basePrice || "",
        perPerson: venue.pricing?.perPerson || "",
        packages: venue.pricing?.packages || []
      },
      price: {
        veg: venue.price?.veg || "",
        nonVeg: venue.price?.nonVeg || ""
      },
      coverImage: null,
      galleryImages: []
    });

    setCoverPreview(venue.CoverImage || null);
    setGalleryPreview(venue.photos || []);
    setYoutubeLinks(venue.youtubeLinks?.length ? venue.youtubeLinks : [""]);
  }, [venue]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  /* ---------- IMAGE ---------- */
  const handleCoverImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFormData((p) => ({ ...p, coverImage: file }));
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleGalleryImages = (e) => {
    const files = Array.from(e.target.files);
    setFormData((p) => ({ ...p, galleryImages: files }));
    setGalleryPreview([
      ...files.map((f) => URL.createObjectURL(f))
    ]);
  };

  /* ---------- SUBMIT (UPDATE) ---------- */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = new FormData();

      payload.append("name", formData.name);
      payload.append("phone", formData.phone);
      payload.append("address", formData.address);
      payload.append("city", formData.city);
      payload.append("type", formData.type);
      payload.append("description", formData.description);
      payload.append("website", formData.website);
      payload.append("capacity", formData.capacity);
      payload.append(
        "amenities",
        JSON.stringify(formData.amenities.split(",").map(a => a.trim()))
      );
      payload.append("pricing", JSON.stringify(formData.pricing));
      payload.append("price", JSON.stringify(formData.price));
      youtubeLinks.forEach(link => payload.append("youtubeLinks", link));

      if (formData.coverImage) {
        payload.append("coverImgSrc", formData.coverImage);
      }

      // Append Photos
      if (formData.galleryImages) {
        Array.from(formData.galleryImages).forEach(file => {
          payload.append("photos", file);
        });
      }

      const res = await axios.put(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/venue/admin/${venue._id}`,
        payload,
        { withCredentials: true }
      );

      toast.success(res.data.message || "Venue updated successfully");
      onSuccess?.();
      onClose();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update venue"
      );
    } finally {
      setLoading(false);
    }
  };

  /* ---------- UI (SAME AS CREATE) ---------- */
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-4">
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-xl overflow-hidden">

        {/* HEADER */}
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Edit Venue
          </h2>
          <button onClick={onClose}>
            <FiX className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* BODY */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-8 max-h-[80vh] overflow-y-auto"
        >

          {/* BASIC INFO */}
          <Section>
            <Grid>
              <Input label="Venue Name" name="name" value={formData.name} onChange={handleChange} />
              <Input label="Phone" name="phone" value={formData.phone} onChange={handleChange} />
            </Grid>
          </Section>

          {/* LOCATION */}
          <Section title="Location">
            <Grid>
              <Input label="City" name="city" value={formData.city} onChange={handleChange} />
              <Input label="Full Address" name="address" value={formData.address} onChange={handleChange} />
            </Grid>
          </Section>

          {/* DETAILS */}
          <Section title="Venue Details">
            <Grid>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="">Select Venue Type</option>
                <option value="banquet">Banquet</option>
                <option value="lawn">Lawn</option>
                <option value="hotel">Hotel</option>
                <option value="resort">Resort</option>
              </select>

              <Input label="Capacity" name="capacity" value={formData.capacity} onChange={handleChange} />
            </Grid>

            <Textarea label="Description" name="description" value={formData.description} onChange={handleChange} />
          </Section>

          {/* PRICING */}
          <Section title="Pricing Details">
            <Grid>
              <Input label="Veg Price / Plate" value={formData.price.veg}
                onChange={(e) =>
                  setFormData(p => ({ ...p, price: { ...p.price, veg: e.target.value } }))
                }
              />
              <Input label="Non-Veg Price / Plate" value={formData.price.nonVeg}
                onChange={(e) =>
                  setFormData(p => ({ ...p, price: { ...p.price, nonVeg: e.target.value } }))
                }
              />
            </Grid>
          </Section>

          {/* YOUTUBE */}
          <Section title="YouTube Videos">
            {youtubeLinks.map((link, i) => (
              <input
                key={i}
                value={link}
                onChange={(e) => {
                  const u = [...youtubeLinks];
                  u[i] = e.target.value;
                  setYoutubeLinks(u);
                }}
                className="w-full mb-2 px-3 py-2 border rounded-lg"
              />
            ))}
          </Section>

          {/* COVER IMAGE */}
          <Section title="Cover Image">
            <label className="mt-2 flex items-center justify-center h-40 border-2 border-dashed rounded-xl cursor-pointer">
              {coverPreview ? (
                <img src={coverPreview} className="h-full w-full object-cover rounded-xl" />
              ) : (
                <FiUpload className="text-gray-400 w-6 h-6" />
              )}
              <input type="file" hidden accept="image/*" onChange={handleCoverImage} />
            </label>
          </Section>

          {/* PHOTOS */}
          <Section title="Venue Photos">
            <label className="mt-2 flex items-center justify-center h-40 border-2 border-dashed rounded-xl cursor-pointer hover:bg-gray-50 relative overflow-hidden group">
              {galleryPreview.length > 0 ? (
                <div className="grid grid-cols-2 gap-1 w-full h-full p-1 bg-gray-100">
                  {galleryPreview.slice(0, 4).map((src, i) => (
                    <img key={i} src={src} className="w-full h-full object-cover rounded-sm" />
                  ))}
                  {galleryPreview.length > 4 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold">
                      +{galleryPreview.length - 4}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center text-gray-500">
                  <FiUpload className="mx-auto mb-2" />
                  <p className="text-xs">Upload Photos (Multiple)</p>
                </div>
              )}
              <input
                type="file"
                hidden
                multiple
                accept="image/*"
                onChange={handleGalleryImages}
              />
            </label>
          </Section>

          {/* FOOTER */}
          <div className="flex justify-end gap-4 border-t pt-5">
            <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 text-white rounded-xl">
              {loading ? "Updating..." : "Update Venue"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default EditVenueModal;

/* ---------------- SAME HELPERS AS CREATE ---------------- */

const Section = ({ title, children }) => (
  <div>
    {title && <h3 className="text-sm font-semibold text-gray-700 mb-4">{title}</h3>}
    {children}
  </div>
);

const Grid = ({ children }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>
);

const Label = ({ children }) => (
  <label className="text-sm font-medium text-gray-700">{children}</label>
);

const Input = ({ label, ...props }) => (
  <div>
    <Label>{label}</Label>
    <input {...props} className="w-full mt-1 px-3 py-2 border rounded-lg" />
  </div>
);

const Textarea = ({ label, ...props }) => (
  <div>
    <Label>{label}</Label>
    <textarea {...props} rows="3" className="w-full mt-1 px-3 py-2 border rounded-lg" />
  </div>
);
