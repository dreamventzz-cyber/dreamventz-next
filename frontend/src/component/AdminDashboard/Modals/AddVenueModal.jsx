import React, { useState } from "react";
import axios from "axios";
import { FiX, FiUpload, FiEye, FiEyeOff } from "react-icons/fi";
import { toast } from "react-toastify";
// import { toast } from "react-toastify";
const AddVenueModal = ({ onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);

  const [coverPreview, setCoverPreview] = useState(null);
  const [galleryPreview, setGalleryPreview] = useState([]);
  const [youtubeLinks, setYoutubeLinks] = useState([""]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: "",
    city: "",
    type: "", // IMPORTANT (venue type)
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
    coverImage: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  /* ---------- IMAGE HANDLERS ---------- */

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

  /* ---------- SUBMIT ---------- */

  //   const handleSubmit = async (e) => {
  //     e.preventDefault();
  //     setLoading(true);

  //     try {
  //       const payload = new FormData();

  //       Object.entries(formData).forEach(([key, value]) => {
  //         if (key === "galleryImages") {
  //           value.forEach((img) => payload.append("galleryImages", img));
  //         } else if (key === "amenities") {
  //           payload.append("amenities", JSON.stringify(value.split(",")));
  //         } else if (value !== null) {
  //           payload.append(key, value);
  //         }
  //       });

  //       payload.append(
  //         "price",
  //         JSON.stringify({
  //           veg: formData.vegPrice,
  //           nonVeg: formData.nonVegPrice,
  //         }),
  //       );

  //       await axios.post(
  //         `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/venue/create`,
  //         payload,
  //         {
  //           withCredentials: true,
  //           headers: { "Content-Type": "multipart/form-data" },
  //         },
  //       );

  //       toast.success("Venue added successfully");
  //       onSuccess();
  //       onClose();
  //     } catch (err) {
  //       console.error(err);
  //       toast.error("Failed to add venue");
  //     } finally {
  //       setLoading(false);
  //     }
  //   };


  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = new FormData();

      payload.append("name", formData.name);
      payload.append("email", formData.email);
      payload.append("password", formData.password);
      payload.append("phone", formData.phone);
      payload.append("address", formData.address);
      payload.append("location", formData.address);
      payload.append("city", formData.city);
      payload.append("type", formData.type);

      // 🔥 THIS IS THE IMAGE
      payload.append("coverImgSrc", formData.coverImage);
      payload.append("description", formData.description);
      payload.append("website", formData.website);
      payload.append("capacity", formData.capacity);
      payload.append("amenities", formData.amenities);
      payload.append("pricing", JSON.stringify(formData.pricing));
      payload.append("price", JSON.stringify(formData.price));
      youtubeLinks.forEach((link) => payload.append("youtubeLinks", link));

      // Append Photos
      if (formData.galleryImages) {
        Array.from(formData.galleryImages).forEach(file => {
          payload.append("photos", file);
        });
      }


      // 🔥 DEBUG (KEEP THIS ONCE)
      for (let pair of payload.entries()) {
        console.log(pair[0], pair[1]);
      }

      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/venue/addvenueforadmin`,
        payload,
        {
          withCredentials: true
          // ❌ DO NOT SET HEADERS
        }
      );

      if (res.data?.success) {
        toast.success(res.data.message || "Venue added successfully");
        onClose();          // close modal
        fetchVenues();      // refresh list
      } else {
        toast.error(res.data?.message || "Something went wrong");
      }

    } catch (error) {
      /* ❌ ERROR (DUPLICATE / VALIDATION / SERVER) */
      const message =
        error.response?.data?.message ||
        error.message ||
        "Server error";

      toast.error(message);
    }
  };


  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-4">
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-xl overflow-hidden">
        {/* HEADER */}
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-xl font-semibold text-gray-800">Add New Venue</h2>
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
          <Section >
            <Grid>
              <Input
                label="Venue Name"
                name="name"
                required
                onChange={handleChange}
              />
              <Input
                label="Email"
                name="email"
                type="email"
                required
                onChange={handleChange}
              />
              <Input
                label="Phone"
                name="phone"
                required
                onChange={handleChange}
              />
              <Input
                label="Password"
                name="password"
                type="password"
                required
                onChange={handleChange}
              />
            </Grid>
          </Section>

          {/* LOCATION */}
          <Section title="Location">
            <Grid>
              {/* <Input
                label="Location Area"
                name="location"
                required
                onChange={handleChange}
              /> */}
              <Input
                label="City"
                name="city"
                required
                onChange={handleChange}
              />
              <Input
                label="Full Address"
                name="address"
                required
                onChange={handleChange}
              />
            </Grid>
          </Section>

          {/* DETAILS */}
          <Section title="Venue Details">
            <Grid>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
              >
                <option value="">Select Venue Type</option>
                <option value="banquet">Banquet</option>
                <option value="lawn">Lawn</option>
                <option value="hotel">Hotel</option>
                <option value="resort">Resort</option>
              </select>

              <Input label="Capacity" name="capacity" onChange={handleChange} />
            </Grid>

            <Textarea
              label="Description"
              name="description"
              onChange={handleChange}
            />
          </Section>

          {/* PRICING */}
          {/* PRICING */}
          <Section title="Pricing Details">
            <Grid>
              <Input
                label="Base Price"
                value={formData.pricing.basePrice}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    pricing: {
                      ...prev.pricing,
                      basePrice: e.target.value,
                    },
                  }))
                }
              />

              <Input
                label="Price per Person"
                value={formData.pricing.perPerson}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    pricing: {
                      ...prev.pricing,
                      perPerson: e.target.value,
                    },
                  }))
                }
              />
            </Grid>
          </Section>
          <Section title="">
            <Grid>
              <Input
                label="Veg Price / Plate"
                value={formData.price.veg}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    price: {
                      ...prev.price,
                      veg: e.target.value
                    }
                  }))
                }
              />

              <Input
                label="Non-Veg Price / Plate"
                value={formData.price.nonVeg}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    price: {
                      ...prev.price,
                      nonVeg: e.target.value
                    }
                  }))
                }
              />
            </Grid>
          </Section>


          {/* AMENITIES */}
          <Section title="">
            <Textarea
              label="Amenities (comma separated)"
              name="amenities"
              onChange={handleChange}
            />
            <Input label="Website" name="website" onChange={handleChange} />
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
                    className="flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500"
                  />

                  {youtubeLinks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const updated = youtubeLinks.filter(
                          (_, i) => i !== index,
                        );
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


          {/* IMAGES */}
          <Section title="Images">
            <Grid>
              {/* COVER IMAGE */}
              <div>
                <Label>Cover Image</Label>
                <label className="mt-2 flex items-center justify-center h-40 border-2 border-dashed rounded-xl cursor-pointer hover:bg-gray-50 relative overflow-hidden">
                  {coverPreview ? (
                    <img
                      src={coverPreview}
                      alt="Cover"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="text-center text-gray-500">
                      <FiUpload className="mx-auto mb-2" />
                      <p className="text-xs">Upload Cover</p>
                    </div>
                  )}
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={handleCoverImage}
                  />
                </label>
              </div>

              {/* PHOTOS */}
              <div>
                <Label>Venue Photos (Multiple)</Label>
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
                      <p className="text-xs">Upload Photos</p>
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
              </div>
            </Grid>
          </Section>

          {/* FOOTER */}
          <div className="flex justify-end gap-4 border-t pt-5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-xl"
            >
              {loading ? "Saving..." : "Add Venue"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddVenueModal;

const Section = ({ title, children }) => (
  <div>
    <h3 className="text-sm font-semibold text-gray-700 mb-4">{title}</h3>
    {children}
  </div>
);

const Grid = ({ children }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>
);

const Label = ({ children }) => (
  <label className="text-sm font-medium text-gray-700">{children}</label>
);

const Input = ({ label, full, type, ...props }) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={full ? "md:col-span-2" : ""}>
      <Label>{label}</Label>
      <div className="relative">
        <input
          {...props}
          type={isPassword ? (showPassword ? "text" : "password") : type}
          className="w-full mt-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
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
    <textarea
      {...props}
      rows="3"
      className="w-full mt-1 px-3 py-2 border rounded-lg"
    />
  </div>
);

const Select = ({ label, children, ...props }) => (
  <div>
    <Label>{label}</Label>
    <select {...props} className="w-full mt-1 px-3 py-2 border rounded-lg">
      {children}
    </select>
  </div>
);

const UploadBox = (props) => (
  <label className="mt-1 flex items-center justify-center h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50">
    <FiUpload className="text-gray-400 w-6 h-6" />
    <input type="file" hidden {...props} />
  </label>
);
