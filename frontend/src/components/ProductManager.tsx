import React, { useState, useEffect, useRef } from 'react';
import { X, Plus, Trash2, UploadCloud, AlertCircle, Package } from 'lucide-react';
import api, { getImageUrl } from '@/lib/api';
import { Product, Category, ProductVariant } from '@/lib/types';

interface ProductManagerProps {
  product?: Product | null;
  onSave: () => void;
  onCancel: () => void;
}

export default function ProductManager({ product, onSave, onCancel }: ProductManagerProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCats, setLoadingCats] = useState(true);

  // Form State
  const [title, setTitle] = useState(product?.title || '');
  const [description, setDescription] = useState(product?.description || '');
  const [price, setPrice] = useState(product?.price?.toString() || '');
  const [stock, setStock] = useState(product?.stock?.toString() || '100');
  const [categoryId, setCategoryId] = useState(product?.category_id || '');
  const [attributes, setAttributes] = useState<{key: string, value: string}[]>(
    product?.attributes 
      ? Object.entries(product.attributes).map(([k, v]) => ({ key: k, value: String(v) }))
      : [{ key: '', value: '' }]
  );
  
  // File Upload State
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Status State
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/api/v1/categories');
        setCategories(res.data);
        if (!product?.category_id && res.data.length > 0) {
          setCategoryId(res.data[0].id);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      } finally {
        setLoadingCats(false);
      }
    };
    fetchCategories();
  }, [product]);

  const handleAddAttribute = () => {
    setAttributes([...attributes, { key: '', value: '' }]);
  };

  const handleUpdateAttribute = (index: number, field: 'key' | 'value', val: string) => {
    const newAttrs = [...attributes];
    newAttrs[index][field] = val;
    setAttributes(newAttrs);
  };

  const handleRemoveAttribute = (index: number) => {
    setAttributes(attributes.filter((_, i) => i !== index));
  };

  const isValidNumber = (val: string) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title) return setError('Title is required.');
    if (!isValidNumber(price)) return setError('Valid price is required.');
    if (!isValidNumber(stock)) return setError('Valid stock is required.');

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('stock', stock);
      if (categoryId) formData.append('category_id', categoryId);

      // Compact attributes
      const finalAttrs: Record<string, string> = {};
      attributes.forEach(attr => {
        if (attr.key.trim() && attr.value.trim()) {
          finalAttrs[attr.key.trim()] = attr.value.trim();
        }
      });
      formData.append('attributes', JSON.stringify(finalAttrs));

      // Append image URL string if provided
      const imgUrlAttr = attributes.find(a => a.key === '_image_url' && a.value.trim());
      if (imgUrlAttr) {
        formData.append('image_url', imgUrlAttr.value.trim());
      }

      // Append files
      files.forEach(file => {
        formData.append('images', file);
      });

      if (product) {
        await api.put(`/api/products/${product.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' } // browser will set boundary automatically
        });
      } else {
        await api.post('/api/products', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      onSave(); // Trigger parent refresh
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || 'An error occurred while saving the product.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6 bg-slate-900/70 backdrop-blur-md overflow-y-auto pt-20 pb-12">
      <div className="bg-white border border-[#E8D89A] rounded-2xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 relative max-h-[85vh] overflow-y-auto my-auto animate-in fade-in zoom-in-95 duration-200">
        
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-amber-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#FAF5E8] border border-[#E8D89A] flex items-center justify-center text-[#B8860B]">
              <Package className="w-4.5 h-4.5" />
            </div>
            <h2 className="text-xl font-serif font-bold text-[#1A1A1A]">
              {product ? 'Edit Saree Product' : 'Add New Saree Product'}
            </h2>
          </div>
          <button onClick={onCancel} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-widest">Saree Product Title*</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Mangalagiri Pure Silk Saree with Zari Border"
                className="w-full px-4 py-2.5 bg-[#FFFDF8] border border-slate-200 rounded-xl text-sm text-slate-800 focus:ring-2 focus:ring-[#B8860B]/20 focus:border-[#B8860B] transition-all outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-widest">Base Price (₹)*</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-widest">Initial Stock*</label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-widest">Category</label>
              {loadingCats ? (
                <div className="w-full px-4 py-2.5 bg-slate-100 rounded-xl animate-pulse h-[42px]"></div>
              ) : (
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                >
                  <option value="">Select a Category...</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              )}
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-widest">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-widest block">Product Images</label>
            
            {/* Direct Image URL input option */}
            <div className="space-y-1.5">
              <span className="text-[11px] text-slate-500 font-medium">Option A: Image URL Link</span>
              <input
                type="text"
                placeholder="https://images.unsplash.com/... or image link"
                value={attributes.find(a => a.key === '_image_url')?.value || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  const idx = attributes.findIndex(a => a.key === '_image_url');
                  if (idx >= 0) {
                    handleUpdateAttribute(idx, 'value', val);
                  } else {
                    setAttributes([...attributes, { key: '_image_url', value: val }]);
                  }
                }}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none focus:ring-2 focus:ring-[#B8860B]/20 focus:border-[#B8860B]"
              />
            </div>

            <div className="text-[11px] text-slate-400 font-semibold text-center uppercase tracking-wider my-2">OR</div>

            {/* Local File Upload zone */}
            <span className="text-[11px] text-slate-500 font-medium block">Option B: Upload Image File</span>
            <div 
              className="border-2 border-dashed border-amber-200 bg-[#FFFDF8] rounded-xl p-6 text-center cursor-pointer hover:bg-[#FAF5E8] hover:border-[#B8860B] transition-all"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadCloud className="w-8 h-8 mx-auto text-[#B8860B] mb-2" />
              <p className="text-sm text-slate-700 font-semibold">Click to upload saree image from your computer</p>
              <p className="text-xs text-slate-400 mt-1">PNG, JPG, WEBP saved to local storage folder</p>
              <input 
                type="file" 
                multiple 
                accept="image/*"
                className="hidden" 
                ref={fileInputRef}
                onChange={(e) => {
                  if (e.target.files) {
                    setFiles(Array.from(e.target.files));
                  }
                }}
              />
            </div>
            
            {files.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {files.map((f, i) => (
                   <div key={i} className="text-xs bg-[#FAF5E8] border border-amber-200 text-slate-700 px-3 py-1.5 rounded-lg flex items-center gap-2 font-medium">
                     <span className="truncate max-w-[140px]">{f.name}</span>
                     <button type="button" onClick={() => setFiles(files.filter((_, idx) => idx !== i))} className="text-slate-400 hover:text-rose-500">
                       <X className="w-3 h-3" />
                     </button>
                   </div>
                ))}
              </div>
            )}

            {product?.images && product.images.length > 0 && (
              <div className="mt-3">
                 <p className="text-[10px] text-slate-400 mb-2 uppercase tracking-widest font-semibold">Existing Images</p>
                 <div className="flex gap-2 text-xs">
                   {product.images.map(img => (
                     <div key={img.id} className="w-14 h-14 rounded-lg border border-amber-200 overflow-hidden shadow-sm">
                       <img src={getImageUrl(img.image_url)} alt="product" className="w-full h-full object-cover" />
                     </div>
                   ))}
                 </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100">
             <div className="flex items-center justify-between mb-3">
               <label className="text-xs font-semibold text-slate-600 uppercase tracking-widest">Dynamic Attributes</label>
               <button 
                 type="button" 
                 onClick={handleAddAttribute}
                 className="text-xs flex items-center gap-1 text-emerald-600 font-medium hover:text-emerald-700"
               >
                 <Plus className="w-3.5 h-3.5" /> Add Field
               </button>
             </div>
             
             <div className="space-y-2">
               {attributes.map((attr, index) => (
                 <div key={index} className="flex items-center gap-2">
                   <input
                     type="text"
                     placeholder="e.g. Color, RAM"
                     value={attr.key}
                     onChange={(e) => handleUpdateAttribute(index, 'key', e.target.value)}
                     className="w-1/3 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                   />
                   <input
                     type="text"
                     placeholder="Value"
                     value={attr.value}
                     onChange={(e) => handleUpdateAttribute(index, 'value', e.target.value)}
                     className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                   />
                   <button 
                     type="button"
                     onClick={() => handleRemoveAttribute(index)}
                     className="p-2 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 transition-colors"
                   >
                     <Trash2 className="w-4 h-4" />
                   </button>
                 </div>
               ))}
               {attributes.length === 0 && (
                 <p className="text-xs text-slate-400">No dynamic attributes added.</p>
               )}
             </div>
          </div>

          <div className="pt-6 border-t border-slate-100 mt-8 flex justify-end gap-3">
             <button type="button" onClick={onCancel} className="btn-secondary px-6">
               Cancel
             </button>
             <button type="submit" disabled={submitting} className="btn-primary px-8">
               {submitting ? 'Saving...' : 'Save Product'}
             </button>
          </div>
          
        </form>
      </div>
    </div>
  );
}
