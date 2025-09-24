'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui';
import { Menu, X, User, LogOut, Heart, PlusCircle, Home } from 'lucide-react';

export const Header: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="bg-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="bg-blue-600 text-white rounded-lg p-2">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12.5 2C13.8 2 15 3.2 15 4.5C15 5.8 13.8 7 12.5 7S10 5.8 10 4.5C10 3.2 11.2 2 12.5 2M21 5.5C21 7.4 19.4 9 17.5 9S14 7.4 14 5.5S15.6 2 17.5 2S21 3.6 21 5.5M6 12C6.6 12 7.1 12.1 7.6 12.3L11.2 8.7C11.1 8.5 11 8.3 11 8C11 7.4 11.4 7 12 7S13 7.4 13 8C13 8.6 12.6 9 12 9C11.7 9 11.5 8.9 11.3 8.8L7.7 12.4C7.9 12.9 8 13.4 8 14C8 16.2 6.2 18 4 18S0 16.2 0 14S1.8 10 4 10C4.4 10 4.8 10.1 5.2 10.2L8.8 6.6C8.3 5.9 8 5.0 8 4C8 1.8 9.8 0 12 0S16 1.8 16 4C16 4.4 15.9 4.8 15.8 5.2L19.4 8.8C20.1 8.3 21 8 22 8C24.2 8 26 9.8 26 12S24.2 16 22 16C19.8 16 18 14.2 18 12C18 11.6 18.1 11.2 18.2 10.8L14.6 7.2C13.9 7.7 13 8 12 8C11.6 8 11.2 7.9 10.8 7.8L7.2 11.4C7.7 12.1 8 13 8 14Z" />
              </svg>
            </div>
            <span className="font-bold text-xl text-gray-900">RecipeShare</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link href="/" className="text-gray-700 hover:text-blue-600 transition-colors flex items-center space-x-1">
              <Home className="w-4 h-4" />
              <span>Home</span>
            </Link>
            <Link href="/recipes" className="text-gray-700 hover:text-blue-600 transition-colors">
              Recipes
            </Link>
            {isAuthenticated ? (
              <>
                <Link href="/recipes/create" className="text-gray-700 hover:text-blue-600 transition-colors flex items-center space-x-1">
                  <PlusCircle className="w-4 h-4" />
                  <span>Add Recipe</span>
                </Link>
                <Link href="/profile/favorites" className="text-gray-700 hover:text-blue-600 transition-colors flex items-center space-x-1">
                  <Heart className="w-4 h-4" />
                  <span>Favorites</span>
                </Link>
              </>
            ) : null}
          </nav>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <Link href="/profile" className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors">
                  <User className="w-5 h-5" />
                  <span className="font-medium">{user?.firstName}</span>
                </Link>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link href="/auth/login">
                  <Button variant="outline" size="sm">Login</Button>
                </Link>
                <Link href="/auth/register">
                  <Button size="sm">Sign Up</Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMobileMenu}
            className="md:hidden p-2 rounded-md text-gray-700 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-gray-200">
              <Link
                href="/"
                onClick={closeMobileMenu}
                className="text-gray-700 hover:text-blue-600 block px-3 py-2 text-base font-medium"
              >
                Home
              </Link>
              <Link
                href="/recipes"
                onClick={closeMobileMenu}
                className="text-gray-700 hover:text-blue-600 block px-3 py-2 text-base font-medium"
              >
                Recipes
              </Link>
              {isAuthenticated ? (
                <>
                  <Link
                    href="/recipes/create"
                    onClick={closeMobileMenu}
                    className="text-gray-700 hover:text-blue-600 block px-3 py-2 text-base font-medium"
                  >
                    Add Recipe
                  </Link>
                  <Link
                    href="/profile/favorites"
                    onClick={closeMobileMenu}
                    className="text-gray-700 hover:text-blue-600 block px-3 py-2 text-base font-medium"
                  >
                    Favorites
                  </Link>
                  <Link
                    href="/profile"
                    onClick={closeMobileMenu}
                    className="text-gray-700 hover:text-blue-600 block px-3 py-2 text-base font-medium"
                  >
                    Profile ({user?.firstName})
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-gray-700 hover:text-blue-600 block px-3 py-2 text-base font-medium w-full text-left"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <div className="space-y-2 px-3 py-2">
                  <Link href="/auth/login" onClick={closeMobileMenu}>
                    <Button variant="outline" size="sm" className="w-full">Login</Button>
                  </Link>
                  <Link href="/auth/register" onClick={closeMobileMenu}>
                    <Button size="sm" className="w-full">Sign Up</Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};