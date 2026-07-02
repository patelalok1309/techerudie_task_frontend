import { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Package } from "lucide-react";
import ProductForm from "./components/ProductForm";
import ProductFilters from "./components/ProductFilters";
import ProductList from "./components/ProductList";
import { fetchProducts } from "./api";

const ITEMS_PER_PAGE = 10;

export default function App() {
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
    const [currentPage, setCurrentPage] = useState(1);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
            setCurrentPage(1); // Reset to page 1 on new search
        }, 400);
        return () => clearTimeout(timer);
    }, [search]);

    // Reset to page 1 when category filter changes
    const handleCategoryChange = useCallback((ids: string[]) => {
        setSelectedCategoryIds(ids);
        setCurrentPage(1);
    }, []);

    const { data, isLoading } = useQuery({
        queryKey: ["products", debouncedSearch, selectedCategoryIds, currentPage],
        queryFn: () =>
            fetchProducts({
                page: currentPage,
                limit: ITEMS_PER_PAGE,
                search: debouncedSearch,
                categoryIds: selectedCategoryIds,
            }),
        placeholderData: (prev) => prev, // Keep previous data visible while loading new page
    });

    const products = data?.data ?? [];
    const pagination = data?.pagination ?? {
        total: 0,
        page: 1,
        limit: ITEMS_PER_PAGE,
        totalPages: 0,
    };

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center gap-3">
                    <Package size={24} className="text-blue-600" />
                    <h1 className="text-xl font-bold text-gray-800">Product Inventory</h1>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: Add Product Form */}
                <div className="lg:col-span-1">
                    <ProductForm />
                </div>

                {/* Right: Filters + Product List */}
                <div className="lg:col-span-2">
                    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                        <h2 className="text-xl font-semibold text-gray-800 mb-5">Products</h2>

                        <ProductFilters
                            search={search}
                            onSearchChange={setSearch}
                            selectedCategoryIds={selectedCategoryIds}
                            onCategoryChange={handleCategoryChange}
                        />

                        <ProductList
                            products={products}
                            pagination={pagination}
                            currentPage={currentPage}
                            onPageChange={setCurrentPage}
                            isLoading={isLoading}
                        />
                    </div>
                </div>
            </main>
        </div>
    );
}
