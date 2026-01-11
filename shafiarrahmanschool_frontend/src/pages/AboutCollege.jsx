import React, { useEffect, useState } from "react";
import AxiosInstance from "../components/AxiosInstance";

// Local images
import missionImg from "../images/mission.jpeg";
import objectiveImg from "../images/objective.jpeg";

export default function AboutCollege() {
  const establishedYear = 2000;
  const currentYear = new Date().getFullYear();
  const totalYears = currentYear - establishedYear;

  const [teachers, setTeachers] = useState([]);
  const [instituteInfo, setInstituteInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchInstitution = async () => {
    try {
      const res = await AxiosInstance.get("institutions/");
      setInstituteInfo(res?.data?.[0] ?? null);
    } catch (err) {
      console.error("Failed to fetch institution info:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFaculty = async () => {
    try {
      const response = await AxiosInstance.get("teachers/");
      setTeachers(Array.isArray(response?.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching faculty:", error);
    }
  };

  useEffect(() => {
    fetchInstitution();
    fetchFaculty();
  }, []);

  const teacherCount = teachers.length;

  const FALLBACK = {
    name: "Academy Name",
    date: "# সাল থেকে শিক্ষায় উৎকর্ষতা",
    history:
      "মানসম্মত, অন্তর্ভুক্তিমূলক ও সময়োপযোগী শিক্ষা প্রদানের মাধ্যমে শিক্ষার্থীদের জ্ঞান, নৈতিকতা, সৃজনশীলতা ও নেতৃত্বগুণ বিকাশে আমরা প্রতিশ্রুতিবদ্ধ।",
    mission:
      "শিক্ষার্থীদের জ্ঞান, চরিত্র ও প্রযুক্তিগত দক্ষতা বৃদ্ধি করে তাদেরকে বিশ্বমানের নাগরিক হিসেবে গড়ে তোলা।",
    objective:
      "আধুনিক পাঠ্যক্রম, নৈতিক মূল্যবোধ ও প্রযুক্তি-নির্ভর শিক্ষার মাধ্যমে শিক্ষার্থীদের সার্বিক বিকাশ নিশ্চিত করা।",
  };

  return (
    <section id="about-college" className="py-10 px-4 md:px-10 bg-gray-50">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl md:text-3xl font-bold text-white bg-black py-3 rounded">
          {instituteInfo?.name || FALLBACK.name}
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          {instituteInfo?.government_approval_date || FALLBACK.date}
        </p>
      </div>

      {/* Loading */}
      {loading && (
        <div className="max-w-6xl mx-auto bg-white p-6 rounded-xl shadow text-center">
          <p className="text-sm text-gray-600">তথ্য লোড হচ্ছে...</p>
        </div>
      )}

      {/* About (Image Left) */}
      {!loading && (
        <div className="w-full max-w-6xl mx-auto grid md:grid-cols-2 items-center gap-8 bg-white p-8 rounded-xl shadow">
          <div className="flex justify-center">
            {instituteInfo?.logo ? (
              <img
                src={instituteInfo.logo}
                alt="Institution Logo"
                className="h-44 md:h-56 object-contain rounded-full border-4 border-gray-200 p-2"
              />
            ) : (
              <div className="h-44 w-44 rounded-full border flex items-center justify-center text-xs text-gray-500">
                No Logo
              </div>
            )}
          </div>

          <div className="text-justify">
            <h3 className="text-xl font-semibold text-[#0a3b68] mb-3">আমাদের সম্পর্কে</h3>
            <p className="text-gray-700 text-[15px] leading-relaxed whitespace-pre-line">
              {instituteInfo?.history?.trim() || FALLBACK.history}
            </p>
          </div>
        </div>
      )}



      {/* Mission */}
      {!loading && (
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 items-center gap-8 mt-10 bg-white p-8 rounded-xl shadow">
          <div className="text-justify order-2 md:order-1">
            <h4 className="text-xl font-semibold text-[#0a3b68] mb-3">প্রতিষ্ঠানের লক্ষ্য </h4>
            <p className="text-gray-700 text-[15px] leading-relaxed whitespace-pre-line">
              {instituteInfo?.mission?.trim() || FALLBACK.mission}
            </p>
          </div>
          <div className="flex justify-center order-1 md:order-2">
            <img
              src={missionImg}
              alt="Mission"
              className="h-44 md:h-56 w-auto object-contain rounded-full shadow-md border-2 border-gray-200 p-2"
            />
          </div>
        </div>
      )}

      {/* Objective */}
      {!loading && (
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 items-center gap-8 mt-10 bg-white p-8 rounded-xl shadow">
          <div className="flex justify-center">
            <img
              src={objectiveImg}
              alt="Objective"
              className="h-80 md:h-100 w-auto object-contain rounded-full shadow-md border-2 border-gray-200 p-2"
            />
          </div>
          <div className="text-justify">
            <h4 className="text-xl font-semibold text-[#0a3b68] mb-3">প্রতিষ্ঠানের উদ্দেশ্য </h4>
            <p className="text-gray-700 text-[15px] leading-relaxed whitespace-pre-line">
              {instituteInfo?.objective?.trim() || FALLBACK.objective}
            </p>
          </div>
        </div>
      )}


      
            {/* NEW: Students List big image */}
      {!loading && (
        <div className="w-full max-w-6xl mx-auto mt-10">
<h3 className="block w-fit mx-auto text-center text-xl md:text-2xl font-bold mb-4 bg-white px-4 py-2 rounded shadow">
  শিক্ষার্থীর তালিকা
</h3>

          {instituteInfo?.students_list ? (
            <div className="bg-white p-4 md:p-6 rounded-xl shadow">
              <img
                src={instituteInfo.students_list}
                alt="Students list"
                className="w-full max-h-[900px] object-contain rounded-lg border"
              />
            </div>
          ) : (
            <div className="bg-white p-6 rounded-xl shadow text-center text-gray-600">
              শিক্ষার্থীর তালিকা আপলোড করা হয়নি।
            </div>
          )}
        </div>
      )}


      {/* Stats */}
      {!loading && (
        <div className="mt-10 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div className="bg-white p-6 rounded-xl shadow">
            <h4 className="text-xl font-bold text-[#0a3b68]">{totalYears}+ বছর</h4>
            <p className="text-sm text-gray-600">শ্রেষ্ঠত্বের উত্তরাধিকার</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow">
            <h4 className="text-xl font-bold text-[#0a3b68]">{teacherCount}+</h4>
            <p className="text-sm text-gray-600">নিবেদিতপ্রাণ শিক্ষক</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow">
            <h4 className="text-xl font-bold text-[#0a3b68]">১০০%</h4>
            <p className="text-sm text-gray-600">মূল্যবোধের প্রতি অঙ্গীকার</p>
          </div>
        </div>
      )}
    </section>
  );
}
