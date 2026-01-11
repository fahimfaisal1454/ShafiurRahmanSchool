import React, { useEffect, useState, useMemo } from "react";
import AxiosInstance from "../components/AxiosInstance";

export default function Gallery() {
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null); // For image modal

  // Fetch gallery data
  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const res = await AxiosInstance.get("gallery/");
        setGallery(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Failed to fetch gallery:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  // ✅ Group by folder/category
  const grouped = useMemo(() => {
    const groups = {};
    for (const item of gallery) {
      const key = (item.category || "").trim() || "Uncategorized";
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    }
    // Sort folders alphabetically
    const sorted = Object.fromEntries(
      Object.entries(groups).sort(([a], [b]) => a.localeCompare(b))
    );
    return sorted;
  }, [gallery]);

  return (
    <div className="bg-gray-100 py-10 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl md:text-4xl text-center mb-8 text-[#0A3B68] font-extrabold">
          🖼️ গ্যালারি
        </h1>

        {loading ? (
          <div className="text-center text-gray-500 py-10">Loading gallery...</div>
        ) : Object.keys(grouped).length === 0 ? (
          <p className="text-center text-gray-500 py-10">কোনো ছবি পাওয়া যায়নি।</p>
        ) : (
          Object.entries(grouped).map(([folder, items]) => (
            <div key={folder} className="mb-12">
              {/* Folder Header */}
              <h2 className="text-2xl font-semibold text-[#0A3B68] mb-5 border-b-2 border-slate-300 pb-2 flex items-center gap-2">
                📁 {folder}
                <span className="text-sm text-gray-500">
                  ({items.length} ছবি)
                </span>
              </h2>

              {/* Grid */}
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {items.map((item, idx) => (
                  <button
                    key={item.id ?? idx}
                    type="button"
                    onClick={() =>
                      setSelected({
                        image: item.image,
                        caption: item.caption,
                        description: item.description || "",
                      })
                    }
                    className="group relative overflow-hidden rounded-lg shadow bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 border border-gray-100"
                  >
                    <div className="relative w-full pb-[75%]">
                      <img
                        src={item.image}
                        alt={item.caption || `Gallery ${idx + 1}`}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        loading="lazy"
                      />
                      {item.caption && (
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                          <p className="text-white text-xs line-clamp-1">
                            {item.caption}
                          </p>
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Image Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={(e) => e.target === e.currentTarget && setSelected(null)}
        >
          <div className="w-full max-w-4xl rounded-xl bg-white shadow-2xl overflow-hidden">
            <div className="bg-black">
              <img
                src={selected.image}
                alt={selected.caption || "Photo"}
                className="mx-auto max-h-[80vh] w-auto object-contain"
              />
            </div>
            <div className="p-4">
              {selected.caption && (
                <h3 className="text-lg font-semibold text-gray-800">
                  {selected.caption}
                </h3>
              )}
              {selected.description && (
                <p className="mt-1 text-sm text-gray-600">{selected.description}</p>
              )}
              <div className="mt-4 flex justify-end gap-2">
                <button
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-md bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm"
                >
                  Close
                </button>
                <a
                  href={selected.image}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-md bg-sky-600 hover:bg-sky-700 text-white text-sm"
                >
                  Open Original
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
