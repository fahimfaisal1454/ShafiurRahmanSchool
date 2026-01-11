import React, { useState } from "react";
import { Toaster, toast } from "react-hot-toast";
import AxiosInstance from "../../../components/AxiosInstance";
import { useNavigate } from "react-router-dom";

export default function GalleryUpload() {
  const [galleryItems, setGalleryItems] = useState([]);
  const [folderName, setFolderName] = useState(""); // ✅ single folder name for all
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmittingBanner, setIsSubmittingBanner] = useState(false);
  const navigate = useNavigate();

  // When user selects multiple files
  const handleFilesSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const newItems = files.map((file) => ({
      image: file,
      caption: "",
      category: folderName, // prefill with current folder
      preview: URL.createObjectURL(file),
      asBanner: false,
    }));

    setGalleryItems((prev) => [...prev, ...newItems]);
    e.target.value = ""; // reset input
  };

  const handleChange = (index, field, value) => {
    const updated = [...galleryItems];
    updated[index][field] = value;
    setGalleryItems(updated);
  };

  const handleToggleBanner = (index) => {
    setGalleryItems((prev) =>
      prev.map((it, i) => (i === index ? { ...it, asBanner: !it.asBanner } : it))
    );
  };

  const handleRemove = (index) => {
    const newItems = galleryItems.filter((_, i) => i !== index);
    setGalleryItems(newItems);
  };

  // ✅ Upload gallery images
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!folderName.trim()) {
      toast.error("দয়া করে ফোল্ডার নাম লিখুন!");
      return;
    }

    if (galleryItems.length === 0) {
      toast.error("অন্তত ১টি ছবি সিলেক্ট করুন!");
      return;
    }

    setIsSubmitting(true);
    try {
      for (const item of galleryItems) {
        const formData = new FormData();
        formData.append("image", item.image);
        formData.append("caption", item.caption || "");
        formData.append("category", folderName.trim()); // ✅ use single folder name

        await AxiosInstance.post("gallery/", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      toast.success("গ্যালারি সফলভাবে আপলোড হয়েছে!");
      setGalleryItems([]);
      setFolderName("");
    } catch (error) {
      console.error("❌ Upload failed:", error);
      toast.error("আপলোড ব্যর্থ হয়েছে!");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Upload as banners (optional)
  const handleSubmitBanners = async () => {
    setIsSubmittingBanner(true);

    const selected = galleryItems.filter((it) => it.asBanner && it.image);
    if (selected.length === 0) {
      toast.error("ব্যানারের জন্য অন্তত ১টি ছবি সিলেক্ট করুন!");
      setIsSubmittingBanner(false);
      return;
    }

    try {
      for (const item of selected) {
        const fd = new FormData();
        fd.append("image", item.image);
        fd.append("title", item.caption || "");
        await AxiosInstance.post("banners/", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      toast.success("বাছাইকৃত ছবি ব্যানার হিসেবে আপলোড হয়েছে!");
      setGalleryItems((prev) => prev.map((it) => ({ ...it, asBanner: false })));
    } catch (err) {
      console.error("❌ Banner upload failed:", err);
      toast.error("ব্যানার আপলোড ব্যর্থ হয়েছে!");
    } finally {
      setIsSubmittingBanner(false);
    }
  };

  return (
    <>
      <Toaster position="top-center" />
      <form
        onSubmit={handleSubmit}
        className="space-y-6 p-6 max-w-3xl mx-auto bg-white rounded-lg shadow-md"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800">🖼️ গ্যালারি আপলোড</h2>
          <button
            type="button"
            onClick={() => navigate("/dashboard/gallery-list")}
            className="inline-block bg-[#0A1A43] text-white text-sm px-4 py-2 rounded hover:bg-[#083052] transition"
          >
            📁 গ্যালারি তালিকা
          </button>
        </div>

        {/* ✅ Folder Name (Top-level, applies to all) */}
        <div>
          <label className="block text-sm text-gray-600 mb-1">
            📂 ফোল্ডার নাম (Folder Name)
          </label>
          <input
            type="text"
            placeholder="যেমন: Sports Day 2025 / Annual Function"
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            className="block w-full px-5 py-2 text-gray-700 bg-white border border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none focus:ring focus:ring-blue-300"
            required
          />
          <p className="mt-1 text-xs text-gray-500">
            একই ফোল্ডারে একাধিক ছবি একসাথে আপলোড করতে পারেন।
          </p>
        </div>

        {/* ✅ Multiple Image Select */}
        <div>
          <label className="block text-sm text-gray-600 mb-1">
            একাধিক ছবি নির্বাচন করুন (Multiple Select)
          </label>
          <input
            type="file"
            multiple
            accept="image/jpeg, image/png, image/jpg, image/webp"
            onChange={handleFilesSelect}
            className="block w-full px-5 py-2 text-gray-700 bg-white border border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none focus:ring focus:ring-blue-300 file:bg-gray-200 file:text-gray-700 file:text-sm file:px-4 file:py-1 file:border-none file:rounded-full"
          />
          <p className="mt-1 text-xs text-gray-500">
            একাধিক ছবি একসাথে বেছে নিতে <b>Ctrl</b> বা <b>Cmd</b> চেপে সিলেক্ট করুন।
          </p>
        </div>

        {/* Image List */}
        {galleryItems.length > 0 && (
          <div className="space-y-4 mt-6">
            {galleryItems.map((item, index) => (
              <div
                key={index}
                className="border border-gray-200 p-4 rounded-lg space-y-3"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={item.preview}
                    alt={`Preview ${index + 1}`}
                    className="w-20 h-20 object-cover rounded border border-gray-200"
                  />
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Caption */}
                    <div>
                      <label className="block text-sm text-gray-500 mb-1">
                        ক্যাপশন
                      </label>
                      <input
                        type="text"
                        placeholder="ছবির বর্ণনা লিখুন"
                        value={item.caption}
                        onChange={(e) =>
                          handleChange(index, "caption", e.target.value)
                        }
                        className="block w-full px-4 py-1.5 text-gray-700 bg-white border border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none focus:ring focus:ring-blue-300"
                      />
                    </div>

                    {/* Use as Banner */}
                    <div className="flex items-center gap-2 mt-6">
                      <input
                        type="checkbox"
                        checked={item.asBanner}
                        onChange={() => handleToggleBanner(index)}
                        className="h-4 w-4"
                      />
                      <label className="text-sm text-gray-700">
                        এই ছবিটি <b>ব্যানার</b> হিসেবে ব্যবহার করুন
                      </label>
                    </div>
                  </div>

                  {/* Remove Button */}
                  <button
                    type="button"
                    onClick={() => handleRemove(index)}
                    className="text-red-500 hover:text-red-700 text-sm font-medium flex items-center"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        {galleryItems.length > 0 && (
          <div className="flex flex-wrap gap-4 pt-4">
            {/* Submit Gallery */}
            <button
              type="submit"
              className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
              disabled={isSubmitting || isSubmittingBanner}
            >
              {isSubmitting ? "আপলোড হচ্ছে..." : "গ্যালারি আপলোড করুন"}
            </button>

            {/* Upload Banners */}
            <button
              type="button"
              onClick={handleSubmitBanners}
              className="flex items-center px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-lg transition-colors"
              disabled={isSubmitting || isSubmittingBanner}
            >
              {isSubmittingBanner ? "ব্যানার আপলোড হচ্ছে..." : "ব্যানার হিসেবে আপলোড করুন"}
            </button>
          </div>
        )}
      </form>
    </>
  );
}
