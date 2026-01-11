import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import AxiosInstance from "../../components/AxiosInstance";

export default function Notice() {
  const [notices, setNotices] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const resultsPerPage = 6;

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        setLoading(true);
        const response = await AxiosInstance.get("notices/");
        const data = Array.isArray(response.data) ? response.data : [];

        const formattedData = data.map((notice) => {
          // robust date display (won’t crash if null/invalid)
          let dateStr = "";
          if (notice?.date) {
            const d = new Date(notice.date);
            if (!isNaN(d)) {
              dateStr = d.toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              });
            }
          }

          return {
            id: notice.id,
            date: dateStr,
            title: notice.title || "",
            category: notice.category || "",
            description: notice.description || "",
            image: notice.image || notice.image_url || "", // optional
          };
        });

        setNotices(formattedData);
      } catch (error) {
        console.error("Error fetching notices:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotices();
  }, []);

  // Filtering: title + category + description
  const filteredNotices = notices.filter((notice) => {
    const searchText = `${notice.title} ${notice.category} ${notice.description}`.toLowerCase();
    return searchText.includes(searchTerm.toLowerCase());
  });

  const totalPages = Math.ceil(filteredNotices.length / resultsPerPage) || 1;
  const indexOfLastResult = currentPage * resultsPerPage;
  const indexOfFirstResult = indexOfLastResult - resultsPerPage;
  const currentResults = filteredNotices.slice(indexOfFirstResult, indexOfLastResult);

  return (
    <div className="pt-0 pb-10">
      <div className="max-w-5xl border border-slate-400 rounded-md p-5 mt-6 mx-auto">
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#0a3b68] mb-4 text-center border-b pb-3">
          নোটিশ বোর্ড
        </h1>

        {/* Search */}
        <div className="flex items-center gap-2 mb-2">
          <input
            type="text"
            placeholder="Search notices..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="border border-slate-400 p-[10px] rounded-md w-full md:w-1/2 text-base"
          />
        </div>

        {/* Results / Loader */}
        {loading ? (
          <div className="text-center text-gray-500 py-6">Loading notices...</div>
        ) : (
          <div className="divide-y divide-slate-300">
            {currentResults.map((notice) => (
              <div
                key={notice.id}
                className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-5"
              >
                <div className="flex-1 min-w-0">
                  {/* Date */}
                  {notice.date && (
                    <div className="flex items-center text-gray-600 text-sm md:text-base mb-2">
                      <CalendarDays className="w-5 h-5 mr-2" />
                      {notice.date}
                    </div>
                  )}

                  {/* Title — bigger & bolder */}
                  <div className="text-[#0a3b68] text-xl md:text-2xl font-bold leading-snug">
                    {notice.title}
                  </div>

                  {/* Description */}
                  {notice.description && (
                    <div className="mt-1 text-gray-700 text-base md:text-lg leading-relaxed whitespace-pre-line">
                      {notice.description}
                    </div>
                  )}

                  {/* Optional image thumbnail */}
                  {notice.image && (
                    <a
                      href={notice.image}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-3 group"
                    >
                      <img
                        src={notice.image}
                        alt="notice"
                        className="h-16 w-16 object-cover rounded border border-gray-300"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                      <span className="underline text-slate-700 font-semibold group-hover:text-slate-900">
                        View image
                      </span>
                    </a>
                  )}
                </div>

                {/* No attachment UI; we removed the PDF download button entirely */}
              </div>
            ))}

            {currentResults.length === 0 && (
              <div className="text-center text-gray-500 py-8">No results found.</div>
            )}
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex justify-center items-center mt-6 gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded-sm border cursor-pointer ${
                currentPage === 1
                  ? "text-gray-400 border-gray-300"
                  : "text-black border-gray-600 hover:bg-gray-100"
              }`}
            >
              Prev
            </button>

            {[...Array(totalPages)].map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentPage(index + 1)}
                className={`px-3 py-1 rounded-sm border cursor-pointer ${
                  currentPage === index + 1
                    ? "bg-[#0a3b68] text-white"
                    : "text-black hover:bg-gray-100"
                }`}
              >
                {index + 1}
              </button>
            ))}

            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className={`px-3 py-1 rounded-sm border cursor-pointer ${
                currentPage === totalPages
                  ? "text-gray-400 border-gray-300"
                  : "text-black border-gray-600 hover:bg-gray-100"
              }`}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
