import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import { deleteProduct } from "../api";
import type { Product, PaginationInfo } from "../types";

interface Props {
    products: Product[];
    pagination: PaginationInfo;
    currentPage: number;
    onPageChange: (page: number) => void;
    isLoading: boolean;
}

export default function ProductList({
    products,
    pagination,
    currentPage,
    onPageChange,
    isLoading,
}: Props) {
    const queryClient = useQueryClient();

    const deleteMutation = useMutation({
        mutationFn: deleteProduct,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["products"] });
            Swal.fire({
                icon: "success",
                title: "Deleted",
                text: "Product deleted successfully.",
                timer: 1500,
                showConfirmButton: false,
            });
        },
        onError: () => {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: "Failed to delete the product. Please try again.",
            });
        },
    });

    async function handleDelete(product: Product) {
        const result = await Swal.fire({
            title: "Delete Product?",
            text: `Are you sure you want to delete "${product.name}"? This action cannot be undone.`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#6b7280",
            confirmButtonText: "Yes, delete it",
        });

        if (result.isConfirmed) {
            deleteMutation.mutate(product.id);
        }
    }

    function formatDate(dateStr: string) {
        return new Date(dateStr).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-16 text-gray-400 text-sm">
                Loading products...
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <div className="flex items-center justify-center py-16 text-gray-400 text-sm">
                No products found.
            </div>
        );
    }

    return (
        <div>
            {/* Table */}
            <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-600 uppercase text-xs tracking-wide">
                        <tr>
                            <th className="px-4 py-3 w-12">#</th>
                            <th className="px-4 py-3">Name</th>
                            <th className="px-4 py-3">Categories</th>
                            <th className="px-4 py-3">Quantity</th>
                            <th className="px-4 py-3">Added On</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {products.map((product, index) => (
                            <tr key={product.id} className="bg-white hover:bg-gray-50 transition-colors">
                                {/* Sr. No. */}
                                <td className="px-4 py-3 text-gray-400 text-sm">
                                    {(currentPage - 1) * pagination.limit + index + 1}
                                </td>

                                {/* Name */}
                                <td className="px-4 py-3 font-medium text-gray-800">{product.name}</td>

                                {/* Categories as tags */}
                                <td className="px-4 py-3">
                                    <div className="flex flex-wrap gap-1">
                                        {product.categories.map((cat) => (
                                            <span
                                                key={cat.id}
                                                className="inline-block bg-blue-100 text-blue-700 text-xs font-medium px-2 py-0.5 rounded-full"
                                            >
                                                {cat.name}
                                            </span>
                                        ))}
                                    </div>
                                </td>

                                {/* Quantity */}
                                <td className="px-4 py-3 text-gray-600">{product.quantity}</td>

                                {/* Date Added */}
                                <td className="px-4 py-3 text-gray-500">{formatDate(product.createdAt)}</td>

                                {/* Delete */}
                                <td className="px-4 py-3 text-right">
                                    <button
                                        onClick={() => handleDelete(product)}
                                        disabled={deleteMutation.isPending}
                                        title="Delete product"
                                        className="text-red-500 hover:text-red-700 disabled:opacity-50 transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                    <p className="text-sm text-gray-500">
                        Showing {(currentPage - 1) * pagination.limit + 1}–
                        {Math.min(currentPage * pagination.limit, pagination.total)} of {pagination.total} products
                    </p>

                    <div className="flex items-center gap-1">
                        {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
                            <button
                                key={page}
                                onClick={() => onPageChange(page)}
                                className={`w-8 h-8 rounded-md text-sm font-medium transition-colors ${page === currentPage
                                        ? "bg-blue-600 text-white"
                                        : "text-gray-600 hover:bg-gray-100"
                                    }`}
                            >
                                {page}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
