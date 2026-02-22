'use client';

import { useState } from 'react';
import type { Category } from '@/types/category';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Search, Tag, Plus } from 'lucide-react';

interface CategorySelectorProps {
  categories: Category[];
  selectedCategoryId?: string | null;
  onSelect: (category: Category | null) => void;
  onCreateNew?: (name: string) => void;
  allowNone?: boolean;
}

export function CategorySelector({
  categories,
  selectedCategoryId,
  onSelect,
  onCreateNew,
  allowNone = false,
}: CategorySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const selectedCategory = categories.find(c => c.id === selectedCategoryId);

  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (category: Category | null) => {
    onSelect(category);
    setIsOpen(false);
    setSearch('');
  };

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setIsOpen(true)}
        className="w-full justify-start"
      >
        {selectedCategory ? (
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${selectedCategory.color}20` }}
            >
              <Tag
                className="w-3 h-3"
                style={{ color: selectedCategory.color }}
              />
            </div>
            <span>{selectedCategory.name}</span>
          </div>
        ) : (
          <span className="text-gray-500">Select category</span>
        )}
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Select Category</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search categories..."
                className="pl-10"
              />
            </div>

            <div className="max-h-64 overflow-y-auto space-y-1">
              {allowNone && (
                <button
                  onClick={() => handleSelect(null)}
                  className={`w-full px-3 py-2 text-left rounded-lg flex items-center gap-2 ${
                    selectedCategoryId === null
                      ? 'bg-primary-50 text-primary-700'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <span className="text-gray-400">None</span>
                </button>
              )}

              {filteredCategories.map(category => (
                <button
                  key={category.id}
                  onClick={() => handleSelect(category)}
                  className={`w-full px-3 py-2 text-left rounded-lg flex items-center gap-2 ${
                    selectedCategoryId === category.id
                      ? 'bg-primary-50 text-primary-700'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: `${category.color}20` }}
                  >
                    <Tag
                      className="w-3 h-3"
                      style={{ color: category.color }}
                    />
                  </div>
                  <span>{category.name}</span>
                </button>
              ))}

              {filteredCategories.length === 0 && search && onCreateNew && (
                <button
                  onClick={() => {
                    onCreateNew(search);
                    setIsOpen(false);
                    setSearch('');
                  }}
                  className="w-full px-3 py-3 text-left rounded-lg flex items-center gap-2 text-primary-600 hover:bg-primary-50"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create &quot;{search}&quot;</span>
                </button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
