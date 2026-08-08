'use client';

import React from 'react';
import Image from 'next/image';
import { X, Plus, Loader2 } from 'lucide-react';

export interface EditFormState {
  title: string;
  category: string;
  condition: string;
  price: string | number;
  phone: string;
  brand: string;
  ram: string;
  storage: string;
  processor: string;
  os: string;
  screen_size: string;
  description: string;
}

interface EditAdModalProps {
  isOpen: boolean;
  onClose: () => void;
  editForm: EditFormState;
  editImages: string[];
  isUpdating: boolean;
  uploadingImage: boolean;
  handleEditChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => void;
  handleImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleRemoveEditImage: (index: number) => void;
  handleUpdateAd: (e: React.FormEvent) => void;
}

export default function EditAdModal({
  isOpen,
  onClose,
  editForm,
  editImages,
  isUpdating,
  uploadingImage,
  handleEditChange,
  handleImageUpload,
  handleRemoveEditImage,
  handleUpdateAd,
}: EditAdModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-gray-200 flex items-center justify-between bg-gray-50">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Edit Gadget Listing</h2>
            <p className="text-xs text-gray-500">Update specs, pricing, and media.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-200 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleUpdateAd} className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Ad Title */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Ad Title *
              </label>
              <input
                type="text"
                name="title"
                value={editForm.title}
                onChange={handleEditChange}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Category *
              </label>
              <select
                name="category"
                value={editForm.category}
                onChange={handleEditChange}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Category</option>
                <option value="phones">Phones</option>
                <option value="laptops">Laptops</option>
                <option value="consoles">Consoles</option>
                <option value="accessories">Accessories</option>
              </select>
            </div>

            {/* Condition */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Condition *
              </label>
              <select
                name="condition"
                value={editForm.condition}
                onChange={handleEditChange}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Condition</option>
                <option value="Brand New">Brand New</option>
                <option value="UK Used">UK Used</option>
                <option value="Nigerian Used">Nigerian Used</option>
              </select>
            </div>

            {/* Price */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Price (₦) *
              </label>
              <input
                type="number"
                name="price"
                value={editForm.price}
                onChange={handleEditChange}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Phone Number
              </label>
              <input
                type="text"
                name="phone"
                value={editForm.phone}
                onChange={handleEditChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Brand */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Brand
              </label>
              <input
                type="text"
                name="brand"
                value={editForm.brand}
                onChange={handleEditChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* RAM */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                RAM
              </label>
              <input
                type="text"
                name="ram"
                value={editForm.ram}
                onChange={handleEditChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Storage */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Storage
              </label>
              <input
                type="text"
                name="storage"
                value={editForm.storage}
                onChange={handleEditChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Processor */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Processor
              </label>
              <input
                type="text"
                name="processor"
                value={editForm.processor}
                onChange={handleEditChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* OS */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Operating System
              </label>
              <input
                type="text"
                name="os"
                value={editForm.os}
                onChange={handleEditChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Screen Size */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Screen Size
              </label>
              <input
                type="text"
                name="screen_size"
                value={editForm.screen_size}
                onChange={handleEditChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Description */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Description
              </label>
              <textarea
                name="description"
                rows={4}
                value={editForm.description}
                onChange={handleEditChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Image Gallery */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700 uppercase mb-2">
                Listing Images
              </label>
              <div className="flex flex-wrap gap-3 mb-3">
                {editImages.map((url, idx) => (
                  <div
                    key={idx}
                    className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200 group bg-gray-50"
                  >
                    <Image src={url} alt={`Upload ${idx}`} fill className="object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveEditImage(idx)}
                      className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-md"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}

                <label className="w-20 h-20 rounded-xl border-2 border-dashed border-gray-300 hover:border-blue-500 flex flex-col items-center justify-center cursor-pointer bg-gray-50 hover:bg-blue-50/20 transition-all">
                  {uploadingImage ? (
                    <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                  ) : (
                    <>
                      <Plus className="w-5 h-5 text-gray-400" />
                      <span className="text-[10px] text-gray-500 font-semibold mt-1">
                        Add Image
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUpdating}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-colors shadow-sm disabled:opacity-50 cursor-pointer flex items-center gap-2"
            >
              {isUpdating && <Loader2 className="w-4 h-4 animate-spin" />}
              {isUpdating ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}