'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { recipesAPI } from '@/lib/api';
import { Recipe } from '@/types';
import { RecipeCard } from '@/components/RecipeCard';
import { LoadingGrid } from '@/components/Loading';
import { ErrorMessage, EmptyState } from '@/components/ErrorMessage';
import { Button } from '@/components/ui';
import { Heart, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const FavoritesPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalRecipes: 0,
    hasNextPage: false,
    hasPrevPage: false
  });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    fetchFavoriteRecipes();
  }, [isAuthenticated, router]);

  const fetchFavoriteRecipes = async (page: number = 1) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await recipesAPI.getFavoriteRecipes(page, 12);
      setRecipes(data.recipes || []);
      setPagination(data.pagination);
      
      // Set all recipes as favorites since this is the favorites page
      const favoriteIds = new Set(data.recipes.map(recipe => recipe._id));
      setFavorites(favoriteIds);
    } catch (err) {
      console.error('Error fetching favorite recipes:', err);
      setError('Failed to load favorite recipes. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFavoriteToggle = async (recipeId: string) => {
    try {
      if (favorites.has(recipeId)) {
        await recipesAPI.removeFromFavorites(recipeId);
        setFavorites(prev => {
          const newSet = new Set(prev);
          newSet.delete(recipeId);
          return newSet;
        });
        // Remove from the list since it's no longer a favorite
        setRecipes(prev => prev.filter(recipe => recipe._id !== recipeId));
      } else {
        await recipesAPI.addToFavorites(recipeId);
        setFavorites(prev => new Set([...prev, recipeId]));
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handlePageChange = (page: number) => {
    fetchFavoriteRecipes(page);
  };

  if (!isAuthenticated) {
    return null; // Will redirect to login
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <ErrorMessage 
            message={error} 
            onRetry={() => fetchFavoriteRecipes()} 
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link 
            href="/" 
            className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
          <div className="flex items-center space-x-3 mb-4">
            <Heart className="w-8 h-8 text-red-500 fill-red-500" />
            <h1 className="text-3xl font-bold text-gray-900">My Favorite Recipes</h1>
          </div>
          <p className="text-gray-600">
            {pagination.totalRecipes > 0 
              ? `You have ${pagination.totalRecipes} favorite ${pagination.totalRecipes === 1 ? 'recipe' : 'recipes'}`
              : 'No favorite recipes yet'
            }
          </p>
        </div>

        {/* Content */}
        {isLoading ? (
          <LoadingGrid count={12} />
        ) : recipes.length > 0 ? (
          <>
            {/* Recipe Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {recipes.map((recipe) => (
                <RecipeCard
                  key={recipe._id}
                  recipe={recipe}
                  onFavoriteToggle={handleFavoriteToggle}
                  isFavorite={favorites.has(recipe._id)}
                />
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Showing {((pagination.currentPage - 1) * 12) + 1} to{' '}
                  {Math.min(pagination.currentPage * 12, pagination.totalRecipes)} of{' '}
                  {pagination.totalRecipes} favorites
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={!pagination.hasPrevPage}
                  >
                    Previous
                  </Button>
                  
                  {/* Page numbers */}
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    const page = Math.max(1, pagination.currentPage - 2) + i;
                    if (page <= pagination.totalPages) {
                      return (
                        <Button
                          key={page}
                          variant={page === pagination.currentPage ? 'primary' : 'outline'}
                          size="sm"
                          onClick={() => handlePageChange(page)}
                        >
                          {page}
                        </Button>
                      );
                    }
                    return null;
                  })}
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={!pagination.hasNextPage}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <EmptyState
            title="No favorite recipes yet"
            description="Start exploring recipes and add them to your favorites to see them here."
            action={{
              label: "Discover Recipes",
              onClick: () => router.push('/recipes')
            }}
          />
        )}
      </div>
    </div>
  );
};

export default FavoritesPage;