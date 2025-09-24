'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Recipe, SearchFilters } from '@/types';
import { recipesAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { RecipeCard } from '@/components/RecipeCard';
import { LoadingGrid } from '@/components/Loading';
import { ErrorMessage, EmptyState } from '@/components/ErrorMessage';
import { Button, Input, Select } from '@/components/ui';
import { Search, Filter, X } from 'lucide-react';

const cuisineOptions = [
  { value: '', label: 'All Cuisines' },
  { value: 'Italian', label: 'Italian' },
  { value: 'Chinese', label: 'Chinese' },
  { value: 'Mexican', label: 'Mexican' },
  { value: 'Indian', label: 'Indian' },
  { value: 'American', label: 'American' },
  { value: 'French', label: 'French' },
  { value: 'Mediterranean', label: 'Mediterranean' },
  { value: 'Asian', label: 'Asian' },
  { value: 'African', label: 'African' },
  { value: 'Other', label: 'Other' },
];

const dietOptions = [
  { value: '', label: 'All Diets' },
  { value: 'Vegetarian', label: 'Vegetarian' },
  { value: 'Vegan', label: 'Vegan' },
  { value: 'Gluten-Free', label: 'Gluten-Free' },
  { value: 'Keto', label: 'Keto' },
  { value: 'Paleo', label: 'Paleo' },
  { value: 'Low-Carb', label: 'Low-Carb' },
  { value: 'High-Protein', label: 'High-Protein' },
  { value: 'Regular', label: 'Regular' },
];

const difficultyOptions = [
  { value: '', label: 'All Levels' },
  { value: 'Easy', label: 'Easy' },
  { value: 'Medium', label: 'Medium' },
  { value: 'Hard', label: 'Hard' },
];

const sortOptions = [
  { value: 'createdAt-desc', label: 'Newest First' },
  { value: 'createdAt-asc', label: 'Oldest First' },
  { value: 'averageRating-desc', label: 'Highest Rated' },
  { value: 'title-asc', label: 'A to Z' },
  { value: 'title-desc', label: 'Z to A' },
];

function RecipesPageContent() {
  const searchParams = useSearchParams();
  const { user, isAuthenticated } = useAuth();
  
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalRecipes: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [filters, setFilters] = useState<SearchFilters>({
    search: searchParams.get('search') || '',
    cuisine: searchParams.get('cuisine') || '',
    dietType: searchParams.get('dietType') || '',
    difficulty: searchParams.get('difficulty') || '',
    sortBy: searchParams.get('sortBy') || 'createdAt',
    sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc',
    page: parseInt(searchParams.get('page') || '1'),
    limit: 12,
  });

  const [showFilters, setShowFilters] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const fetchRecipes = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const data = await recipesAPI.getRecipes(filters);
      setRecipes(data.recipes);
      setPagination(data.pagination);
    } catch (err: unknown) {
      console.error('Error fetching recipes:', err);
      setError(err instanceof Error ? err.message : 'Failed to load recipes');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes]);

  useEffect(() => {
    if (user?.favoriteRecipes) {
      setFavorites(new Set(user.favoriteRecipes));
    }
  }, [user]);

  const handleFilterChange = (key: keyof SearchFilters, value: string | number) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: key !== 'page' ? 1 : (typeof value === 'string' ? parseInt(value) : value), // Reset to page 1 when filters change
    }));
  };

  const handleSortChange = (value: string) => {
    const [sortBy, sortOrder] = value.split('-');
    setFilters(prev => ({
      ...prev,
      sortBy,
      sortOrder: sortOrder as 'asc' | 'desc',
      page: 1,
    }));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    handleFilterChange('page', 1);
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      cuisine: '',
      dietType: '',
      difficulty: '',
      sortBy: 'createdAt',
      sortOrder: 'desc',
      page: 1,
      limit: 12,
    });
  };

  const handleFavoriteToggle = async (recipeId: string) => {
    if (!isAuthenticated) return;

    try {
      const isFavorite = favorites.has(recipeId);
      
      if (isFavorite) {
        await recipesAPI.removeFromFavorites(recipeId);
        setFavorites(prev => {
          const newFavorites = new Set(prev);
          newFavorites.delete(recipeId);
          return newFavorites;
        });
      } else {
        await recipesAPI.addToFavorites(recipeId);
        setFavorites(prev => new Set(prev).add(recipeId));
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const hasActiveFilters = !!(filters.search || filters.cuisine || filters.dietType || filters.difficulty);

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <ErrorMessage message={error} onRetry={fetchRecipes} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Discover Recipes</h1>
            <p className="text-gray-600">
              Explore {pagination.totalRecipes} delicious recipes from our community
            </p>
          </div>
          {isAuthenticated && (
            <Button 
              onClick={() => window.location.href = '/recipes/create'}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Share Recipe
            </Button>
          )}
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mb-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Search recipes, ingredients, or cuisine..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="w-full"
                />
              </div>
              <Button type="submit">
                <Search className="w-4 h-4 mr-2" />
                Search
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </Button>
            </div>
          </form>

          {/* Filters */}
          {showFilters && (
            <div className="border-t pt-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                <Select
                  label="Cuisine"
                  value={filters.cuisine || ''}
                  onChange={(e) => handleFilterChange('cuisine', e.target.value)}
                  options={cuisineOptions}
                />
                <Select
                  label="Diet Type"
                  value={filters.dietType || ''}
                  onChange={(e) => handleFilterChange('dietType', e.target.value)}
                  options={dietOptions}
                />
                <Select
                  label="Difficulty"
                  value={filters.difficulty || ''}
                  onChange={(e) => handleFilterChange('difficulty', e.target.value)}
                  options={difficultyOptions}
                />
                <Select
                  label="Sort By"
                  value={`${filters.sortBy}-${filters.sortOrder}`}
                  onChange={(e) => handleSortChange(e.target.value)}
                  options={sortOptions}
                />
              </div>

              {hasActiveFilters && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    {pagination.totalRecipes} recipes found
                  </span>
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    <X className="w-4 h-4 mr-2" />
                    Clear Filters
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Results */}
        {isLoading ? (
          <LoadingGrid count={12} />
        ) : recipes.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {recipes.map((recipe) => (
                <RecipeCard
                  key={recipe._id}
                  recipe={recipe}
                  onFavoriteToggle={isAuthenticated ? handleFavoriteToggle : undefined}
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
                  {pagination.totalRecipes} recipes
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleFilterChange('page', pagination.currentPage - 1)}
                    disabled={!pagination.hasPrevPage}
                  >
                    Previous
                  </Button>
                  
                  {/* Page numbers */}
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    const page = i + 1;
                    return (
                      <Button
                        key={page}
                        variant={page === pagination.currentPage ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => handleFilterChange('page', page)}
                      >
                        {page}
                      </Button>
                    );
                  })}
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleFilterChange('page', pagination.currentPage + 1)}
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
            title="No recipes found"
            description={hasActiveFilters 
              ? "Try adjusting your filters to find more recipes."
              : "Be the first to share a recipe with our community!"
            }
            action={hasActiveFilters 
              ? { label: "Clear Filters", onClick: clearFilters }
              : { label: "Share Recipe", onClick: () => window.location.href = '/recipes/create' }
            }
          />
        )}
      </div>
    </div>
  );
}

export default function RecipesPage() {
  return (
    <Suspense fallback={<LoadingGrid />}>
      <RecipesPageContent />
    </Suspense>
  );
}