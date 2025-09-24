'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import Image from 'next/image';
import { recipesAPI } from '@/lib/api';
import { RecipeFormData } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Plus, Minus, Upload, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const CreateRecipePage: React.FC = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const { register, control, handleSubmit, setValue, formState: { errors } } = useForm<RecipeFormData>({
    defaultValues: {
      title: '',
      description: '',
      ingredients: [{ name: '', quantity: '', unit: '' }],
      instructions: [{ stepNumber: 1, instruction: '' }],
      cookingTime: { prep: 0, cook: 0 },
      servings: 1,
      difficulty: 'Easy' as const,
      cuisine: '',
      dietType: 'Regular' as const,
      calories: 0,
      tags: []
    }
  });

  const { fields: ingredientFields, append: appendIngredient, remove: removeIngredient } = useFieldArray({
    control,
    name: 'ingredients'
  });

  const { fields: instructionFields, append: appendInstruction, remove: removeInstruction } = useFieldArray({
    control,
    name: 'instructions'
  });

  const [tags, setTags] = useState<string[]>(['']);

  const handleAddTag = () => {
    setTags([...tags, '']);
  };

  const handleRemoveTag = (index: number) => {
    if (tags.length > 1) {
      const newTags = tags.filter((_, i) => i !== index);
      setTags(newTags);
    }
  };

  const handleTagChange = (index: number, value: string) => {
    const newTags = [...tags];
    newTags[index] = value;
    setTags(newTags);
    setValue('tags', newTags.filter(tag => tag.trim() !== ''));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setValue('image', file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: RecipeFormData) => {
    setIsLoading(true);
    try {
      // Use tags from state and filter out empty ones
      const filteredData = {
        ...data,
        tags: tags.filter(tag => tag.trim() !== '')
      };

      const result = await recipesAPI.createRecipe(filteredData);
      router.push(`/recipes/${result.recipe._id}`);
    } catch (error) {
      console.error('Error creating recipe:', error);
      // You could add a toast notification here
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <Link 
            href="/recipes" 
            className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Recipes
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Create New Recipe</h1>
          <p className="text-gray-600 mt-2">Share your culinary creation with the community</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Recipe Title</label>
                <Input
                  {...register('title', { required: 'Title is required' })}
                  placeholder="Enter recipe title"
                  error={errors.title?.message}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <Textarea
                  {...register('description', { required: 'Description is required' })}
                  placeholder="Describe your recipe..."
                  rows={3}
                  error={errors.description?.message}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cuisine</label>
                  <Input
                    {...register('cuisine', { required: 'Cuisine is required' })}
                    placeholder="e.g., Italian, Asian"
                    error={errors.cuisine?.message}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
                  <Select
                    {...register('difficulty')}
                    options={[
                      { value: 'Easy', label: 'Easy' },
                      { value: 'Medium', label: 'Medium' },
                      { value: 'Hard', label: 'Hard' }
                    ]}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Diet Type</label>
                  <Select
                    {...register('dietType')}
                    options={[
                      { value: 'Regular', label: 'Regular' },
                      { value: 'Vegetarian', label: 'Vegetarian' },
                      { value: 'Vegan', label: 'Vegan' },
                      { value: 'Gluten-Free', label: 'Gluten-Free' },
                      { value: 'Keto', label: 'Keto' },
                      { value: 'Paleo', label: 'Paleo' }
                    ]}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Image Upload */}
          <Card>
            <CardHeader>
              <CardTitle>Recipe Image</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Upload Image</label>
                  <div className="flex items-center justify-center w-full">
                    <label className="relative flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 overflow-hidden">
                      {imagePreview ? (
                        <Image
                          src={imagePreview}
                          alt="Recipe preview"
                          fill
                          className="object-cover rounded-lg"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Upload className="w-10 h-10 mb-3 text-gray-400" />
                          <p className="mb-2 text-sm text-gray-500">
                            <span className="font-semibold">Click to upload</span> or drag and drop
                          </p>
                          <p className="text-xs text-gray-500">PNG, JPG or JPEG (MAX. 10MB)</p>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cooking Details */}
          <Card>
            <CardHeader>
              <CardTitle>Cooking Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Prep Time (minutes)</label>
                  <Input
                    type="number"
                    {...register('cookingTime.prep', { 
                      required: 'Prep time is required',
                      valueAsNumber: true,
                      min: { value: 0, message: 'Must be at least 0' }
                    })}
                    error={errors.cookingTime?.prep?.message}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cook Time (minutes)</label>
                  <Input
                    type="number"
                    {...register('cookingTime.cook', { 
                      required: 'Cook time is required',
                      valueAsNumber: true,
                      min: { value: 0, message: 'Must be at least 0' }
                    })}
                    error={errors.cookingTime?.cook?.message}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Servings</label>
                  <Input
                    type="number"
                    {...register('servings', { 
                      required: 'Servings is required',
                      valueAsNumber: true,
                      min: { value: 1, message: 'Must be at least 1' }
                    })}
                    error={errors.servings?.message}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Calories (per serving)</label>
                <Input
                  type="number"
                  {...register('calories', { 
                    valueAsNumber: true,
                    min: { value: 0, message: 'Must be at least 0' }
                  })}
                  error={errors.calories?.message}
                />
              </div>
            </CardContent>
          </Card>

          {/* Ingredients */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Ingredients
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => appendIngredient({ name: '', quantity: '', unit: '' })}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Ingredient
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {ingredientFields.map((field, index) => (
                  <div key={field.id} className="flex gap-4 items-start">
                    <div className="flex-1">
                      <Input
                        {...register(`ingredients.${index}.name` as const, {
                          required: 'Ingredient name is required'
                        })}
                        placeholder="Ingredient name"
                        error={errors.ingredients?.[index]?.name?.message}
                      />
                    </div>
                    <div className="w-24">
                      <Input
                        {...register(`ingredients.${index}.quantity` as const, {
                          required: 'Quantity is required'
                        })}
                        placeholder="Amount"
                        error={errors.ingredients?.[index]?.quantity?.message}
                      />
                    </div>
                    <div className="w-24">
                      <Input
                        {...register(`ingredients.${index}.unit` as const, {
                          required: 'Unit is required'
                        })}
                        placeholder="Unit"
                        error={errors.ingredients?.[index]?.unit?.message}
                      />
                    </div>
                    {ingredientFields.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeIngredient(index)}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Instructions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Instructions
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => appendInstruction({ 
                    stepNumber: instructionFields.length + 1, 
                    instruction: '' 
                  })}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Step
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {instructionFields.map((field, index) => (
                  <div key={field.id} className="flex gap-4 items-start">
                    <div className="w-12 flex items-center justify-center h-12 bg-blue-100 text-blue-600 rounded-full font-semibold">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <Textarea
                        {...register(`instructions.${index}.instruction` as const, {
                          required: 'Instruction is required'
                        })}
                        placeholder="Describe this step..."
                        rows={2}
                        error={errors.instructions?.[index]?.instruction?.message}
                      />
                    </div>
                    {instructionFields.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeInstruction(index)}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Tags */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Tags
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddTag}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Tag
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {tags.map((tag, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={tag}
                      onChange={(e) => handleTagChange(index, e.target.value)}
                      placeholder="Enter tag"
                    />
                    {tags.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleRemoveTag(index)}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="min-w-[120px]"
            >
              {isLoading ? 'Creating...' : 'Create Recipe'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateRecipePage;