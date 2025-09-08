import React, { useState, useEffect, useMemo } from "react";
import api from "../api/axios";
import {
  FaEdit,
  FaTrash,
  FaPlus,
  FaTimes,
  FaTachometerAlt,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import InputField from "../components/InputField";
import DetailRow from "../components/DetailRow";

const ManageCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [currentCategory, setCurrentCategory] = useState(null);
  const [filters, setFilters] = useState({ search: "" });
  const [formData, setFormData] = useState({
    name_en: "",
    name_ar: "",
    image: null,
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get("/categories");
      setCategories(res.data);
    } catch (err) {
      setError(err.message || "Failed to fetch categories");
    } finally {
      setLoading(false);
    }
  };


  const openModal = (category = null) => {
    setCurrentCategory(category);
    if (category) {
      setFormData({
        name_en: category.name_en,
        name_ar: category.name_ar,
        image: category.image,
      });
    } else {
      setFormData({ name_en: "", name_ar: "", image: null });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentCategory(null);
  };

  const handleChange = (e) => {
    if (e.target.name === "image") {
      setFormData({ ...formData, image: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formPayload = new FormData();
    formPayload.append("name_en", formData.name_en);
    formPayload.append("name_ar", formData.name_ar);

    if (formData.image instanceof File) {
      formPayload.append("image", formData.image);
    }

    try {
      if (currentCategory) {
        await api.post(
          `/categories/${currentCategory.id}?_method=PUT`,
          formPayload,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        );
      } else {
        await api.post("/categories", formPayload, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      closeModal();
      await fetchCategories();
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const openDeleteModal = (category) => {
    setDeleteTarget(category);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setLoading(true);
    try {
      await api.delete(`/categories/${deleteTarget.id}`);
      setIsDeleteModalOpen(false);
      setDeleteTarget(null);
      await fetchCategories();
    } catch (err) {
      console.error(err);
      alert("Failed to delete category");
    } finally {
      setLoading(false);
    }
  };

    const norm = (v) => (v ?? "").toString().toLowerCase().trim();
    const handleFilterChange = (e) => {
      setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };
    const clearFilters = () => setFilters({ search: "" });

    const filteredCategories = useMemo(() => {
      const q = norm(filters.search);
      return categories.filter(
        (cat) => norm(cat.name_en).includes(q) || norm(cat.name_ar).includes(q)
      );
    }, [categories, filters]);


  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center text-xl text-gray-700 dark:text-gray-300">
          <FaTachometerAlt className="animate-spin text-4xl text-gray-500 mb-4 mx-auto" />
          <p>Loading</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100 dark:bg-gray-900 text-red-500">
        <p className="text-xl">{error}</p>
      </div>
    );
  }

  return (
    <div className=" lg:p-12 bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 min-h-screen">
      {/* Header */}
      <div className="flex justify-between gap-1 items-center mb-8">
        <h1 className="text-2xl sm:text-3xl lg:text-5xl font-extrabold text-gray-800 dark:text-white">
          Manage Categories
        </h1>
        <button
          onClick={() => openModal()}
          className="bg-yellow-500 text-white py-2 px-4 sm:px-6 rounded-full shadow-lg hover:bg-indigo-700 cursor-pointer transition-colors duration-300 flex items-center text-sm sm:text-base"
        >
          <FaPlus className="mr-2" />
          Add New Category
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          name="search"
          value={filters.search}
          onChange={handleFilterChange}
          placeholder="Search by English or Arabic name..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
        <button
          onClick={clearFilters}
          className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-100"
        >
          Clear
        </button>
      </div>

      <div className="grid md:hidden grid-cols-1 gap-6 mb-8">
        {filteredCategories.map((cat) => (
          <div
            key={cat.id}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden transition-transform transform hover:scale-[1.02]"
          >
            {/* صورة واسم الوجبة */}
            <div className="flex items-center gap-4 p-4">
              <img
                src={cat.image}
                className="w-20 h-20 rounded-xl object-cover shadow-md"
              />
              <div className="flex-1">
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {cat.name_en}
                </p>
              </div>
            </div>

            {/* تفاصيل */}
            <div className="px-4 pb-4">
              <DetailRow label="English name" value={cat.name_en} />
              <DetailRow label="Arabic name" value={cat.name_ar} />
            </div>

            {/* أزرار */}
            <div className="flex justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => openModal(cat)}
                className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-indigo-100 dark:hover:bg-indigo-500 hover:text-indigo-600 dark:hover:text-white transition-colors duration-200"
              >
                <FaEdit className="text-lg" />
              </button>
              <button
                onClick={() => openDeleteModal(cat)}
                className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-red-100 dark:hover:bg-red-500 hover:text-red-600 dark:hover:text-white transition-colors duration-200"
              >
                <FaTrash className="text-lg" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      {filteredCategories.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          No categories match your filters
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden hidden md:block">
          <table className="min-w-full text-center divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700 text-center text-gray-500 text-xs font-bold  dark:text-gray-400 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3">Image</th>
                <th className="px-6 py-3">English Name</th>
                <th className="px-6 py-3">Arabic Name</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700 text-center">
              {filteredCategories.map((cat) => (
                <tr key={cat.id}>
                  <td className="px-6 py-4">
                    <img
                      src={cat.image}
                      alt={cat.name_en}
                      className="w-12 h-12 rounded-full object-cover mx-auto"
                    />
                  </td>
                  <td className="px-6 py-4">{cat.name_en}</td>
                  <td className="px-6 py-4">{cat.name_ar}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => openModal(cat)}
                      className="text-indigo-600 hover:text-indigo-800 transition-colors duration-200 mr-4 cursor-pointer"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => openDeleteModal(cat)}
                      className="text-gray-400 hover:text-red-600 transition-colors duration-200 cursor-pointer"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal - Add/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 w-full max-w-lg shadow-lg">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">
                {currentCategory ? "Edit Category" : "Add Category"}
              </h2>
              <button onClick={closeModal}>
                <FaTimes className="text-xl cursor-pointer" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <InputField
                label="English Name"
                name="name_en"
                value={formData.name_en}
                onChange={handleChange}
                required
              />
              <InputField
                label="Arabic Name"
                name="name_ar"
                value={formData.name_ar}
                onChange={handleChange}
                required
              />
              <div>
                <label className="block mb-1">Image</label>
                <input
                  type="file"
                  name="image"
                  accept="image/png, image/jpeg"
                  onChange={handleChange}
                  className="w-full p-3 border rounded-lg"
                />
              </div>

              <div className="flex flex-col-reverse mt-6 sm:flex-row justify-end gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full sm:w-auto px-5 sm:px-6 py-2.5 sm:py-3 text-gray-800 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-yellow-500 hover:bg-indigo-700 text-gray-800  hover:text-white px-4 py-2 rounded-lg cursor-pointer"
                >
                  {currentCategory ? "Save Changes" : "Add Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDeleteModalOpen && (
        <AnimatePresence>
          <motion.div
            key="overlay"
            className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              key="modal"
              className="bg-white dark:bg-gray-800 rounded-3xl p-6 w-full max-w-sm shadow-lg"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <h2 className="text-lg font-bold mb-4 text-red-600">
                Confirm Deletion
              </h2>
              <p className="mb-6">
                Are you sure you want to delete{" "}
                <span className="font-semibold">{deleteTarget?.name_en}</span>?
                This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="w-full sm:w-auto px-5 sm:px-6 py-2.5 sm:py-3 text-gray-800 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDelete}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg cursor-pointer"
                >
                  Confirm Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};

export default ManageCategories;