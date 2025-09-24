'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Recipe } from '@/types';
import { Clock, Star, Users, Heart } from 'lucide-react';

interface RecipeCardProps {
  recipe: Recipe;
  showAuthor?: boolean;
  onFavoriteToggle?: (recipeId: string) => void;
  isFavorite?: boolean;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({
  recipe,
  showAuthor = true,
  onFavoriteToggle,
  isFavorite = false,
}) => {
  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onFavoriteToggle) {
      onFavoriteToggle(recipe._id);
    }
  };

  // Construct proper image URL
  const getImageUrl = (imagePath: string): string => {
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    
    const baseUrl = 'http://localhost:5000';
    // Remove /api prefix from image path if it exists since we'll add the full base URL
    const cleanPath = imagePath.startsWith('/api') ? imagePath.replace('/api', '') : imagePath;
    return `${baseUrl}${cleanPath}`;
  };

  const imageUrl = getImageUrl(recipe.image);

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
      <Link href={`/recipes/${recipe._id}`}>
        <div className="relative">
          <div className="aspect-video relative overflow-hidden">
            <Image
              src={imageUrl}
              alt={recipe.title}
              fill
              className="object-cover hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </div>
          
          {/* Difficulty Badge */}
          <div className="absolute top-3 left-3">
            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
              recipe.difficulty === 'Easy' 
                ? 'bg-green-100 text-green-800'
                : recipe.difficulty === 'Medium'
                ? 'bg-yellow-100 text-yellow-800'
                : 'bg-red-100 text-red-800'
            }`}>
              {recipe.difficulty}
            </span>
          </div>

          {/* Favorite Button */}
          {onFavoriteToggle && (
            <button
              onClick={handleFavoriteClick}
              className="absolute top-3 right-3 p-2 rounded-full bg-white/80 hover:bg-white transition-colors"
            >
              <Heart 
                className={`w-5 h-5 ${isFavorite ? 'text-red-500 fill-red-500' : 'text-gray-600'}`}
              />
            </button>
          )}

          {/* Rating */}
          {recipe.averageRating > 0 && (
            <div className="absolute bottom-3 left-3 flex items-center space-x-1 bg-white/90 rounded-full px-2 py-1">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              <span className="text-sm font-medium text-gray-900">
                {recipe.averageRating.toFixed(1)}
              </span>
              <span className="text-xs text-gray-600">
                ({recipe.totalRatings})
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="p-4">
        <Link href={`/recipes/${recipe._id}`}>
          <h3 className="font-semibold text-lg text-gray-900 mb-2 hover:text-blue-600 transition-colors line-clamp-2">
            {recipe.title}
          </h3>
        </Link>

        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {recipe.description}
        </p>

        {/* Recipe Meta */}
        <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
          <div className="flex items-center space-x-1">
            <Clock className="w-4 h-4" />
            <span>{recipe.totalTime || (recipe.cookingTime.prep + recipe.cookingTime.cook)} min</span>
          </div>
          <div className="flex items-center space-x-1">
            <Users className="w-4 h-4" />
            <span>{recipe.servings} servings</span>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
            {recipe.cuisine}
          </span>
          <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded-full">
            {recipe.dietType}
          </span>
        </div>

        {/* Author */}
        {showAuthor && recipe.author && (
          <div className="flex items-center space-x-2 pt-3 border-t border-gray-100">
            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
              {recipe.author.profileImage ? (
                <Image
                  src={recipe.author.profileImage}
                  alt={recipe.author.fullName || recipe.author.username}
                  width={32}
                  height={32}
                  className="rounded-full"
                />
              ) : (
                <span className="text-sm font-medium text-gray-600">
                  {recipe.author.firstName?.[0] || recipe.author.username[0]}
                </span>
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">
                {recipe.author.fullName || `${recipe.author.firstName} ${recipe.author.lastName}`}
              </p>
              <p className="text-xs text-gray-500">
                {new Date(recipe.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};