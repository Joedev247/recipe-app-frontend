// MOCK DATA MODE FOR OFFLINE/LOCAL DEVELOPMENT
import { Recipe, RecipesResponse, SearchFilters, RecipeFormData } from '@/types';

const mockRecipes: Recipe[] = [
  {
    _id: '1',
    title: 'Classic Spaghetti Bolognese',
    description: 'A rich and hearty Italian pasta dish with a savory meat sauce.',
    image: '/public/recipe1.jpg',
    cuisine: 'Italian',
    dietType: 'Regular',
    difficulty: 'Easy',
    servings: 4,
    totalTime: 45,
    averageRating: 4.7,
    totalRatings: 120,
    tags: ['pasta', 'dinner'],
    author: {
      id: 'u1',
      username: 'chefjoe',
      email: 'chefjoe@example.com',
      firstName: 'Joe',
      lastName: 'Dev',
      fullName: 'Joe Dev',
      profileImage: '',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ingredients: [
      { name: 'spaghetti', quantity: '400', unit: 'g' },
      { name: 'ground beef', quantity: '250', unit: 'g' },
      { name: 'tomato sauce', quantity: '1', unit: 'cup' },
      { name: 'onion', quantity: '1', unit: 'medium' },
      { name: 'garlic', quantity: '2', unit: 'cloves' },
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Boil pasta' },
      { stepNumber: 2, instruction: 'Cook beef' },
      { stepNumber: 3, instruction: 'Mix sauce' },
      { stepNumber: 4, instruction: 'Combine and serve' },
    ],
    cookingTime: { prep: 10, cook: 35 },
    nutritionalInfo: {},
    ratings: [],
    isPublic: true,
  },
  // Add more mock recipes as needed
];

export const recipesAPI = {
  getRecipes: async (filters: SearchFilters = {}): Promise<RecipesResponse> => {
    // Optionally filter mockRecipes by filters
    return {
      recipes: mockRecipes,
      pagination: {
        currentPage: 1,
        totalPages: 1,
        totalRecipes: mockRecipes.length,
        hasNextPage: false,
        hasPrevPage: false,
      },
    };
  },
  getPopularRecipes: async (limit: number = 6): Promise<{ recipes: Recipe[] }> => {
    return { recipes: mockRecipes.slice(0, limit) };
  },
  getRecipeById: async (id: string): Promise<{ recipe: Recipe }> => {
    const recipe = mockRecipes.find(r => r._id === id);
    if (!recipe) throw new Error('Recipe not found');
    return { recipe };
  },
  createRecipe: async (data: RecipeFormData): Promise<{ recipe: Recipe }> => {
    const newRecipe: Recipe = {
      ...data,
      _id: (mockRecipes.length + 1).toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      averageRating: 0,
      totalRatings: 0,
      ratings: [],
      isPublic: true,
      author: {
        id: 'u1',
        username: 'mockuser',
        email: 'mockuser@example.com',
        firstName: 'Mock',
        lastName: 'User',
        fullName: 'Mock User',
        profileImage: '',
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      image: typeof data.image === 'string' ? data.image : '',
    };
    mockRecipes.push(newRecipe);
    return { recipe: newRecipe };
  },
  updateRecipe: async (id: string, data: Partial<RecipeFormData>): Promise<{ recipe: Recipe }> => {
    const idx = mockRecipes.findIndex(r => r._id === id);
    if (idx === -1) throw new Error('Recipe not found');
    mockRecipes[idx] = {
      ...mockRecipes[idx],
      ...data,
      updatedAt: new Date().toISOString(),
      image: data.image ? (typeof data.image === 'string' ? data.image : mockRecipes[idx].image) : mockRecipes[idx].image,
    };
    return { recipe: mockRecipes[idx] };
  },
  deleteRecipe: async (id: string): Promise<void> => {
    const idx = mockRecipes.findIndex(r => r._id === id);
    if (idx === -1) throw new Error('Recipe not found');
    mockRecipes.splice(idx, 1);
  },
  rateRecipe: async (id: string, rating: number, comment?: string): Promise<{ recipe: Recipe }> => {
    const recipe = mockRecipes.find(r => r._id === id);
    if (!recipe) throw new Error('Recipe not found');
    recipe.averageRating = (recipe.averageRating * recipe.totalRatings + rating) / (recipe.totalRatings + 1);
    recipe.totalRatings += 1;
    return { recipe };
  },
  getUserRecipes: async (page: number = 1, limit: number = 12): Promise<RecipesResponse> => {
    return {
      recipes: mockRecipes,
      pagination: {
        currentPage: 1,
        totalPages: 1,
        totalRecipes: mockRecipes.length,
        hasNextPage: false,
        hasPrevPage: false,
      },
    };
  },
  addToFavorites: async (id: string): Promise<void> => {},
  removeFromFavorites: async (id: string): Promise<void> => {},
  getFavoriteRecipes: async (page: number = 1, limit: number = 12): Promise<RecipesResponse> => {
    return {
      recipes: mockRecipes,
      pagination: {
        currentPage: 1,
        totalPages: 1,
        totalRecipes: mockRecipes.length,
        hasNextPage: false,
        hasPrevPage: false,
      },
    };
  },
};