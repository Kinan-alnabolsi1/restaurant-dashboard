import React, { useState, useEffect, useMemo } from "react";
import api from "../api/axios";
import {
  FaEdit,
  FaTrash,
  FaPlus,
  FaTimes,
  FaTachometerAlt,
} from "react-icons/fa";
import DetailRow from "../components/DetailRow";
import InputField from "../components/InputField";

const ManageMeals = () => {
  const [meals, setMeals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentMeal, setCurrentMeal] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Filters state
  const [filters, setFilters] = useState({ search: "", category: "" });

  const [formData, setFormData] = useState({
    name_en: "",
    name_ar: "",
    description_en: "",
    description_ar: "",
    price: "",
    category_id: "",
    image: null,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [mealsResponse, categoriesResponse] = await Promise.all([
        api.get("/meals"),
        api.get("/categories"),
      ]);
      setMeals(mealsResponse.data);
      setCategories(categoriesResponse.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to fetch data.");
    } finally {
      setLoading(false);
    }
  };

  const openModal = (meal = null) => {
    setError(null);
    setCurrentMeal(meal);
    if (meal) {
      setFormData({
        name_en: meal.name_en || "",
        name_ar: meal.name_ar || "",
        description_en: meal.description_en || "",
        description_ar: meal.description_ar || "",
        price: meal.price ?? "",
        category_id: meal.category_id ?? meal.category?.id ?? "",
        image: meal.image || null,
      });
      // Safe log
      console.log(meal?.image, "image");
    } else {
      setFormData({
        name_en: "",
        name_ar: "",
        description_en: "",
        description_ar: "",
        price: "",
        category_id: "",
        image: null,
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentMeal(null);
    setError(null);
  };

  const handleChange = (e) => {
    if (e.target.name === "image") {
      const file = e.target.files?.[0];
      if (file) setFormData({ ...formData, image: file });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError(null);

    const formPayload = new FormData();
    formPayload.append("name_en", formData.name_en);
    formPayload.append("name_ar", formData.name_ar);
    formPayload.append("description_en", formData.description_en);
    formPayload.append("description_ar", formData.description_ar);
    formPayload.append("price", formData.price);
    formPayload.append("category_id", formData.category_id);
    if (formData.image instanceof File) {
      formPayload.append("image", formData.image);
    }

    setLoading(true);
    try {
      if (currentMeal) {
        await api.post(`/meals/${currentMeal.id}?_method=PUT`, formPayload, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await api.post("/meals", formPayload, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      await fetchData();
      closeModal();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to save meal.");
    } finally {
      setLoading(false);
    }
  };

  const openDeleteModal = (meal) => {
    setError(null);
    setDeleteTarget(meal);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/meals/${deleteTarget.id}`);
      setIsDeleteModalOpen(false);
      setDeleteTarget(null);
      await fetchData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to delete meal.");
    } finally {
      setLoading(false);
    }
  };

  // ---------- Filters logic ----------
  const norm = (v) => (v ?? "").toString().toLowerCase().trim();

  const handleFilterChange = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const clearFilters = () => setFilters({ search: "", category: "" });

  const filteredMeals = useMemo(() => {
    const q = norm(filters.search);
    const cat = filters.category; // keep as string

    return meals.filter((meal) => {
      const inName =
        norm(meal?.name_en).includes(q) || norm(meal?.name_ar).includes(q);

      // Compare as strings to avoid number/string mismatches
      const mealCatId = String(meal?.category_id ?? meal?.category?.id ?? "");
      const catOk = !cat || mealCatId === String(cat);

      return inName && catOk;
    });
  }, [meals, filters]);
  // -----------------------------------

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center text-xl text-gray-700 dark:text-gray-300">
          <FaTachometerAlt className="animate-spin text-4xl text-gray-500 mb-4 mx-auto" />
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="lg:p-12 bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 min-h-screen">
      <div className="flex justify-between gap-1 items-center mb-6">
        <h1 className="text-2xl sm:text-3xl lg:text-5xl font-extrabold text-gray-800 dark:text-white">
          Manage Meals
        </h1>
        <button
          onClick={() => openModal()}
          className="bg-yellow-500 text-white py-2 px-4 sm:px-6 rounded-full shadow-lg hover:bg-indigo-700 cursor-pointer transition-colors duration-300 flex items-center text-sm sm:text-base"
        >
          <FaPlus className="mr-2" />
          Add New Meal
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <input
          type="text"
          name="search"
          placeholder="Search by English or Arabic name..."
          value={filters.search}
          onChange={handleFilterChange}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
        <select
          name="category"
          value={filters.category}
          onChange={handleFilterChange}
          className="px-4 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name_en}
            </option>
          ))}
        </select>
        <button
          onClick={clearFilters}
          className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-100"
        >
          Clear
        </button>
      </div>

      {/* Mobile cards */}
      <div className="grid md:hidden grid-cols-1 gap-6 mb-8">
        {filteredMeals.map((meal) => (
          <div
            key={meal.id}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden transition-transform transform hover:scale-[1.02]"
          >
            <div className="flex items-center gap-4 p-4">
              <img
                src={meal.image}
                alt={meal.name_en}
                className="w-20 h-20 rounded-xl object-cover shadow-md"
              />
              <div className="flex-1">
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {meal.name_en}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {meal.name_ar}
                </p>
              </div>
            </div>

            <div className="px-4 pb-4 border-t border-gray-200 dark:border-gray-700">
              <DetailRow label="English name" value={meal.name_en} />
              <DetailRow label="Arabic name" value={meal.name_ar} />
              <DetailRow
                label="English description"
                value={meal.description_en}
              />
              <DetailRow
                label="Arabic description"
                value={meal.description_ar}
              />
              <DetailRow label="Category" value={meal.category?.name_en} />
              <DetailRow label="Price" value={`${meal.price} s.p`} />
            </div>

            <div className="flex justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => openModal(meal)}
                className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-indigo-100 dark:hover:bg-indigo-500 hover:text-indigo-600 dark:hover:text-white transition-colors duration-200"
              >
                <FaEdit className="text-lg" />
              </button>
              <button
                onClick={() => openDeleteModal(meal)}
                className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-red-100 dark:hover:bg-red-500 hover:text-red-600 dark:hover:text-white transition-colors duration-200"
              >
                <FaTrash className="text-lg" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      {meals.length === 0 ? (
        <div className="hidden md:block text-center py-12 text-gray-500 dark:text-gray-400">
          There are no meals added yet
        </div>
      ) : filteredMeals.length === 0 ? (
        <div className="hidden md:block text-center py-12 text-gray-500 dark:text-gray-400">
          No meals match your filters
        </div>
      ) : (
        <div className="hidden md:block bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
          <div className="overflow-x-auto">
            <table className="min-w-full text-right divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700 text-center text-gray-500 text-xs font-bold  dark:text-gray-400 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3">Image</th>
                  <th className="px-2 py-3">English Name</th>
                  <th className="px-4 py-3">Arabic Name</th>
                  <th className="px-6 py-3">English Description</th>
                  <th className="px-6 py-3">Arabic Description</th>
                  <th className="px-6 py-3">Price</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700 text-center">
                {filteredMeals.map((meal) => (
                  <tr key={meal.id} className="transition-colors duration-200">
                    <td className="px-4 py-4 whitespace-nowrap">
                      <img
                        src={meal.image}
                        alt={meal.name_en}
                        className="w-12 h-12 rounded-full object-cover shadow-md mx-auto"
                      />
                    </td>
                    <td className="px-6 whitespace-nowrap font-semibold text-gray-900 dark:text-white">
                      {meal.name_en}
                    </td>
                    <td className="px-6 whitespace-nowrap font-semibold text-gray-900 dark:text-white">
                      {meal.name_ar}
                    </td>
                    <td className="px-6  text-sm text-gray-500 dark:text-gray-400 max-w-xs overflow-hidden truncate">
                      {meal.description_en}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 max-w-xs overflow-hidden truncate">
                      {meal.description_ar}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-white">
                      {meal.price}
                      <span className="text-gray-500 dark:text-gray-400">
                        {" "}
                        s.p
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      <span className="inline-block bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-xs px-2 rounded-full font-medium">
                        {meal.category?.name_en}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                      <button
                        onClick={() => openModal(meal)}
                        className="text-indigo-600 hover:text-indigo-800 transition-colors duration-200 mr-4 cursor-pointer"
                      >
                        <FaEdit className="text-lg" />
                      </button>
                      <button
                        onClick={() => openDeleteModal(meal)}
                        className="text-gray-400 hover:text-red-600 transition-colors duration-200 cursor-pointer"
                      >
                        <FaTrash className="text-lg" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal - Add/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-2 sm:p-4 z-50">
          <div
            className="bg-white dark:bg-gray-800 rounded-none sm:rounded-3xl shadow-2xl 
      w-full h-full sm:h-auto sm:w-full sm:max-w-lg lg:max-w-2xl 
      p-4 sm:p-6 lg:p-8 overflow-y-auto transform scale-100 transition-transform duration-300"
          >
            <div className="flex justify-between items-center mb-4 sm:mb-6 border-b border-gray-200 dark:border-gray-700 pb-2 sm:pb-3">
              <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">
                {currentMeal ? "Edit Meal" : "Add New Meal"}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                <FaTimes className="text-xl sm:text-2xl" />
              </button>
            </div>

            {error && (
              <div className="mb-2 p-2 bg-red-100 dark:bg-red-800 text-red-700 dark:text-red-200 rounded">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4 sm:space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <InputField
                  label="English Name"
                  name="name_en"
                  value={formData.name_en}
                  onChange={handleChange}
                />
                <InputField
                  label="Arabic Name"
                  name="name_ar"
                  value={formData.name_ar}
                  onChange={handleChange}
                />
              </div>

              <InputField
                label="English Description"
                name="description_en"
                value={formData.description_en}
                onChange={handleChange}
              />
              <InputField
                label="Arabic Description"
                name="description_ar"
                value={formData.description_ar}
                onChange={handleChange}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <InputField
                  type="number"
                  label="Price"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Category
                  </label>
                  <select
                    name="category_id"
                    value={formData.category_id}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg 
              bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white 
              focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="">Select a category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name_en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Image
                </label>
                <input
                  type="file"
                  name="image"
                  accept="image/png, image/jpeg, image/jpg"
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg 
      bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white 
      focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                {formData.image && (
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                    Current file:{" "}
                    {typeof formData.image === "string"
                      ? formData.image.split("/").pop()
                      : formData.image.name}
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2 sm:pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full sm:w-auto px-5 sm:px-6 py-2.5 sm:py-3 text-gray-800 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button className="w-full sm:w-auto px-5 sm:px-6 py-2.5 hover:text-white text-gray-800 bg-yellow-500 rounded-lg shadow-md hover:bg-indigo-700 transition-colors cursor-pointer">
                  {currentMeal ? "Save Changes" : "Add Meal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 w-full max-w-sm shadow-lg">
            <h2 className="text-lg font-bold mb-4 text-red-600">
              Confirm Deletion
            </h2>
            {error && (
              <div className="mb-2 p-2 bg-red-100 dark:bg-red-800 text-red-700 dark:text-red-200 rounded">
                {error}
              </div>
            )}
            <p className="mb-6">
              Are you sure you want to delete{" "}
              <span className="font-semibold">{deleteTarget?.name_en}</span>?
              This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="w-full sm:w-auto px-5 sm:px-6 py-2.5 sm:py-3 text-gray-800 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="bg-red-600 text-white px-4 py-2 rounded-lg"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageMeals;