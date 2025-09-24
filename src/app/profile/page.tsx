'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { authAPI, recipesAPI } from '@/lib/api';
import { Recipe, User } from '@/types';
import { RecipeCard } from '@/components/RecipeCard';
import { LoadingGrid } from '@/components/Loading';
import { ErrorMessage, EmptyState } from '@/components/ErrorMessage';
import { Button, Input, Textarea } from '@/components/ui';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { 
  User as UserIcon, 
  Mail, 
  Calendar, 
  Edit, 
  Save, 
  X, 
  ChefHat,
  Heart,
  ArrowLeft 
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const ProfilePage: React.FC = () => {
  const { user, isAuthenticated, updateUser } = useAuth();
  const router = useRouter();
  const [userRecipes, setUserRecipes] = useState<Recipe[]>([]);
  const [isLoadingRecipes, setIsLoadingRecipes] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    bio: ''
  });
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
    
    if (user) {
      setEditForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        bio: user.bio || ''
      });
    }

    fetchUserRecipes();
  }, [isAuthenticated, router, user]);

  const fetchUserRecipes = async (page: number = 1) => {
    setIsLoadingRecipes(true);
    setError(null);
    try {
      const data = await recipesAPI.getUserRecipes(page, 6);
      setUserRecipes(data.recipes || []);
      setPagination(data.pagination);
    } catch (err) {
      console.error('Error fetching user recipes:', err);
      setError('Failed to load your recipes. Please try again.');
    } finally {
      setIsLoadingRecipes(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const updatedData = await authAPI.updateProfile(editForm);
      updateUser(updatedData.user);
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      setError('Failed to update profile. Please try again.');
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
      } else {
        await recipesAPI.addToFavorites(recipeId);
        setFavorites(prev => new Set([...prev, recipeId]));
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  if (!isAuthenticated || !user) {
    return null; // Will redirect to login
  }

  if (error && !userRecipes.length) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <ErrorMessage 
            message={error} 
            onRetry={() => fetchUserRecipes()} 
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
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Info */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Profile Information</span>
                  {!isEditing ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsEditing(true)}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  ) : (
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsEditing(false)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        onClick={handleSaveProfile}
                      >
                        <Save className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Avatar */}
                <div className="flex justify-center">
                  <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center">
                    <UserIcon className="w-12 h-12 text-blue-600" />
                  </div>
                </div>

                {/* Profile Fields */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      First Name
                    </label>
                    {isEditing ? (
                      <Input
                        value={editForm.firstName}
                        onChange={(e) => setEditForm(prev => ({ 
                          ...prev, 
                          firstName: e.target.value 
                        }))}
                        placeholder="Enter first name"
                      />
                    ) : (
                      <p className="text-gray-900">{user.firstName || 'Not provided'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name
                    </label>
                    {isEditing ? (
                      <Input
                        value={editForm.lastName}
                        onChange={(e) => setEditForm(prev => ({ 
                          ...prev, 
                          lastName: e.target.value 
                        }))}
                        placeholder="Enter last name"
                      />
                    ) : (
                      <p className="text-gray-900">{user.lastName || 'Not provided'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <div className="flex items-center space-x-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <p className="text-gray-900">{user.email}</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Bio
                    </label>
                    {isEditing ? (
                      <Textarea
                        value={editForm.bio}
                        onChange={(e) => setEditForm(prev => ({ 
                          ...prev, 
                          bio: e.target.value 
                        }))}
                        placeholder="Tell us about yourself..."
                        rows={3}
                      />
                    ) : (
                      <p className="text-gray-900">
                        {user.bio || 'No bio provided yet.'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Member Since
                    </label>
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <p className="text-gray-900">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="pt-4 border-t space-y-2">
                  <Link href="/profile/favorites">
                    <Button variant="outline" className="w-full justify-start">
                      <Heart className="w-4 h-4 mr-2" />
                      My Favorites
                    </Button>
                  </Link>
                  <Link href="/recipes/create">
                    <Button variant="outline" className="w-full justify-start">
                      <ChefHat className="w-4 h-4 mr-2" />
                      Create Recipe
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* User's Recipes */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <ChefHat className="w-5 h-5" />
                  <span>My Recipes ({pagination.totalRecipes})</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingRecipes ? (
                  <LoadingGrid count={6} />
                ) : userRecipes.length > 0 ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                      {userRecipes.map((recipe) => (
                        <RecipeCard
                          key={recipe._id}
                          recipe={recipe}
                          onFavoriteToggle={handleFavoriteToggle}
                          isFavorite={favorites.has(recipe._id)}
                          showAuthor={false}
                        />
                      ))}
                    </div>

                    {/* Pagination */}
                    {pagination.totalPages > 1 && (
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-600">
                          Showing {((pagination.currentPage - 1) * 6) + 1} to{' '}
                          {Math.min(pagination.currentPage * 6, pagination.totalRecipes)} of{' '}
                          {pagination.totalRecipes} recipes
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => fetchUserRecipes(pagination.currentPage - 1)}
                            disabled={!pagination.hasPrevPage}
                          >
                            Previous
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => fetchUserRecipes(pagination.currentPage + 1)}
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
                    title="No recipes yet"
                    description="You haven't shared any recipes yet. Start creating and share your culinary creations with the community!"
                    action={{
                      label: "Create Your First Recipe",
                      onClick: () => router.push('/recipes/create')
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;