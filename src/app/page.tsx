'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Recipe } from '@/types';
import { recipesAPI } from '@/lib/api';
import { RecipeCard } from '@/components/RecipeCard';
import { LoadingGrid } from '@/components/Loading';
import { ErrorMessage } from '@/components/ErrorMessage';
import { Button } from '@/components/ui';
import { Search, TrendingUp, Clock, Users } from 'lucide-react';

export default function Home() {
  const [popularRecipes, setPopularRecipes] = useState<Recipe[]>([]);
  const [recentRecipes, setRecentRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch popular recipes
        const popularData = await recipesAPI.getPopularRecipes(6);
        setPopularRecipes(popularData.recipes);

        // Fetch recent recipes
        const recentData = await recipesAPI.getRecipes({ 
          sortBy: 'createdAt', 
          sortOrder: 'desc', 
          limit: 6 
        });
        setRecentRecipes(recentData.recipes);
      } catch (err: unknown) {
        console.error('Error fetching data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load recipes');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleRetry = () => {
    window.location.reload();
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <ErrorMessage 
            message={error} 
            onRetry={handleRetry}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Discover & Share
              <span className="block text-yellow-300">Amazing Recipes</span>
            </h1>
            <p className="text-xl mb-8 text-blue-100 max-w-2xl mx-auto">
              Join our community of food lovers. Share your favorite recipes, 
              discover new dishes, and connect with fellow cooking enthusiasts.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/recipes">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 px-8">
                  <Search className="w-5 h-5 mr-2" />
                  Explore Recipes
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-blue-600 px-8">
                  Join Community
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center">
              <div className="bg-blue-100 p-3 rounded-full mb-4">
                <TrendingUp className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">1000+</h3>
              <p className="text-gray-600">Delicious Recipes</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-green-100 p-3 rounded-full mb-4">
                <Users className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">500+</h3>
              <p className="text-gray-600">Active Chefs</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-purple-100 p-3 rounded-full mb-4">
                <Clock className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">24/7</h3>
              <p className="text-gray-600">New Content</p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Recipes Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Popular Recipes</h2>
              <p className="text-gray-600">Most loved recipes by our community</p>
            </div>
            <Link href="/recipes?sortBy=averageRating&sortOrder=desc">
              <Button variant="outline">View All</Button>
            </Link>
          </div>

          {isLoading ? (
            <LoadingGrid count={6} />
          ) : popularRecipes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {popularRecipes.map((recipe) => (
                <RecipeCard key={recipe._id} recipe={recipe} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">No popular recipes yet. Be the first to share!</p>
            </div>
          )}
        </div>
      </section>

      {/* Recent Recipes Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Latest Recipes</h2>
              <p className="text-gray-600">Fresh recipes from our talented chefs</p>
            </div>
            <Link href="/recipes">
              <Button variant="outline">View All</Button>
            </Link>
          </div>

          {isLoading ? (
            <LoadingGrid count={6} />
          ) : recentRecipes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentRecipes.map((recipe) => (
                <RecipeCard key={recipe._id} recipe={recipe} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">No recipes yet. Start sharing your favorite dishes!</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-indigo-600 to-purple-700 text-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold mb-4">Ready to Share Your Recipe?</h2>
          <p className="text-xl mb-8 text-indigo-100">
            Join thousands of home cooks sharing their favorite recipes with the world.
          </p>
          <Link href="/recipes/create">
            <Button size="lg" className="bg-white text-indigo-600 hover:bg-gray-100 px-8">
              Share Your Recipe
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
