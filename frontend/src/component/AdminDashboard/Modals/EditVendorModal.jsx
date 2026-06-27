import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiX, FiUpload } from "react-icons/fi";
import toast from "react-hot-toast";

const EditVendorModal = ({ vendor, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [coverPreview, setCoverPreview] = useState(null);
  const [galleryPreview, setGalleryPreview] = useState([]);
  const [pricingPreview, setPricingPreview] = useState([]);
  const [youtubeLinks, setYoutubeLinks] = useState([""]);

  const [formData, setFormData] = useState({
    name: "",
    type: "",
    category: "",
    location: "",
    city: "",
    businessType: "",
    description: "",
    phone: "",
    pricingPackage: "",
    pricingPrice: "",
    services: "",
    tags: "",
    coverImage: null,
    galleryImages: [],
    pricingImages: [],
    existingPricingImages: []
  });

  /* ---------- PREFILL DATA ---------- */
  useEffect(() => {
    if (!vendor) return;

    // Safely extract pricing - handle string, number, or object
    let pricingPackage = "";
    let pricingPrice = "";
    if (vendor.pricing) {
      if (typeof vendor.pricing === "object") {
        pricingPackage = vendor.pricing.package || "";
        pricingPrice = vendor.pricing.price || "";
      } else {
        // pricing is a string or number (legacy data)
        pricingPrice = String(vendor.pricing);
      }
    }

    // Safely extract services - handle string or array
    let servicesStr = "";
    if (Array.isArray(vendor.services)) {
      servicesStr = vendor.services.join(", ");
    } else if (typeof vendor.services === "string") {
      servicesStr = vendor.services;
    }

    // Safely extract tags - handle string or array
    let tagsStr = "";
    if (Array.isArray(vendor.tags)) {
      tagsStr = vendor.tags.join(", ");
    } else if (typeof vendor.tags === "string") {
      tagsStr = vendor.tags;
    }

    setFormData({
      name: vendor.name || vendor.businessName || "",
      type: vendor.type || vendor.category || "",
      category: vendor.category || vendor.type || "",
      location: vendor.location || vendor.city || "",
      city: vendor.city || "",
      businessType: vendor.businessType || "",
      description: vendor.description || "",
      phone: vendor.phone || vendor.contact?.phone || "",
      pricingPackage,
      pricingPrice,
      services: servicesStr,
      tags: tagsStr,
      coverImage: null,
      galleryImages: [],
      pricingImages: [],
      existingPricingImages: vendor.pricingImages || []
    });

    setCoverPreview(vendor.CoverImage || vendor.coverImgSrc || null);
    setGalleryPreview(vendor.photos || []);
    setPricingPreview(vendor.pricingImages || []);
    setYoutubeLinks(
      Array.isArray(vendor.videos) && vendor.videos.length > 0
        ? vendor.videos
        : [""]
    );
  }, [vendor]);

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
    setFormData((p) => ({ ...p, galleryImages: files }));

    // For preview, show new files. You might want to merge with existing or just show new.
    // Here showing BOTH existing (from state) + new
    // But complicated since new are Blobs. 
    // Simplified: Just show new previews for now or append to list.
    // Let's replace preview with new ones for visual feedback of what's being uploaded
    // OR better: Just append new keys? 
    // Simplest: Show new files separately or append their URLs.

    setGalleryPreview([
      ...files.map((f) => URL.createObjectURL(f))
    ]);
  };

  const handlePricingImages = (e) => {
    const files = Array.from(e.target.files);
    setFormData((p) => ({ ...p, pricingImages: files }));
    // For preview, we show both existing and new ones?
    // Let's just show new ones for simplicity in feedback, OR append.
    setPricingPreview([
      ...formData.existingPricingImages,
      ...files.map(f => URL.createObjectURL(f))
    ]);
  };

  const removePricingImage = (index, isExisting) => {
    if (isExisting) {
      const updated = formData.existingPricingImages.filter((_, i) => i !== index);
      setFormData(p => ({ ...p, existingPricingImages: updated }));
      setPricingPreview(p => {
        // This is tricky because indices might shift. 
        // Better to just filter the preview list too.
        return p.filter((_, i) => i !== index);
      });
    } else {
      // Handle new files removal if needed, but simplified for now.
    }
  };

  /* ---------- UPDATE ---------- */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = new FormData();

      payload.append("name", formData.name);
      payload.append("type", formData.type);
      payload.append("category", formData.category);
      payload.append("location", formData.location);
      payload.append("city", formData.city);
      payload.append("businessType", formData.businessType);
      payload.append("description", formData.description);
      payload.append("phone", formData.phone);

      payload.append(
        "pricing",
        JSON.stringify({
          package: formData.pricingPackage,
          price: formData.pricingPrice
        })
      );

      const servicesArr = formData.services
        ? formData.services.split(",").map((s) => s.trim()).filter(Boolean)
        : [];
      payload.append("services", JSON.stringify(servicesArr));

      const tagsArr = formData.tags
        ? formData.tags.split(",").map((t) => t.trim()).filter(Boolean)
        : [];
      payload.append("tags", JSON.stringify(tagsArr));

      // Append Youtube Links
      const validLinks = youtubeLinks.map(link => link.trim()).filter(Boolean);
      payload.append("youtubeLinks", JSON.stringify(validLinks));

      if (formData.coverImage) {
        payload.append("coverImgSrc", formData.coverImage);
      }

      // Append Photos
      if (formData.galleryImages && formData.galleryImages.length > 0) {
        Array.from(formData.galleryImages).forEach(file => {
          payload.append("photos", file);
        });
      }

      // Append Existing Pricing Images (URLs)
      payload.append("existingPricingImages", JSON.stringify(formData.existingPricingImages));

      // Append New Pricing Images (Files)
      if (formData.pricingImages && formData.pricingImages.length > 0) {
        Array.from(formData.pricingImages).forEach(file => {
          payload.append("pricingImages", file);
        });
      }

      const response = await axios.put(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/vendorList/admin/${vendor._id}`,
        payload,
        { withCredentials: true }
      );

      console.log("✅ Update response:", response.data);

      if (response.data?.success) {
        toast.success("Vendor updated successfully");
        setLoading(false);
        // Call onSuccess which will refresh vendor list and close modal
        if (onSuccess) onSuccess();
        else onClose();
      } else {
        toast.error(response.data?.message || "Update failed — server returned unexpected response");
        setLoading(false);
      }
    } catch (error) {
      console.error("Update vendor error:", error);
      toast.error(
        error.response?.data?.message || "Failed to update vendor"
      );
      setLoading(false);
    }
  };

  /* ---------- UI ---------- */
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-4">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-xl overflow-hidden">

        {/* HEADER */}
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Edit Vendor
          </h2>
          <button onClick={onClose}>
            <FiX className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* BODY */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-6 max-h-[80vh] overflow-y-auto"
        >

          <Section title="Basic Information">
            <Grid>
              <Input label="Vendor Name" name="name" value={formData.name} onChange={handleChange} />
              <Input label="Vendor Type" name="type" value={formData.type} onChange={handleChange} />
              <Input label="Category" name="category" value={formData.category} onChange={handleChange} />
              <Input label="Location" name="location" value={formData.location} onChange={handleChange} />
              <Input label="City" name="city" value={formData.city} onChange={handleChange} />
              <Input label="Business Type" name="businessType" value={formData.businessType} onChange={handleChange} />
            </Grid>
          </Section>

          <Section title="Contact">
            <Grid>
              <Input label="Phone" name="phone" value={formData.phone} onChange={handleChange} />
            </Grid>
          </Section>

          <Section title="Pricing">
            <Grid>
              <Input label="Package Name" name="pricingPackage" value={formData.pricingPackage} onChange={handleChange} />
              <Input label="Price" name="pricingPrice" value={formData.pricingPrice} onChange={handleChange} />
            </Grid>
          </Section>

          <Section title="Services & Tags">
            <Textarea label="Services (comma separated)" name="services" value={formData.services} onChange={handleChange} />
            <Textarea label="Tags (comma separated)" name="tags" value={formData.tags} onChange={handleChange} />
          </Section>

          <Section title="Description">
            <Textarea label="Vendor Description" name="description" value={formData.description} onChange={handleChange} />
          </Section>

          <Section title="Cover Image">
            <label className="flex items-center justify-center h-40 border-2 border-dashed rounded-xl cursor-pointer">
              {coverPreview ? (
                <img src={coverPreview} className="h-full w-full object-cover rounded-xl" />
              ) : (
                <FiUpload className="text-gray-400 w-6 h-6" />
              )}
              <input type="file" hidden accept="image/*" onChange={handleCoverImage} />
            </label>
          </Section>

          <Section title="Vendor Photos">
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

          <Section title="Pricing & Package Images">
            <div className="space-y-4">
              {/* Existing & New Previews Combined */}
              {pricingPreview.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                  {pricingPreview.map((src, i) => (
                    <div key={i} className="relative aspect-square rounded-lg overflow-hidden border group">
                      <img src={src} className="w-full h-full object-cover" alt={`Pricing ${i}`} />
                      <button
                        type="button"
                        onClick={() => removePricingImage(i, i < formData.existingPricingImages.length)}
                        className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <FiX className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <label className="flex items-center justify-center h-32 border-2 border-dashed rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                <div className="text-center text-gray-500">
                  <FiUpload className="mx-auto mb-1" />
                  <p className="text-xs font-medium">Add New Pricing Images</p>
                  <p className="text-[10px]">Select multiple files</p>
                </div>
                <input
                  type="file"
                  hidden
                  multiple
                  accept="image/*"
                  onChange={handlePricingImages}
                />
              </label>
            </div>
          </Section>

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
                      onClick={() => {
                        const updated = youtubeLinks.filter((_, i) => i !== index);
                        setYoutubeLinks(updated);
                      }}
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

          <div className="flex justify-end gap-4 border-t pt-5">
            <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 text-white rounded-xl">
              {loading ? "Updating..." : "Update Vendor"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default EditVendorModal;

/* ---------- HELPERS (SAME AS CREATE) ---------- */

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

const Textarea = ({ label, ...props }) => (
  <div>
    <Label>{label}</Label>
    <textarea {...props} rows="3" className="w-full mt-1 px-3 py-2 border rounded-lg" />
  </div>
);
