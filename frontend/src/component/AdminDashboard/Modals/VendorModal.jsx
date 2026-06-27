import React, { useState } from "react";
import axios from "axios";
import { FiX, FiUpload, FiEye, FiEyeOff } from "react-icons/fi";
import toast from "react-hot-toast";

const CreateVendorModal = ({ onClose, onSuccess }) => {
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
    email: "",
    password: "",
    phone: "",
    pricingPackage: "",
    pricingPrice: "",
    services: "",
    tags: "",
    coverImage: null,
    galleryImages: [],
    pricingImages: []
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
    setFormData((p) => ({ ...p, galleryImages: files }));
    setGalleryPreview(files.map((f) => URL.createObjectURL(f)));
  };

  const handlePricingImages = (e) => {
    const files = Array.from(e.target.files);
    setFormData((p) => ({ ...p, pricingImages: files }));
    setPricingPreview(files.map((f) => URL.createObjectURL(f)));
  };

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
      payload.append("email", formData.email);
      payload.append("password", formData.password);
      payload.append("phone", formData.phone);

      payload.append(
        "pricing",
        JSON.stringify({
          package: formData.pricingPackage,
          price: formData.pricingPrice
        })
      );

      const servicesArr = formData.services
        ? formData.services.split(",").map(s => s.trim()).filter(Boolean)
        : [];
      payload.append("services", JSON.stringify(servicesArr));

      const tagsArr = formData.tags
        ? formData.tags.split(",").map(t => t.trim()).filter(Boolean)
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

      // Append Pricing Images
      if (formData.pricingImages && formData.pricingImages.length > 0) {
        Array.from(formData.pricingImages).forEach(file => {
          payload.append("pricingImages", file);
        });
      }

      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/vendorList/admin/create`,
        payload,
        { withCredentials: true }
      );

      toast.success(res.data.message || "Vendor created successfully");
      setLoading(false);
      // Call onSuccess which will refresh vendor list and close modal
      if (onSuccess) onSuccess();
      else onClose();
    } catch (error) {
      console.error("Create vendor error:", error);
      toast.error(
        error.response?.data?.message || "Failed to create vendor"
      );
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-4">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-xl overflow-hidden">

        {/* HEADER */}
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-xl font-semibold text-gray-800">Add Vendor</h2>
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
              <Input label="Vendor Name" name="name" required onChange={handleChange} />
              <Input label="Vendor Type" name="type" required onChange={handleChange} />
              <Input label="Category" name="category" required onChange={handleChange} />
              <Input label="Location" name="location" required onChange={handleChange} />
              <Input label="City" name="city" onChange={handleChange} />
              <Input label="Business Type" name="businessType" onChange={handleChange} />
            </Grid>
          </Section>

          <Section title="Login Credentials">
            <Grid>
              <Input label="Email" name="email" type="email" required onChange={handleChange} />
              <Input label="Password" name="password" type="password" required onChange={handleChange} />
              <Input label="Phone" name="phone" required onChange={handleChange} />
            </Grid>
          </Section>

          <Section title="Pricing">
            <Grid>
              <Input label="Package Name" name="pricingPackage" onChange={handleChange} />
              <Input label="Price" name="pricingPrice" onChange={handleChange} />
            </Grid>
          </Section>

          <Section title="Services & Tags">
            <Textarea label="Services (comma separated)" name="services" onChange={handleChange} />
            <Textarea label="Tags (comma separated)" name="tags" onChange={handleChange} />
          </Section>

          <Section title="Description">
            <Textarea label="Vendor Description" name="description" required onChange={handleChange} />
          </Section>

          <Section title="Cover Image">
            <label className="flex items-center justify-center h-40 border-2 border-dashed rounded-xl cursor-pointer">
              {coverPreview ? (
                <img src={coverPreview} className="h-full w-full object-cover rounded-xl" />
              ) : (
                <div className="text-center text-gray-500">
                  <FiUpload className="mx-auto mb-2" />
                  <p>Upload Cover Image</p>
                </div>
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
            <label className="mt-2 flex items-center justify-center h-40 border-2 border-dashed rounded-xl cursor-pointer hover:bg-gray-50 relative overflow-hidden group">
              {pricingPreview.length > 0 ? (
                <div className="grid grid-cols-2 gap-1 w-full h-full p-1 bg-gray-100">
                  {pricingPreview.slice(0, 4).map((src, i) => (
                    <img key={i} src={src} className="w-full h-full object-cover rounded-sm" />
                  ))}
                  {pricingPreview.length > 4 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold">
                      +{pricingPreview.length - 4}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center text-gray-500">
                  <FiUpload className="mx-auto mb-2" />
                  <p className="text-xs">Upload Pricing Images (Multiple)</p>
                </div>
              )}
              <input
                type="file"
                hidden
                multiple
                accept="image/*"
                onChange={handlePricingImages}
              />
            </label>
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
              {loading ? "Saving..." : "Create Vendor"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default CreateVendorModal;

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

const Input = ({ label, type, ...props }) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <div>
      <Label>{label}</Label>
      <div className="relative">
        <input
          {...props}
          type={isPassword ? (showPassword ? "text" : "password") : type}
          className="w-full mt-1 px-3 py-2 border rounded-lg"
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
          >
            {showPassword ? <FiEyeOff /> : <FiEye />}
          </button>
        )}
      </div>
    </div>
  );
};

const Textarea = ({ label, ...props }) => (
  <div>
    <Label>{label}</Label>
    <textarea {...props} rows="3" className="w-full mt-1 px-3 py-2 border rounded-lg" />
  </div>
);
