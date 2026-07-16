import React from "react";

export default function CategoryBadge({ label }) {
  return (
    <span className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200">
      {label}
    </span>
  );
}
