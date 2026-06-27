import React, { useState } from "react";
import axios from "axios";
import { FiX, FiUpload, FiEye, FiEyeOff, FiPlus, FiTrash2 } from "react-icons/fi";
import { toast } from "react-hot-toast";

const CreateQRVenueModal = ({ onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [coverPreview, setCoverPreview] = useState(null);
  const [galleryPreview, setGalleryPreview] = useState([]);
  const [pricingPreview, setPricingPreview] = useState([]);
  const [youtubeLinks, setYoutubeLinks] = useState([""]);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    type: "Banquet Hall",
    location: "",
    address: "",
    city: "",
    description: "",
    website: "",
    capacity: "",
    rentPrice: "",
    vegPrice: "",
    nonVegPrice: "",
    amenities: "",
    mapEmbedUrl: "",
    coverImage: null,
    galleryImages: [],
    pricingImages: [],
  });

  // Menu packages state - dynamic
  const [menuPackages, setMenuPackages] = useState([
    {
      key: "bronze",
      name: "Bronze",
      pricePerPlate: "",
      menu: { starters: "", mains: "", rice: "", breads: "", dessert: "", beverages: "" },
    },
  ]);

  // Policies state
  const [policies, setPolicies] = useState({
    timingSlots: "",
    parking: "",
    advancePayment: "",
    cancellation: "",
    food: "",
    decoration: "",
    Alcohol: "",
    OtherPolicies: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  const handleCoverImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFormData((p) => ({ ...p, coverImage: file }));
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleGalleryImages = (e) => {
    const files = Array.from(e.target.files);
    setFormData((p) => ({ ...p, galleryImages: [...p.galleryImages, ...files] }));
    setGalleryPreview((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))]);
  };

  const handlePricingImages = (e) => {
    const files = Array.from(e.target.files);
    setFormData((p) => ({ ...p, pricingImages: [...p.pricingImages, ...files] }));
    setPricingPreview((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))]);
  };

  // Menu package helpers
  const addMenuPackage = () => {
    setMenuPackages((prev) => [
      ...prev,
      {
        key: `package_${Date.now()}`,
        name: "",
        pricePerPlate: "",
        menu: { starters: "", mains: "", rice: "", breads: "", dessert: "", beverages: "" },
      },
    ]);
  };

  const removeMenuPackage = (index) => {
    setMenuPackages((prev) => prev.filter((_, i) => i !== index));
  };

  const updateMenuPackage = (index, field, value) => {
    setMenuPackages((prev) => {
      const updated = [...prev];
      if (field.startsWith("menu.")) {
        const menuKey = field.split(".")[1];
        updated[index] = {
          ...updated[index],
          menu: { ...updated[index].menu, [menuKey]: value },
        };
      } else {
        updated[index] = { ...updated[index], [field]: value };
      }
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = new FormData();

      // Basic fields
      payload.append("name", formData.name);
      payload.append("email", formData.email);
      payload.append("password", formData.password);
      payload.append("phone", formData.phone);
      payload.append("type", formData.type);
      payload.append("location", formData.location);
      payload.append("address", formData.address || formData.location);
      payload.append("city", formData.city);
      payload.append("description", formData.description);
      payload.append("website", formData.website);
      payload.append("capacity", formData.capacity);
      payload.append("rentPrice", formData.rentPrice);
      payload.append("mapEmbedUrl", formData.mapEmbedUrl);

      // Price object
      payload.append("price", JSON.stringify({
        veg: formData.vegPrice || "NA",
        nonVeg: formData.nonVegPrice || "NA",
      }));

      // Amenities
      if (formData.amenities) {
        payload.append("amenities", JSON.stringify(
          formData.amenities.split(",").map((s) => s.trim()).filter(Boolean)
        ));
      }

      // Menu packages - build the structure matching the Venue.model.js schema
      const processedPackages = menuPackages
        .filter((pkg) => pkg.name && pkg.pricePerPlate)
        .map((pkg) => ({
          key: pkg.key || pkg.name.toLowerCase().replace(/\s+/g, "_"),
          name: pkg.name,
          pricePerPlate: Number(pkg.pricePerPlate),
          menu: {
            starters: pkg.menu.starters ? pkg.menu.starters.split(",").map((s) => s.trim()).filter(Boolean) : [],
            mains: pkg.menu.mains ? pkg.menu.mains.split(",").map((s) => s.trim()).filter(Boolean) : [],
            rice: pkg.menu.rice ? pkg.menu.rice.split(",").map((s) => s.trim()).filter(Boolean) : [],
            breads: pkg.menu.breads ? pkg.menu.breads.split(",").map((s) => s.trim()).filter(Boolean) : [],
            dessert: pkg.menu.dessert ? pkg.menu.dessert.split(",").map((s) => s.trim()).filter(Boolean) : [],
            beverages: pkg.menu.beverages ? pkg.menu.beverages.split(",").map((s) => s.trim()).filter(Boolean) : [],
          },
        }));

      payload.append("menu", JSON.stringify({ packages: processedPackages }));

      // YouTube Links
      const filteredLinks = youtubeLinks.filter((l) => l.trim());
      if (filteredLinks.length > 0) {
        payload.append("youtubeLinks", JSON.stringify(filteredLinks));
      }

      // Cover Image
      if (formData.coverImage) {
        payload.append("coverImgSrc", formData.coverImage);
      }

      // Gallery Photos
      if (formData.galleryImages.length > 0) {
        formData.galleryImages.forEach((file) => {
          payload.append("photos", file);
        });
      }

      // Pricing Images
      if (formData.pricingImages.length > 0) {
        formData.pricingImages.forEach((file) => {
          payload.append("pricingImages", file);
        });
      }

      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/venue/addvenueforadmin`,
        payload,
        { withCredentials: true }
      );

      toast.success(res.data.message || "QR Venue created successfully");
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error("Error creating QR Venue:", error);
      toast.error(error.response?.data?.message || "Failed to create venue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-4">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-xl overflow-hidden">
        {/* HEADER */}
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-xl font-semibold text-gray-800">Add QR Venue</h2>
          <button onClick={onClose}>
            <FiX className="w-5 h-5 text-gray-500 hover:text-gray-700" />
          </button>
        </div>

        {/* BODY */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">

          {/* ─── Basic Information ─── */}
          <Section title="Basic Information">
            <Grid>
              <Input label="Venue Name" name="name" value={formData.name} required onChange={handleChange} />
              <div>
                <Label>Venue Type</Label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full mt-1 px-3 py-2 border rounded-lg"
                >
                  <option>Banquet Hall</option>
                  <option>Wedding Venue</option>
                  <option>Restaurant</option>
                  <option>Bar & Lounge</option>
                  <option>Cafe</option>
                  <option>Farm House</option>
                  <option>Event Venue</option>
                  <option>Conference Hall</option>
                  <option>Other</option>
                </select>
              </div>
              <Input label="Location" name="location" value={formData.location} required onChange={handleChange} />
              <Input label="Address" name="address" value={formData.address} onChange={handleChange} />
              <Input label="City" name="city" value={formData.city} required onChange={handleChange} />
              <Input label="Website" name="website" value={formData.website} onChange={handleChange} />
            </Grid>
          </Section>

          {/* ─── Login Credentials ─── */}
          <Section title="Login Credentials">
            <Grid>
              <Input label="Email" name="email" type="email" value={formData.email} required onChange={handleChange} />
              <div>
                <Label>Password</Label>
                <div className="relative">
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="w-full mt-1 px-3 py-2 border rounded-lg pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>
              <Input label="Phone" name="phone" value={formData.phone} required onChange={handleChange} />
            </Grid>
          </Section>

          {/* ─── Overview / About ─── */}
          <Section title="About This Venue">
            <Textarea label="Venue Description / Overview" name="description" value={formData.description} onChange={handleChange} rows={4} />
          </Section>

          {/* ─── Capacity & Pricing ─── */}
          <Section title="Capacity & Pricing">
            <Grid>
              <Input label="Maximum Capacity (guests)" name="capacity" type="number" value={formData.capacity} onChange={handleChange} />
              <Input label="Rent Price (₹)" name="rentPrice" value={formData.rentPrice} onChange={handleChange} />
              <Input label="Veg Price Per Plate (₹)" name="vegPrice" value={formData.vegPrice} onChange={handleChange} />
              <Input label="Non-Veg Price Per Plate (₹)" name="nonVegPrice" value={formData.nonVegPrice} onChange={handleChange} />
            </Grid>
          </Section>

          {/* ─── Menu Packages (Dynamic) ─── */}
          <Section title="Menu Packages">
            <p className="text-xs text-gray-500 mb-4">
              Add menu packages (e.g. Bronze, Silver, Gold). Each package has a name, price per plate, and menu items. Separate items with commas.
            </p>
            <div className="space-y-6">
              {menuPackages.map((pkg, index) => (
                <div key={index} className="border-2 border-blue-100 rounded-xl p-4 space-y-3 relative bg-blue-50/30">
                  <div className="flex justify-between items-center">
                    <h4 className="text-sm font-bold text-blue-700">Package #{index + 1}</h4>
                    {menuPackages.length > 1 && (
                      <button type="button" onClick={() => removeMenuPackage(index)} className="text-red-500 hover:text-red-700">
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <Grid>
                    <div>
                      <Label>Package Name</Label>
                      <input
                        value={pkg.name}
                        onChange={(e) => updateMenuPackage(index, "name", e.target.value)}
                        placeholder="e.g. Bronze, Silver, Gold"
                        className="w-full mt-1 px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <Label>Price Per Plate (₹)</Label>
                      <input
                        type="number"
                        value={pkg.pricePerPlate}
                        onChange={(e) => updateMenuPackage(index, "pricePerPlate", e.target.value)}
                        placeholder="e.g. 500"
                        className="w-full mt-1 px-3 py-2 border rounded-lg"
                      />
                    </div>
                  </Grid>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <Label>Starters (comma separated)</Label>
                      <input
                        value={pkg.menu.starters}
                        onChange={(e) => updateMenuPackage(index, "menu.starters", e.target.value)}
                        placeholder="Paneer Tikka, Veg Manchurian..."
                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <Label>Main Course (comma separated)</Label>
                      <input
                        value={pkg.menu.mains}
                        onChange={(e) => updateMenuPackage(index, "menu.mains", e.target.value)}
                        placeholder="Paneer Butter Masala, Dal..."
                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <Label>Rice (comma separated)</Label>
                      <input
                        value={pkg.menu.rice}
                        onChange={(e) => updateMenuPackage(index, "menu.rice", e.target.value)}
                        placeholder="Jeera Rice, Veg Pulao..."
                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <Label>Breads (comma separated)</Label>
                      <input
                        value={pkg.menu.breads}
                        onChange={(e) => updateMenuPackage(index, "menu.breads", e.target.value)}
                        placeholder="Butter Naan, Garlic Naan..."
                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <Label>Desserts (comma separated)</Label>
                      <input
                        value={pkg.menu.dessert}
                        onChange={(e) => updateMenuPackage(index, "menu.dessert", e.target.value)}
                        placeholder="Gulab Jamun, Ice Cream..."
                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <Label>Beverages (comma separated)</Label>
                      <input
                        value={pkg.menu.beverages}
                        onChange={(e) => updateMenuPackage(index, "menu.beverages", e.target.value)}
                        placeholder="Soft Drinks, Mocktails..."
                        className="w-full mt-1 px-3 py-2 border rounded-lg text-sm"
                      />
                    </div>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={addMenuPackage}
                className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                <FiPlus className="w-4 h-4" /> Add Another Menu Package
              </button>
            </div>
          </Section>

          {/* ─── Amenities ─── */}
          <Section title="Amenities & Services">
            <Textarea
              label="Amenities (comma separated)"
              name="amenities"
              value={formData.amenities}
              onChange={handleChange}
              placeholder="AC, Parking, WiFi, Stage, DJ System, Changing Room..."
              rows={2}
            />
          </Section>

          {/* ─── Cover Image ─── */}
          <Section title="Cover Image">
            <label className="flex items-center justify-center h-40 border-2 border-dashed rounded-xl cursor-pointer hover:bg-gray-50">
              {coverPreview ? (
                <img src={coverPreview} className="h-full w-full object-cover rounded-xl" alt="Cover" />
              ) : (
                <div className="text-center text-gray-500">
                  <FiUpload className="mx-auto mb-2 w-6 h-6" />
                  <p>Upload Cover Image</p>
                  <p className="text-xs text-gray-400">Required</p>
                </div>
              )}
              <input type="file" hidden accept="image/*" onChange={handleCoverImage} />
            </label>
          </Section>

          {/* ─── Gallery Photos ─── */}
          <Section title="Gallery Photos">
            <label className="mt-2 flex items-center justify-center h-40 border-2 border-dashed rounded-xl cursor-pointer hover:bg-gray-50 relative overflow-hidden">
              {galleryPreview.length > 0 ? (
                <div className="grid grid-cols-3 gap-1 w-full h-full p-1 bg-gray-100">
                  {galleryPreview.slice(0, 6).map((src, i) => (
                    <img key={i} src={src} className="w-full h-full object-cover rounded-sm" alt={`Gallery ${i}`} />
                  ))}
                  {galleryPreview.length > 6 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold text-xl">
                      +{galleryPreview.length - 6}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center text-gray-500">
                  <FiUpload className="mx-auto mb-2 w-6 h-6" />
                  <p className="text-xs">Upload Gallery Photos (Multiple)</p>
                </div>
              )}
              <input type="file" hidden multiple accept="image/*" onChange={handleGalleryImages} />
            </label>
          </Section>

          {/* ─── Pricing Images ─── */}
          <Section title="Pricing & Package Images">
            <label className="mt-2 flex items-center justify-center h-40 border-2 border-dashed rounded-xl cursor-pointer hover:bg-gray-50 relative overflow-hidden">
              {pricingPreview.length > 0 ? (
                <div className="grid grid-cols-3 gap-1 w-full h-full p-1 bg-gray-100">
                  {pricingPreview.slice(0, 6).map((src, i) => (
                    <img key={i} src={src} className="w-full h-full object-cover rounded-sm" alt={`Pricing ${i}`} />
                  ))}
                  {pricingPreview.length > 6 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold text-xl">
                      +{pricingPreview.length - 6}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center text-gray-500">
                  <FiUpload className="mx-auto mb-2 w-6 h-6" />
                  <p className="text-xs">Add New Pricing Images</p>
                  <p className="text-xs text-gray-400">Select multiple files</p>
                </div>
              )}
              <input type="file" hidden multiple accept="image/*" onChange={handlePricingImages} />
            </label>
          </Section>

          {/* ─── YouTube Videos ─── */}
          <Section title="YouTube Videos">
            <div className="space-y-3">
              {youtubeLinks.map((link, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="https://youtube.com/..."
                    value={link}
                    onChange={(e) => {
                      const updated = [...youtubeLinks];
                      updated[index] = e.target.value;
                      setYoutubeLinks(updated);
                    }}
                    className="flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  {youtubeLinks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setYoutubeLinks(youtubeLinks.filter((_, i) => i !== index))}
                      className="px-3 py-2 text-red-500 border rounded-lg hover:bg-red-50"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => setYoutubeLinks([...youtubeLinks, ""])}
                className="text-sm text-blue-600 hover:underline"
              >
                + Add another link
              </button>
            </div>
          </Section>

          {/* ─── Map Embed ─── */}
          <Section title="Location Map">
            <Input label="Google Maps Embed URL" name="mapEmbedUrl" value={formData.mapEmbedUrl} onChange={handleChange} placeholder="https://www.google.com/maps/embed?pb=..." />
          </Section>

          {/* ─── Submit ─── */}
          <div className="flex justify-end gap-4 border-t pt-5">
            <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-800">
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {loading ? "Creating Venue..." : "Create QR Venue"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateQRVenueModal;

/* ---------- UI HELPERS ---------- */

const Section = ({ title, children }) => (
  <div>
    <h3 className="text-sm font-semibold text-gray-700 mb-3">{title}</h3>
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

const Textarea = ({ label, rows = 3, ...props }) => (
  <div>
    <Label>{label}</Label>
    <textarea {...props} rows={rows} className="w-full mt-1 px-3 py-2 border rounded-lg" />
  </div>
);
