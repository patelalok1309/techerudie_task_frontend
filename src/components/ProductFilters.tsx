import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { fetchCategories } from "../api";

interface Props {
    search: string;
    onSearchChange: (value: string) => void;
    selectedCategoryIds: string[];
    onCategoryChange: (ids: string[]) => void;
}

export default function ProductFilters({
    search,
    onSearchChange,
    selectedCategoryIds,
    onCategoryChange,
}: Props) {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const { data: categoriesData } = useQuery({
        queryKey: ["categories"],
        queryFn: fetchCategories,
    });

    const categories = categoriesData?.data ?? [];

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    function toggleCategory(id: string) {
        if (selectedCategoryIds.includes(id)) {
            onCategoryChange(selectedCategoryIds.filter((c) => c !== id));
        } else {
            onCategoryChange([...selectedCategoryIds, id]);
        }
    }

    function clearCategories() {
        onCategoryChange([]);
    }

    const selectedNames = categories
        .filter((c) => selectedCategoryIds.includes(c.id))
        .map((c) => c.name)
        .join(", ");

    return (
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
            {/* Search Input */}
            <div className="flex-1">
                <input
                    id="search-input"
                    type="text"
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search by product name..."
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            {/* Category Multi-Select Dropdown */}
            <div className="relative sm:w-64" ref={dropdownRef}>
                <button
                    id="category-filter-btn"
                    type="button"
                    onClick={() => setDropdownOpen((prev) => !prev)}
                    className="w-full flex items-center justify-between border border-gray-300 rounded-md px-3 py-2 text-sm bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <span className="truncate text-gray-600">
                        {selectedCategoryIds.length === 0
                            ? "Filter by category"
                            : selectedNames}
                    </span>
                    <ChevronDown size={16} className="text-gray-400 shrink-0 ml-2" />
                </button>

                {dropdownOpen && (
                    <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-md shadow-md max-h-56 overflow-y-auto">
                        {categories.map((cat) => (
                            <label
                                key={cat.id}
                                className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 cursor-pointer"
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedCategoryIds.includes(cat.id)}
                                    onChange={() => toggleCategory(cat.id)}
                                    className="accent-blue-600"
                                />
                                {cat.name}
                            </label>
                        ))}

                        {selectedCategoryIds.length > 0 && (
                            <div className="px-3 py-2 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={clearCategories}
                                    className="text-xs text-red-500 hover:text-red-700"
                                >
                                    Clear selection
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
