import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import AxiosInstance from "../../../components/AxiosInstance";

const folderKey = (v) => {
  const s = typeof v === "string" ? v.trim() : "";
  return s || "Uncategorized";
};

export default function GalleryList() {
  const [gallery, setGallery] = useState([]);
  const [activeFolder, setActiveFolder] = useState("All"); // "All" or a folder name
  const [loading, setLoading] = useState(true);

  // Edit modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({ caption: "", image: null, category: "" });

  useEffect(() => {
    fetchGallery();
  }, []);

  const fetchGallery = async () => {
    setLoading(true);
    try {
      const res = await AxiosInstance.get("gallery/");
      const list = Array.isArray(res.data) ? res.data : [];
      // Optional: newest first by created_at if present
      list.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
      setGallery(list);
    } catch (err) {
      toast.error("গ্যালারি লোড ব্যর্থ হয়েছে!");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("আপনি কি এই ছবি মুছে ফেলতে চান?")) return;
    try {
      await AxiosInstance.delete(`gallery/${id}/`);
      toast.success("ছবি সফলভাবে মুছে ফেলা হয়েছে!");
      fetchGallery();
    } catch (err) {
      toast.error("ছবি মুছে ফেলা যায়নি!");
      console.error(err);
    }
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setEditForm({
      caption: item.caption || "",
      image: null,
      category: (item.category || "").trim(), // free text folder name
    });
    setIsModalOpen(true);
  };

  const closeEditModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setEditForm({ caption: "", image: null, category: "" });
  };

  const handleEditChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") {
      setEditForm((prev) => ({ ...prev, image: files[0] || null }));
    } else {
      setEditForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleUpdate = async () => {
    if (!editingItem) return;
    try {
      const formData = new FormData();
      formData.append("caption", editForm.caption || "");
      formData.append("category", (editForm.category || "").trim()); // <- free text folder name
      if (editForm.image) formData.append("image", editForm.image);

      await AxiosInstance.patch(`gallery/${editingItem.id}/`, formData);
      toast.success("ছবি সফলভাবে হালনাগাদ হয়েছে!");
      closeEditModal();
      fetchGallery();
    } catch (err) {
      toast.error("ছবি আপডেট ব্যর্থ হয়েছে!");
      console.error(err);
    }
  };

  // Build folder list + counts
  const folders = useMemo(() => {
    const map = new Map(); // folder -> count
    for (const g of gallery) {
      const key = folderKey(g.category);
      map.set(key, (map.get(key) || 0) + 1);
    }
    // Sort folders alphabetically
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [gallery]);

  const filtered = useMemo(() => {
    if (activeFolder === "All") return gallery;
    return gallery.filter((g) => folderKey(g.category) === activeFolder);
  }, [gallery, activeFolder]);

  return (
    <div className="max-w-7xl mx-auto p-4 bg-white text-black">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-5 mb-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl md:text-2xl font-bold text-gray-800">📸 গ্যালারির ছবি</h2>
        </div>

        {/* Folder chips */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveFolder("All")}
            className={`px-3 py-1.5 rounded-full text-sm font-semibold border ${
              activeFolder === "All"
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200"
            }`}
          >
            All <span className="ml-1 text-xs opacity-80">({gallery.length})</span>
          </button>

          {folders.map(([name, count]) => (
            <button
              key={name}
              onClick={() => setActiveFolder(name)}
              className={`px-3 py-1.5 rounded-full text-sm font-semibold border ${
                activeFolder === name
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200"
              }`}
              title={name}
            >
              {name} <span className="ml-1 text-xs opacity-80">({count})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-5">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse rounded-xl border border-gray-100 p-2">
                <div className="w-full h-28 bg-gray-200 rounded-lg mb-2" />
                <div className="h-3 bg-gray-200 rounded w-3/4 mb-1" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-gray-600 text-center py-10">কোনো ছবি পাওয়া যায়নি।</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="group rounded-xl border border-gray-100 bg-white overflow-hidden shadow-sm hover:shadow transition"
              >
                <div className="relative">
                  <img
                    src={item.image}
                    alt={item.caption || "Gallery Item"}
                    className="w-full h-32 md:h-36 object-cover"
                  />
                  {/* Overlay actions */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition"></div>
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition flex gap-1">
                    <button
                      onClick={() => openEditModal(item)}
                      className="px-2 py-1 rounded-md bg-white/90 hover:bg-white text-gray-700 text-xs font-semibold shadow"
                      title="সম্পাদনা"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="px-2 py-1 rounded-md bg-white/90 hover:bg-white text-red-600 text-xs font-semibold shadow"
                      title="ডিলিট"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <div className="p-2">
                  <p className="text-[11px] text-gray-500 mb-1 truncate">
                    📁 {folderKey(item.category)}
                  </p>
                  <p className="text-xs text-gray-700 line-clamp-2">
                    {item.caption || "No caption"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={closeEditModal} />
          <div className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-gray-800">ছবি সম্পাদনা</h3>
              <button
                onClick={closeEditModal}
                className="text-gray-500 hover:text-gray-700"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {editingItem && (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">ক্যাপশন</label>
                  <input
                    type="text"
                    name="caption"
                    value={editForm.caption}
                    onChange={handleEditChange}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
                    placeholder="ক্যাপশন লিখুন"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    ছবি বদলাতে চাইলে (ঐচ্ছিক)
                  </label>
                  <input
                    type="file"
                    name="image"
                    accept="image/png, image/jpg, image/jpeg, image/webp"
                    onChange={handleEditChange}
                    className="w-full text-sm"
                  />
                </div>

                {/* ✅ Free text Folder Name */}
                <div>
                  <label className="block text-sm text-gray-600 mb-1">ফোল্ডার নাম (Folder)</label>
                  <input
                    type="text"
                    name="category"
                    value={editForm.category}
                    onChange={handleEditChange}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
                    placeholder="যেমন: Sports Day 2025"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={handleUpdate}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 text-sm font-semibold"
                  >
                    সংরক্ষণ
                  </button>
                  <button
                    onClick={closeEditModal}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg px-4 py-2 text-sm font-semibold"
                  >
                    বাতিল
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
