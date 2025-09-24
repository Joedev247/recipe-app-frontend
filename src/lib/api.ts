import axios from 'axios';
import Cookies from 'js-cookie';
import { 
  ApiResponse, 
  AuthResponse, 
  LoginData, 
  RegisterData, 
  Recipe, 
  RecipesResponse, 
  User, 
  SearchFilters,
  RecipeFormData 
} from '@/types';

// Create axios instance
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = Cookies.get('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, remove it and redirect to login
      Cookies.remove('token');
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (data: LoginData): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', data);
    return response.data.data!;
  },

  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/register', data);
    return response.data.data!;
  },

  getProfile: async (): Promise<{ user: User }> => {
    const response = await api.get<ApiResponse<{ user: User }>>('/auth/profile');
    return response.data.data!;
  },

  updateProfile: async (data: Partial<User>): Promise<{ user: User }> => {
    const response = await api.put<ApiResponse<{ user: User }>>('/auth/profile', data);
    return response.data.data!;
  },
};

// Recipes API
export const recipesAPI = {
  getRecipes: async (filters: SearchFilters = {}): Promise<RecipesResponse> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    const response = await api.get<ApiResponse<RecipesResponse>>(`/recipes?${params}`);
    return response.data.data!;
  },

  getPopularRecipes: async (limit: number = 6): Promise<{ recipes: Recipe[] }> => {
    const response = await api.get<ApiResponse<{ recipes: Recipe[] }>>(`/recipes/popular?limit=${limit}`);
    return response.data.data!;
  },

  getRecipeById: async (id: string): Promise<{ recipe: Recipe }> => {
    const response = await api.get<ApiResponse<{ recipe: Recipe }>>(`/recipes/${id}`);
    return response.data.data!;
  },

  createRecipe: async (data: RecipeFormData): Promise<{ recipe: Recipe }> => {
    const formData = new FormData();
    
    // Append basic fields
    Object.entries(data).forEach(([key, value]) => {
      if (key === 'image' && value instanceof File) {
        formData.append('image', value);
      } else if (key === 'ingredients' || key === 'instructions' || key === 'cookingTime' || key === 'tags' || key === 'nutritionalInfo') {
        formData.append(key, JSON.stringify(value));
      } else if (value !== undefined && value !== null) {
        formData.append(key, value.toString());
      }
    });

    const response = await api.post<ApiResponse<{ recipe: Recipe }>>('/recipes', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data!;
  },

  updateRecipe: async (id: string, data: Partial<RecipeFormData>): Promise<{ recipe: Recipe }> => {
    const formData = new FormData();
    
    Object.entries(data).forEach(([key, value]) => {
      if (key === 'image' && value instanceof File) {
        formData.append('image', value);
      } else if (key === 'ingredients' || key === 'instructions' || key === 'cookingTime' || key === 'tags' || key === 'nutritionalInfo') {
        formData.append(key, JSON.stringify(value));
      } else if (value !== undefined && value !== null) {
        formData.append(key, value.toString());
      }
    });

    const response = await api.put<ApiResponse<{ recipe: Recipe }>>(`/recipes/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data!;
  },

  deleteRecipe: async (id: string): Promise<void> => {
    await api.delete(`/recipes/${id}`);
  },

  rateRecipe: async (id: string, rating: number, comment?: string): Promise<{ recipe: Recipe }> => {
    const response = await api.post<ApiResponse<{ recipe: Recipe }>>(`/recipes/${id}/rate`, {
      rating,
      comment,
    });
    return response.data.data!;
  },

  getUserRecipes: async (page: number = 1, limit: number = 12): Promise<RecipesResponse> => {
    const response = await api.get<ApiResponse<RecipesResponse>>(`/recipes/user/my-recipes?page=${page}&limit=${limit}`);
    return response.data.data!;
  },

  addToFavorites: async (id: string): Promise<void> => {
    await api.post(`/recipes/${id}/favorite`);
  },

  removeFromFavorites: async (id: string): Promise<void> => {
    await api.delete(`/recipes/${id}/favorite`);
  },

  getFavoriteRecipes: async (page: number = 1, limit: number = 12): Promise<RecipesResponse> => {
    const response = await api.get<ApiResponse<RecipesResponse>>(`/recipes/user/favorites?page=${page}&limit=${limit}`);
    return response.data.data!;
  },
};

export default api;