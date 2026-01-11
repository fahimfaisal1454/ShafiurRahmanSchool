// TeacherInfo.jsx
import { useState, useEffect } from "react";
import { toast, Toaster } from "react-hot-toast";
import Select from "react-select";
import AxiosInstance from "../../../components/AxiosInstance";

const CATEGORY_OPTIONS = [
  { value: "মাধ্যমিক", label: "মাধ্যমিক" },
  { value: "প্রাথমিক", label: "প্রাথমিক" },
];

export default function TeacherInfo() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [teachers, setTeachers] = useState([]);
  const [filteredTeachers, setFilteredTeachers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentTeacherId, setCurrentTeacherId] = useState(null);

  const [formData, setFormData] = useState({
    full_name: "",
    designation: "",
    contact_email: "",
    contact_phone: "",
    subject: "",
    profile: "",
    teacher_intro: "",
    category: "মাধ্যমিক",
    photo: null,
  });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    itemsPerPage: 10,
  });

  const [preview, setPreview] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDesignation, setSelectedDesignation] = useState("");
  const [nameOptions, setNameOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch teachers data
  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        setIsLoading(true);
        const response = await AxiosInstance.get("/teachers/");
        setTeachers(response.data || []);
        setFilteredTeachers(response.data || []);
      } catch (error) {
        console.error("Error fetching teachers:", error);
        setTeachers([]);
        setFilteredTeachers([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTeachers();
  }, []);

  // Update filtered teachers when search term or designation changes
  useEffect(() => {
    let results = teachers;

    if (searchTerm) {
      results = results.filter((teacher) =>
        (teacher.full_name || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
      );
    }

    if (selectedDesignation) {
      results = results.filter(
        (teacher) => teacher.designation === selectedDesignation
      );
    }

    setFilteredTeachers(results);
  }, [searchTerm, selectedDesignation, teachers]);

  // Prepare name options for react-select
  useEffect(() => {
    const options = (teachers || []).map((teacher) => ({
      value: teacher.id,
      label: teacher.full_name,
    }));
    setNameOptions(options);
  }, [teachers]);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === "file") {
      const file = files[0];
      setFormData({ ...formData, photo: file });
      setPreview(file ? URL.createObjectURL(file) : null);
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("full_name", formData.full_name);
      formDataToSend.append("designation", formData.designation);
      formDataToSend.append("contact_email", formData.contact_email);
      formDataToSend.append("contact_phone", formData.contact_phone);
      formDataToSend.append("subject", formData.subject || "");
      formDataToSend.append("profile", formData.profile || "");
      formDataToSend.append("teacher_intro", formData.teacher_intro || "");
      formDataToSend.append("category", formData.category);
      if (formData.photo) formDataToSend.append("photo", formData.photo);

      let response;
      if (isEditing) {
        response = await AxiosInstance.put(
          `teachers/${currentTeacherId}/`,
          formDataToSend
        );
      } else {
        response = await AxiosInstance.post("teachers/", formDataToSend);
      }

      toast.success(
        isEditing
          ? "শিক্ষকের তথ্য সফলভাবে আপডেট হয়েছে"
          : "শিক্ষকের তথ্য সফলভাবে জমা হয়েছে"
      );

      // Refresh list
      const listResponse = await AxiosInstance.get("/teachers/");
      setTeachers(listResponse.data || []);
      setFilteredTeachers(listResponse.data || []);
      resetForm();
    } catch (error) {
      console.error("Error:", error?.response?.data || error?.message);
      toast.error("একটি সমস্যা হয়েছে। আবার চেষ্টা করুন");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (teacher) => {
    setFormData({
      full_name: teacher.full_name || "",
      designation: teacher.designation || "",
      contact_email: teacher.contact_email || "",
      contact_phone: teacher.contact_phone || "",
      subject: teacher.subject || "",
      profile: teacher.profile || "",
      teacher_intro: teacher.teacher_intro || "",
      category: teacher.category || "মাধ্যমিক",
      photo: null,
    });
    setCurrentTeacherId(teacher.id);
    setIsEditing(true);
    setIsModalOpen(true);
    setPreview(teacher.photo || null);
  };

  const handleDelete = async (id) => {
    if (window.confirm("আপনি কি এই শিক্ষকের তথ্য মুছে ফেলতে চান?")) {
      try {
        await AxiosInstance.delete(`/teachers/${id}/`);
        toast.success("শিক্ষকের তথ্য সফলভাবে মুছে ফেলা হয়েছে");

        // Refresh data
        const response = await AxiosInstance.get("/teachers/");
        setTeachers(response.data || []);
        setFilteredTeachers(response.data || []);
      } catch (error) {
        toast.error("মুছে ফেলতে সমস্যা হয়েছে");
      }
    }
  };

  const resetForm = () => {
    setFormData({
      full_name: "",
      designation: "",
      contact_email: "",
      contact_phone: "",
      subject: "",
      profile: "",
      teacher_intro: "",
      category: "মাধ্যমিক",
      photo: null,
    });
    setPreview(null);
    setIsModalOpen(false);
    setIsEditing(false);
    setCurrentTeacherId(null);
  };

  // Get unique designations for filter dropdown
  const getUniqueDesignations = () => {
    const designations = [
      ...new Set((teachers || []).map((t) => t.designation).filter(Boolean)),
    ];
    return designations.map((desig) => ({ value: desig, label: desig }));
  };

  // Simple pagination logic
  const paginatedTeachers = filteredTeachers.slice(
    (pagination.currentPage - 1) * pagination.itemsPerPage,
    pagination.currentPage * pagination.itemsPerPage
  );
  const totalPages = Math.ceil(
    (filteredTeachers.length || 0) / pagination.itemsPerPage
  );

  const handlePageChange = (page) => {
    if (page > 0 && page <= totalPages) {
      setPagination({ ...pagination, currentPage: page });
    }
  };

  return (
    <div className="p-4">
      <Toaster position="top-center" />

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">শিক্ষকবৃন্দের তালিকা</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition duration-200"
        >
          শিক্ষক যোগ করুন
        </button>
      </div>

      {/* Search and Filter Section */}
      <div className="grid max-w-md grid-cols-1 md:grid-cols-2 gap-4">
        {/* Name Search - React Select */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            নাম দিয়ে খুঁজুন
          </label>
          <Select
            options={nameOptions}
            isClearable
            placeholder="শিক্ষকের নাম লিখুন..."
            onChange={(opt) => setSearchTerm(opt?.label || "")}
            onInputChange={(inputValue) => setSearchTerm(inputValue)}
            className="basic-single"
            classNamePrefix="select"
            styles={{
              control: (provided) => ({
                ...provided,
                minHeight: "32px",
                height: "32px",
              }),
            }}
          />
        </div>

        {/* Designation Filter - Native Select */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            পদবি দিয়ে ফিল্টার করুন
          </label>
          <select
            value={selectedDesignation}
            onChange={(e) => setSelectedDesignation(e.target.value)}
            className="block h-8 w-full px-3 text-sm border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300"
          >
            <option value="">সকল পদবি</option>
            {getUniqueDesignations().map((desig) => (
              <option key={desig.value} value={desig.value}>
                {desig.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-10 mt-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto"></div>
          <p className="mt-2">ডেটা লোড হচ্ছে...</p>
        </div>
      ) : filteredTeachers.length === 0 ? (
        <div className="text-center py-10 bg-white dark:bg-gray-800 rounded-lg shadow mt-4">
          <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-gray-100">
            কোনো শিক্ষক পাওয়া যায়নি
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            নতুন শিক্ষক যোগ করতে উপরের বাটনে ক্লিক করুন
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto mt-4">
            <table className="min-w-full bg-white dark:bg-gray-800 rounded-lg">
              <thead className="bg-green-500 text-center text-white text-sm dark:bg-gray-700">
                <tr>
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">ছবি</th>
                  <th className="py-3 px-4">নাম</th>
                  <th className="py-3 px-4">পদবি</th>
                  <th className="py-3 px-4">বিষয়</th>
                  <th className="py-3 px-4">ক্যাটেগরি</th>
                  <th className="py-3 px-4">ইমেইল</th>
                  <th className="py-3 px-4">মোবাইল নম্বর</th>
                  <th className="py-3 px-4">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {paginatedTeachers.map((teacher, index) => (
                  <tr key={teacher.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="py-3 px-4 text-center text-gray-500 dark:text-gray-400">
                      {(pagination.currentPage - 1) * pagination.itemsPerPage + index + 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center">
                        {teacher.photo ? (
                          <img
                            src={teacher.photo}
                            alt={teacher.full_name}
                            className="w-10 h-10 rounded-full object-cover border-2 border-gray-200 dark:border-gray-600"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = "https://via.placeholder.com/40";
                            }}
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-600" />
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center font-medium text-gray-900 dark:text-gray-100">
                      {teacher.full_name}
                    </td>
                    <td className="py-3 px-4 text-center">{teacher.designation}</td>
                    <td className="py-3 px-4 text-center">{teacher.subject}</td>
                    <td className="py-3 px-4 text-center">{teacher.category || "—"}</td>
                    <td className="py-3 px-4 text-center">{teacher.contact_email}</td>
                    <td className="py-3 px-4 text-center">{teacher.contact_phone}</td>
                    <td className="py-3 px-4 flex items-center justify-center space-x-2">
                      <button
                        onClick={() => handleEdit(teacher)}
                        className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors dark:bg-green-500 dark:hover:bg-green-600"
                      >
                        এডিট
                      </button>
                      <button
                        onClick={() => handleDelete(teacher.id)}
                        className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition-colors dark:bg-red-500 dark:hover:bg-red-600"
                      >
                        ডিলিট
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-6">
              <nav className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={pagination.currentPage === 1}
                  className="px-3 py-1 rounded border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  পূর্ববর্তী
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-1 rounded ${
                      pagination.currentPage === page
                        ? "bg-green-600 text-white dark:bg-green-500"
                        : "border border-gray-300 dark:border-gray-600"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={pagination.currentPage === totalPages}
                  className="px-3 py-1 rounded border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  পরবর্তী
                </button>
              </nav>
            </div>
          )}
        </>
      )}

      {/* Teacher Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 modal modal-open bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-md relative">
            <button
              onClick={resetForm}
              className="absolute top-3 right-3 p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              ✕
            </button>

            <div className="p-6">
              <h2 className="text-xl font-semibold text-center mb-4 text-green-600 dark:text-green-400">
                {isEditing ? "শিক্ষকের তথ্য এডিট করুন" : "শিক্ষকের তথ্য ফর্ম"}
              </h2>

              {/* Image Preview */}
              <div className="flex justify-center mb-2">
                {preview ? (
                  <img
                    src={preview}
                    alt="শিক্ষকের ছবি প্রিভিউ"
                    className="w-12 h-12 rounded-full object-cover border-2 border-green-400"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700" />
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-2">
                {/* নাম */}
                <div>
                  <label className="block text-sm font-medium mb-1">শিক্ষকের নাম</label>
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    placeholder="শিক্ষকের পূর্ণ নাম লিখুন"
                    required
                    className="block w-full py-2 text-sm bg-white border border-gray-300 rounded-lg px-4 focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium mb-1">ক্যাটেগরি</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData((s) => ({ ...s, category: e.target.value }))
                    }
                    className="block w-full py-2 text-sm bg-white border border-gray-300 rounded-lg px-4 focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  >
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-4">
                  {/* পদবি */}
                  <div className="flex-1">
                    <label className="block text-sm font-medium mb-1">পদবি</label>
                    <input
                      type="text"
                      name="designation"
                      value={formData.designation}
                      onChange={handleChange}
                      placeholder="যেমন: অধ্যাপক, সহকারী অধ্যাপক"
                      className="block w-full py-2 text-sm bg-white border border-gray-300 rounded-lg px-4 focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>

                  {/* বিষয় */}
                  <div className="flex-1">
                    <label className="block text-sm font-medium mb-1">বিষয়</label>
                    <input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="যেমন: গণিত, ইংরেজি"
                      className="block w-full py-2 text-sm bg-white border border-gray-300 rounded-lg px-4 focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>

                {/* ইমেইল */}
                <div>
                  <label className="block text-sm font-medium mb-1">ইমেইল ঠিকানা</label>
                  <input
                    type="email"
                    name="contact_email"
                    value={formData.contact_email}
                    onChange={handleChange}
                    placeholder="ইমেইল লিখুন"
                    className="block w-full py-2 text-sm bg-white border border-gray-300 rounded-lg px-4 focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                {/* ফোন নম্বর */}
                <div>
                  <label className="block text-sm font-medium mb-1">মোবাইল নম্বর</label>
                  <input
                    type="tel"
                    name="contact_phone"
                    value={formData.contact_phone}
                    onChange={handleChange}
                    placeholder="01XXXXXXXXX"
                    pattern="[০-৯0-9]{11}"
                    className="block w-full py-2 text-sm bg-white border border-gray-300 rounded-lg px-4 focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  <p className="mt-1 text-xs text-gray-500">11 ডিজিটের মোবাইল নম্বর লিখুন</p>
                </div>

                {/* ছবি */}
                <div>
                  <label className="block text-sm font-medium mb-1">শিক্ষকের ছবি</label>
                  <input
                    type="file"
                    name="photo"
                    accept="image/jpg,image/jpeg,image/png,image/webp"
                    onChange={handleChange}
                    className="block w-full px-3 py-2 text-sm border border-gray-300 rounded-lg file:bg-gray-100 file:px-4 file:py-1.5 file:border-none file:rounded-lg"
                  />
                </div>

                {/* শিক্ষক পরিচিতি */}
                <div>
                  <label className="block text-sm font-medium mb-1">শিক্ষক পরিচিতি</label>
                  <textarea
                    rows={3}
                    name="teacher_intro"
                    value={formData.teacher_intro}
                    onChange={handleChange}
                    placeholder="শিক্ষক সম্পর্কে সংক্ষিপ্ত বিবরণ লিখুন"
                    className="block w-full py-2 text-sm bg-white border border-gray-300 rounded-lg px-4 focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                {/* সাবমিট বাটন */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full py-2.5 mt-4 text-sm font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 ${
                    isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  {isSubmitting ? "প্রক্রিয়াকরণ..." : isEditing ? "আপডেট করুন" : "তথ্য সংরক্ষণ করুন"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
