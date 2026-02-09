'use client';

import { useState } from 'react';
import { X, Folder, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { FOLDER_COLORS, createFolder, updateFolder, type Folder as FolderType } from '@/lib/folder-storage';

interface FolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (folder: FolderType) => void;
  editFolder?: FolderType | null;
}

export function FolderModal({ isOpen, onClose, onSave, editFolder }: FolderModalProps) {
  const [name, setName] = useState(editFolder?.name || '');
  const [selectedColor, setSelectedColor] = useState(editFolder?.color || FOLDER_COLORS[0]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) return;

    let folder: FolderType;

    if (editFolder) {
      const updated = updateFolder(editFolder.id, { name: name.trim(), color: selectedColor });
      if (updated) folder = updated;
      else return;
    } else {
      folder = createFolder(name.trim(), selectedColor);
    }

    onSave(folder);
    setName('');
    setSelectedColor(FOLDER_COLORS[0]);
    onClose();
  };

  const handleClose = () => {
    setName('');
    setSelectedColor(FOLDER_COLORS[0]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-zinc-200 dark:border-zinc-800">
          <h2 className="text-lg font-semibold">
            {editFolder ? 'Edit Folder' : 'Create Folder'}
          </h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Folder Preview */}
          <div className="flex justify-center py-4">
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center shadow-lg"
              style={{ backgroundColor: selectedColor }}
            >
              <Folder className="w-10 h-10 text-white" />
            </div>
          </div>

          {/* Name Input */}
          <div className="space-y-2">
            <label htmlFor="folder-name" className="text-sm font-medium">
              Folder Name
            </label>
            <Input
              id="folder-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Folder"
              className="h-12"
              autoFocus
            />
          </div>

          {/* Color Picker */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Color</label>
            <div className="flex flex-wrap gap-2">
              {FOLDER_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={cn(
                    "w-10 h-10 rounded-full transition-all flex items-center justify-center",
                    selectedColor === color && "ring-2 ring-offset-2 ring-zinc-400"
                  )}
                  style={{ backgroundColor: color }}
                >
                  {selectedColor === color && (
                    <Check className="w-5 h-5 text-white" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={handleClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-emerald-500 hover:bg-emerald-600"
              disabled={!name.trim()}
            >
              {editFolder ? 'Save Changes' : 'Create Folder'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
