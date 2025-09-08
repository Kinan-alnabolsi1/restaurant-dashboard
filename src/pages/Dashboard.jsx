import React, { useState, useEffect } from "react";
import api from "../api/axios";
import {
  FaUtensils,
  FaFolder,
  FaCalendarAlt,
  FaTachometerAlt,
} from "react-icons/fa";

const Dashboard = () => {
  const [mealsCount, setMealsCount] = useState(0);
  const [categoriesCount, setCategoriesCount] = useState(0);
  const [latestMeals, setLatestMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [mealsResponse, categoriesResponse] = await Promise.all([
          api.get("/meals"),
          api.get("/categories"),
        ]);

        setMealsCount(mealsResponse.data.length);
        setCategoriesCount(categoriesResponse.data.length);

        const sortedMeals = mealsResponse.data.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        setLatestMeals(sortedMeals.slice(0, 5));
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
        setError("Failed to fetch dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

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
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-900 text-red-500">
        <p className="text-xl">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 lg:p-12 text-gray-900 dark:text-gray-100">
      <h1 className="text-2xl sm:text-3xl lg:text-5xl font-extrabold text-gray-900 dark:text-white mb-8 border-b-2 border-gray-200 dark:border-gray-700 pb-4">
        Dashboard
      </h1>

      {/* قسم البطاقات بتصميم Minimalist */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
        {/* بطاقة عدد الوجبات */}
        <div className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-2xl shadow-md p-6 transform transition-all duration-300 hover:scale-105 hover:shadow-lg">
          <div>
            <p className="text-4xl font-bold text-gray-900 dark:text-white">
              {mealsCount}
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 mt-1">
              Total Meals
            </p>
          </div>
          <FaUtensils className="text-5xl text-gray-400 dark:text-gray-500" />
        </div>

        {/* بطاقة عدد الأقسام */}
        <div className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-2xl shadow-md p-6 transform transition-all duration-300 hover:scale-105 hover:shadow-lg">
          <div>
            <p className="text-4xl font-bold text-gray-900 dark:text-white">
              {categoriesCount}
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 mt-1">
              Totla Categories
            </p>
          </div>
          <FaFolder className="text-5xl text-gray-400 dark:text-gray-500" />
        </div>

        {/* بطاقة أحدث الإضافات */}
        <div className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-2xl shadow-md p-6 transform transition-all duration-300 hover:scale-105 hover:shadow-lg">
          <div>
            <p className="text-4xl font-bold text-gray-900 dark:text-white">
              {latestMeals.length}
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 mt-1">
              Latest additions
            </p>
          </div>
          <FaCalendarAlt className="text-5xl text-gray-400 dark:text-gray-500" />
        </div>
      </div>

      {/* قسم أحدث الوجبات المضافة */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          Latest Meals Added
        </h2>
        <div className="space-y-6">
          {latestMeals.length > 0 ? (
            latestMeals.map((meal) => (
              <div
                key={meal.id}
                className="sm:flex items-center space-x-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-200"
              >
                <img
                  src={meal.image}
                  alt={meal.name_en}
                  className="w-16 h-16 object-cover rounded-full shadow-md"
                />
                <div className="flex-1">
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">
                    {meal.name_en}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    تمت الإضافة في:{" "}
                    {new Date(meal.created_at).toLocaleDateString()}
                  </p>
                </div>
                {/* يمكنك إضافة المزيد من الأيقونات أو الأزرار هنا */}
              </div>
            ))
          ) : (
            <p className="text-center text-lg text-gray-500 dark:text-gray-400 p-4">
              There are no newly added meals.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;