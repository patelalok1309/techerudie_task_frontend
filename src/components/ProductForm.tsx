import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { createProduct, fetchCategories } from "../api";
import { createProductSchema, type CreateProductFormData } from "../schemas/product.schema";
import axios from "axios";

export default function ProductForm() {
    const queryClient = useQueryClient();

    // Load categories for the multi-select
    const { data: categoriesData } = useQuery({
        queryKey: ["categories"],
        queryFn: fetchCategories,
    });

    const categories = categoriesData?.data ?? [];

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<CreateProductFormData>({
        resolver: zodResolver(createProductSchema),
        defaultValues: { name: "", description: "", quantity: 0, categoryIds: [] },
    });

    const mutation = useMutation({
        mutationFn: createProduct,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["products"] });
            reset();
            Swal.fire({
                icon: "success",
                title: "Product Added",
                text: "The product was added successfully.",
                timer: 2000,
                showConfirmButton: false,
            });
        },
        onError: (error) => {
            // Extract error messages from the backend response
            let messages = "An unexpected error occurred.";
            if (axios.isAxiosError(error) && error.response?.data?.errors) {
                messages = (error.response.data.errors as string[]).join("\n");
            }
            Swal.fire({
                icon: "error",
                title: "Error",
                text: messages,
            });
        },
    });

    function onSubmit(data: CreateProductFormData) {
        mutation.mutate(data);
    }

    return (
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-gray-800 mb-5">Add New Product</h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Name */}
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                        Product Name <span className="text-red-500">*</span>
                    </label>
                    <input
                        id="name"
                        type="text"
                        {...register("name")}
                        placeholder="Enter product name"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {errors.name && (
                        <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
                    )}
                </div>

                {/* Description */}
                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                        Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        id="description"
                        rows={3}
                        {...register("description")}
                        placeholder="Enter product description"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                    {errors.description && (
                        <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>
                    )}
                </div>

                {/* Quantity */}
                <div>
                    <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1">
                        Quantity <span className="text-red-500">*</span>
                    </label>
                    <input
                        id="quantity"
                        type="number"
                        min={0}
                        {...register("quantity", { valueAsNumber: true })}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {errors.quantity && (
                        <p className="text-red-500 text-xs mt-1">{errors.quantity.message}</p>
                    )}
                </div>

                {/* Categories — multi-select using checkboxes */}
                <div>
                    <p className="block text-sm font-medium text-gray-700 mb-2">
                        Categories <span className="text-red-500">*</span>
                    </p>
                    <Controller
                        name="categoryIds"
                        control={control}
                        render={({ field }) => (
                            <div className="border border-gray-300 rounded-md p-3 grid grid-cols-2 gap-2 max-h-44 overflow-y-auto">
                                {categories.map((cat) => (
                                    <label key={cat.id} className="flex items-center gap-2 text-sm cursor-pointer">
                                        <input
                                            type="checkbox"
                                            value={cat.id}
                                            checked={field.value.includes(cat.id)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    field.onChange([...field.value, cat.id]);
                                                } else {
                                                    field.onChange(field.value.filter((id: string) => id !== cat.id));
                                                }
                                            }}
                                            className="accent-blue-600"
                                        />
                                        {cat.name}
                                    </label>
                                ))}
                            </div>
                        )}
                    />
                    {errors.categoryIds && (
                        <p className="text-red-500 text-xs mt-1">{errors.categoryIds.message}</p>
                    )}
                </div>

                {/* Submit */}
                <button
                    type="submit"
                    disabled={mutation.isPending}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-2 px-4 rounded-md text-sm transition-colors"
                >
                    {mutation.isPending ? "Adding..." : "Add Product"}
                </button>
            </form>
        </div>
    );
}
