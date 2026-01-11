import React from "react";

export default function Academic() {
  const programs = [
    "✅ এইচএসসি বিজ্ঞান",
    "✅ এইচএসসি মানবিক",
    "✅ এইচএসসি ব্যবসায় শিক্ষা",
  ];

  const departments = [
    "✅ বিজ্ঞান বিভাগ",
    "✅ মানবিক বিভাগ",
    "✅ ব্যবসায় শিক্ষা বিভাগ",
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 min-h-screen">
      <h1 className="text-3xl sm:text-4xl font-bold text-[#0a3b68] mb-10 text-center border-b-4 border-[#0a3b68] inline-block">
        🎓 একাডেমিক তথ্য
      </h1>

      <div className="grid gap-8 md:grid-cols-2">

        {/* Programs Box */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6 hover:shadow-xl transition duration-300">
          <h2 className="text-2xl font-semibold text-[#0a3b68] mb-4 text-center border-b border-[#0a3b68] pb-2">
            📚 প্রদত্ত প্রোগ্রামসমূহ
          </h2>
          <ul className="space-y-3 text-gray-800 text-lg">
            {programs.map((program, idx) => (
              <li key={idx} className="flex items-start">
                <span className="text-[#0a3b68] mr-2">✔️</span>
                <span>{program.replace("✅ ", "")}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Departments Box */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6 hover:shadow-xl transition duration-300">
          <h2 className="text-2xl font-semibold text-[#0a3b68] mb-4 text-center border-b border-[#0a3b68] pb-2">
            🏛️ বিভাগসমূহ
          </h2>
          <ul className="space-y-3 text-gray-800 text-lg">
            {departments.map((dept, idx) => (
              <li key={idx} className="flex items-start">
                <span className="text-[#0a3b68] mr-2">✔️</span>
                <span>{dept.replace("✅ ", "")}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
