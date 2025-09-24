'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Recipe } from '@/types';
import { recipesAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingSpinner } from '@/components/Loading';
import { ErrorMessage } from '@/components/ErrorMessage';
import { Button } from '@/components/ui';
import { 
  Clock, 
  Users, 
  Star, 
  Heart, 
  ChefHat, 
  ArrowLeft,
  Edit,
  Trash2
} from 'lucide-react';

export default function RecipeDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);

  const fetchRecipe = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const data = await recipesAPI.getRecipeById(id as string);
      setRecipe(data.recipe);
      
      // Check if user has already rated this recipe
      const userRating = data.recipe.ratings.find(r => r.user.id === user?.id);
      if (userRating) {
        setRating(userRating.rating);
        setComment(userRating.comment || '');
      }
    } catch (err: unknown) {
      console.error('Error fetching recipe:', err);
      setError(err instanceof Error ? err.message : 'Failed to load recipe');
    } finally {
      setIsLoading(false);
    }
  }, [id, user?.id]);

  useEffect(() => {
    if (id) {
      fetchRecipe();
    }
  }, [id, fetchRecipe]);

  useEffect(() => {
    if (user?.favoriteRecipes && recipe) {
      setIsFavorite(user.favoriteRecipes.includes(recipe._id));
    }
  }, [user, recipe]);

  const handleFavoriteToggle = async () => {
    if (!isAuthenticated || !recipe) return;

    try {
      if (isFavorite) {
        await recipesAPI.removeFromFavorites(recipe._id);
        setIsFavorite(false);
      } else {
        await recipesAPI.addToFavorites(recipe._id);
        setIsFavorite(true);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleRatingSubmit = async () => {
    if (!isAuthenticated || !recipe || rating === 0) return;

    try {
      setIsSubmittingRating(true);
      const data = await recipesAPI.rateRecipe(recipe._id, rating, comment);
      setRecipe(data.recipe);
    } catch (error) {
      console.error('Error submitting rating:', error);
    } finally {
      setIsSubmittingRating(false);
    }
  };

  const handleDeleteRecipe = async () => {
    if (!recipe || !window.confirm('Are you sure you want to delete this recipe?')) return;

    try {
      await recipesAPI.deleteRecipe(recipe._id);
      router.push('/recipes');
    } catch (error) {
      console.error('Error deleting recipe:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <ErrorMessage message={error || 'Recipe not found'} onRetry={fetchRecipe} />
        </div>
      </div>
    );
  }

  const imageUrl = recipe.image.startsWith('http') 
    ? recipe.image 
    : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${recipe.image}`;

  const isAuthor = user?.id === recipe.author.id;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Recipes
          </Button>
        </div>

        {/* Recipe Header */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-8">
          <div className="aspect-video relative">
            <Image
              src={imageUrl}
              alt={recipe.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 60vw"
            />
            
            {/* Action Buttons Overlay */}
            <div className="absolute top-4 right-4 flex space-x-2">
              {isAuthenticated && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleFavoriteToggle}
                  className="bg-white/90 hover:bg-white"
                >
                  <Heart className={`w-4 h-4 ${isFavorite ? 'text-red-500 fill-red-500' : ''}`} />
                </Button>
              )}
              
              {isAuthor && (
                <>
                  <Link href={`/recipes/${recipe._id}/edit`}>
                    <Button variant="outline" size="sm" className="bg-white/90 hover:bg-white">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={handleDeleteRecipe}
                    className="bg-white/90 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </>
              )}
            </div>

            {/* Difficulty Badge */}
            <div className="absolute bottom-4 left-4">
              <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
                recipe.difficulty === 'Easy' 
                  ? 'bg-green-100 text-green-800'
                  : recipe.difficulty === 'Medium'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-red-100 text-red-800'
              }`}>
                {recipe.difficulty}
              </span>
            </div>
          </div>

          <div className="p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{recipe.title}</h1>
            <p className="text-gray-600 text-lg mb-6">{recipe.description}</p>

            {/* Recipe Meta */}
            <div className="flex flex-wrap items-center gap-6 mb-6">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-gray-400" />
                <span className="text-sm text-gray-600">
                  {recipe.totalTime || (recipe.cookingTime.prep + recipe.cookingTime.cook)} minutes
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-gray-400" />
                <span className="text-sm text-gray-600">{recipe.servings} servings</span>
              </div>
              {recipe.averageRating > 0 && (
                <div className="flex items-center space-x-2">
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  <span className="text-sm text-gray-600">
                    {recipe.averageRating.toFixed(1)} ({recipe.totalRatings} reviews)
                  </span>
                </div>
              )}
              {recipe.calories && (
                <div className="flex items-center space-x-2">
                  <ChefHat className="w-5 h-5 text-gray-400" />
                  <span className="text-sm text-gray-600">{recipe.calories} calories</span>
                </div>
              )}
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-6">
              <span className="px-3 py-1 text-sm bg-blue-100 text-blue-800 rounded-full">
                {recipe.cuisine}
              </span>
              <span className="px-3 py-1 text-sm bg-purple-100 text-purple-800 rounded-full">
                {recipe.dietType}
              </span>
              {recipe.tags.map((tag, index) => (
                <span key={index} className="px-3 py-1 text-sm bg-gray-100 text-gray-800 rounded-full">
                  {tag}
                </span>
              ))}
            </div>

            {/* Author */}
            <div className="flex items-center space-x-3 pt-4 border-t border-gray-100">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                {recipe.author.profileImage ? (
                  <Image
                    src={recipe.author.profileImage}
                    alt={recipe.author.fullName || recipe.author.username}
                    width={40}
                    height={40}
                    className="rounded-full"
                  />
                ) : (
                  <span className="text-lg font-medium text-gray-600">
                    {recipe.author.firstName?.[0] || recipe.author.username[0]}
                  </span>
                )}
              </div>
              <div>
                <p className="font-medium text-gray-900">
                  {recipe.author.fullName || `${recipe.author.firstName} ${recipe.author.lastName}`}
                </p>
                <p className="text-sm text-gray-500">
                  Created on {new Date(recipe.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Recipe Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Ingredients */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Ingredients</h2>
              <ul className="space-y-3">
                {recipe.ingredients.map((ingredient, index) => (
                  <li key={index} className="flex justify-between">
                    <span className="text-gray-700">{ingredient.name}</span>
                    <span className="text-gray-500 text-sm">
                      {ingredient.quantity} {ingredient.unit}
                    </span>
                  </li>
                ))}
              </ul>
              
              {recipe.nutritionalInfo && Object.keys(recipe.nutritionalInfo).length > 0 && (
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <h3 className="font-semibold text-gray-900 mb-2">Nutrition per serving</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {recipe.nutritionalInfo.protein && (
                      <div className="flex justify-between">
                        <span>Protein</span>
                        <span>{recipe.nutritionalInfo.protein}g</span>
                      </div>
                    )}
                    {recipe.nutritionalInfo.carbs && (
                      <div className="flex justify-between">
                        <span>Carbs</span>
                        <span>{recipe.nutritionalInfo.carbs}g</span>
                      </div>
                    )}
                    {recipe.nutritionalInfo.fat && (
                      <div className="flex justify-between">
                        <span>Fat</span>
                        <span>{recipe.nutritionalInfo.fat}g</span>
                      </div>
                    )}
                    {recipe.nutritionalInfo.fiber && (
                      <div className="flex justify-between">
                        <span>Fiber</span>
                        <span>{recipe.nutritionalInfo.fiber}g</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Instructions */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Instructions</h2>
              <div className="space-y-4">
                {recipe.instructions
                  .sort((a, b) => a.stepNumber - b.stepNumber)
                  .map((step) => (
                  <div key={step.stepNumber} className="flex">
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-4">
                      {step.stepNumber}
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-700 leading-relaxed">{step.instruction}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Rating Section */}
            {isAuthenticated && !isAuthor && (
              <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Rate this Recipe</h3>
                
                <div className="flex items-center space-x-2 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      className="focus:outline-none"
                    >
                      <Star 
                        className={`w-6 h-6 ${
                          star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                        }`} 
                      />
                    </button>
                  ))}
                </div>

                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Leave a comment about this recipe..."
                  className="w-full p-3 border border-gray-300 rounded-lg resize-none"
                  rows={3}
                />

                <Button
                  onClick={handleRatingSubmit}
                  disabled={rating === 0}
                  isLoading={isSubmittingRating}
                  className="mt-4"
                >
                  Submit Rating
                </Button>
              </div>
            )}

            {/* Reviews */}
            {recipe.ratings.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Reviews ({recipe.totalRatings})
                </h3>
                
                <div className="space-y-4">
                  {recipe.ratings.map((review) => (
                    <div key={review._id} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                      <div className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          {review.user.profileImage ? (
                            <Image
                              src={review.user.profileImage}
                              alt={review.user.username}
                              width={32}
                              height={32}
                              className="rounded-full"
                            />
                          ) : (
                            <span className="text-sm font-medium text-gray-600">
                              {review.user.firstName?.[0] || review.user.username[0]}
                            </span>
                          )}
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-medium text-gray-900">
                              {review.user.fullName || `${review.user.firstName} ${review.user.lastName}`}
                            </span>
                            <div className="flex">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`w-4 h-4 ${
                                    star <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-gray-500">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          
                          {review.comment && (
                            <p className="text-gray-700 text-sm">{review.comment}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}