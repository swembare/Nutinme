"use client";

import Link from "next/link";
import {
  Smartphone,
  Car,
  Home,
  Shirt,
  Sofa,
  Briefcase,
  Tractor,
  Wrench,
  Dumbbell,
  BookOpen,
  Heart,
  Package,
} from "lucide-react";
import type { Category } from "@/types";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Smartphone,
  Car,
  Home,
  Shirt,
  Sofa,
  Briefcase,
  Tractor,
  Wrench,
  Dumbbell,
  BookOpen,
  Heart,
  Package,
};

interface CategoryGridProps {
  categories: Category[];
}

export function CategoryGrid({ categories }: CategoryGridProps) {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
      {categories.map((category) => {
        const Icon = iconMap[category.icon || "Package"] || Package;
        return (
          <Link
            key={category.id}
            href={`/category/${category.slug}`}
            className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-border hover:border-primary hover:shadow-sm transition-all group"
          >
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <Icon className="w-6 h-6 text-primary" />
            </div>
            <span className="text-xs font-medium text-center text-text-secondary group-hover:text-primary transition-colors">
              {category.name}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
