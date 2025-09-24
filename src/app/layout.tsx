import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { Header } from "@/components/Header";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "RecipeShare - Discover & Share Amazing Recipes",
  description: "Join our community of food lovers. Share your favorite recipes, discover new dishes, and connect with fellow cooking enthusiasts.",
  keywords: "recipes, cooking, food, sharing, community, kitchen, ingredients",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        <AuthProvider>
          <Header />
          <main className="min-h-screen">
            {children}
          </main>
          <footer className="bg-gray-800 text-white py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <div className="col-span-2">
                  <h3 className="text-lg font-semibold mb-4">RecipeShare</h3>
                  <p className="text-gray-300 mb-4">
                    Discover and share amazing recipes with food lovers around the world. 
                    Join our community and start cooking today!
                  </p>
                </div>
                <div>
                  <h4 className="text-md font-semibold mb-4">Quick Links</h4>
                  <ul className="space-y-2 text-gray-300">
                    <li><a href="/" className="hover:text-white transition-colors">Home</a></li>
                    <li><a href="/recipes" className="hover:text-white transition-colors">Recipes</a></li>
                    <li><a href="/auth/register" className="hover:text-white transition-colors">Join Us</a></li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-md font-semibold mb-4">Categories</h4>
                  <ul className="space-y-2 text-gray-300">
                    <li><a href="/recipes?cuisine=Italian" className="hover:text-white transition-colors">Italian</a></li>
                    <li><a href="/recipes?cuisine=Asian" className="hover:text-white transition-colors">Asian</a></li>
                    <li><a href="/recipes?dietType=Vegetarian" className="hover:text-white transition-colors">Vegetarian</a></li>
                    <li><a href="/recipes?difficulty=Easy" className="hover:text-white transition-colors">Easy Recipes</a></li>
                  </ul>
                </div>
              </div>
              <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-300">
                <p>&copy; 2024 RecipeShare. All rights reserved.</p>
              </div>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
