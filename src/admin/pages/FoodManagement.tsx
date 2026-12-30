import { useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  PencilLine,
  Plus,
  Search,
  Tags,
  Trash2,
  UtensilsCrossed,
  X,
  XCircle,
} from 'lucide-react';
import type { DietaryType, FoodItem } from '../../types';
import { StatCard } from '../components/StatCard';
import { useAdminCatalog } from '../context/AdminCatalogContext';
import type { ManagedFoodItem } from '../context/AdminCatalogContext';
import { paginateItems } from '../utils/adminOrderFilters';
import './FoodManagement.css';

interface FoodManagementProps {
  onNotify: (message: string) => void;
}

interface FoodFormState {
  name: string;
  restaurantId: string;
  category: string;
  price: string;
  dietary: DietaryType;
  description: string;
  preparationTime: string;
  image: string;
}

const PAGE_SIZE = 12;

const DEFAULT_FOOD_IMAGE =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';

export function FoodManagement({ onNotify }: FoodManagementProps) {
  const {
    restaurants,
    foods,
    categories,
    addFood,
    updateFood,
    deleteFood,
    toggleFoodAvailability,
    addCategory,
  } = useAdminCatalog();

  const [query, setQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [dietaryFilter, setDietaryFilter] = useState<'all' | DietaryType>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<
    'all' | 'available' | 'unavailable'
  >('all');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [newCategoryName, setNewCategoryName] = useState<string>('');
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingFood, setEditingFood] = useState<ManagedFoodItem | null>(null);
  const [form, setForm] = useState<FoodFormState>({
    name: '',
    restaurantId: restaurants[0]?.id ?? '',
    category: categories[0] ?? 'Biryani',
    price: '249',
    dietary: 'veg',
    description: '',
    preparationTime: '20 min',
    image: '',
  });
  const [formError, setFormError] = useState<string>('');
  const [deletingFood, setDeletingFood] = useState<ManagedFoodItem | null>(null);

  const counts = useMemo(() => {
    let available = 0;
    let veg = 0;
    for (const f of foods) {
      if (f.isAvailable) available += 1;
      if (f.dietary === 'veg') veg += 1;
    }
    return {
      total: foods.length,
      available,
      unavailable: foods.length - available,
      veg,
      categories: categories.length,
    };
  }, [foods, categories.length]);

  const filteredFoods = useMemo(() => {
    const q = query.trim().toLowerCase();
    return foods.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (dietaryFilter !== 'all' && item.dietary !== dietaryFilter) {
        return false;
      }
      if (availabilityFilter === 'available' && !item.isAvailable) return false;
      if (availabilityFilter === 'unavailable' && item.isAvailable) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.restaurantName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [foods, query, categoryFilter, dietaryFilter, availabilityFilter]);

  const pagination = useMemo(
    () => paginateItems(filteredFoods, currentPage, PAGE_SIZE),
    [filteredFoods, currentPage]
  );

  const openAddModal = () => {
    setEditingFood(null);
    setForm({
      name: '',
      restaurantId: restaurants[0]?.id ?? '',
      category: categories[0] ?? 'Biryani',
      price: '249',
      dietary: 'veg',
      description: '',
      preparationTime: '20 min',
      image: '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (item: ManagedFoodItem) => {
    setEditingFood(item);
    setForm({
      name: item.name,
      restaurantId: item.restaurantId,
      category: item.category,
      price: String(item.price),
      dietary: item.dietary,
      description: item.description,
      preparationTime: item.preparationTime,
      image: item.image,
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Please upload a valid image file (PNG, JPG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, image: reader.result as string }));
        setFormError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = form.name.trim();
    const price = Number(form.price);
    const restaurant = restaurants.find((r) => r.id === form.restaurantId);

    if (name.length < 2) {
      setFormError('Dish name must be at least 2 characters.');
      return;
    }
    if (!restaurant) {
      setFormError('Please select a valid restaurant.');
      return;
    }
    if (Number.isNaN(price) || price <= 0) {
      setFormError('Please enter a valid positive price.');
      return;
    }

    const image = form.image.trim() || DEFAULT_FOOD_IMAGE;

    if (editingFood) {
      const updated: FoodItem = {
        ...editingFood,
        name,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        category: form.category,
        price: Math.round(price),
        dietary: form.dietary,
        description:
          form.description.trim() || `Freshly prepared ${name} from ${restaurant.name}.`,
        preparationTime: form.preparationTime.trim() || '20 min',
        image,
      };
      updateFood(updated);
      onNotify(`Updated dish "${name}".`);
    } else {
      const newFood: FoodItem = {
        id: `food-admin-${Date.now()}`,
        name,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        category: form.category,
        price: Math.round(price),
        dietary: form.dietary,
        description:
          form.description.trim() || `Freshly prepared ${name} from ${restaurant.name}.`,
        preparationTime: form.preparationTime.trim() || '20 min',
        image,
        rating: 4.5,
        reviewCount: 0,
      };
      addFood(newFood);
      onNotify(`Added dish "${name}" to ${form.category}.`);
    }

    setFormOpen(false);
  };

  const handleAddCategory = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    const added = addCategory(trimmed);
    if (!added) {
      onNotify(`Category "${trimmed}" already exists.`);
      return;
    }
    setNewCategoryName('');
    onNotify(`Created category "${trimmed}".`);
  };

  const handleConfirmDelete = () => {
    if (!deletingFood) return;
    deleteFood(deletingFood.id);
    onNotify(`Deleted dish "${deletingFood.name}".`);
    setDeletingFood(null);
  };

  return (
    <div className="admin-food-page">
      <section className="admin-kpi-grid" aria-label="Menu KPIs">
        <StatCard
          title="Total Dishes"
          value={counts.total.toLocaleString('en-IN')}
          subtitle={`${counts.veg} veg · ${counts.total - counts.veg} non-veg`}
          icon={<UtensilsCrossed size={20} />}
          tone="orange"
        />
        <StatCard
          title="Available Items"
          value={counts.available.toLocaleString('en-IN')}
          subtitle="Active for ordering"
          icon={<CheckCircle2 size={20} />}
          tone="green"
        />
        <StatCard
          title="Unavailable"
          value={counts.unavailable.toLocaleString('en-IN')}
          subtitle="Temporarily paused"
          icon={<XCircle size={20} />}
          tone="rose"
        />
        <StatCard
          title="Menu Categories"
          value={counts.categories.toString()}
          subtitle="Manage & add categories below"
          icon={<Tags size={20} />}
          tone="indigo"
        />
      </section>

      {/* Quick Category Manager */}
      <section className="admin-panel category-bar">
        <div className="category-bar__chips">
          <span className="category-bar__label">Categories:</span>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`cat-chip ${categoryFilter === cat ? 'cat-chip--active' : ''}`}
              onClick={() => {
                setCategoryFilter((prev) => (prev === cat ? 'all' : cat));
                setCurrentPage(1);
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <form className="category-bar__form" onSubmit={handleAddCategory}>
          <input
            type="text"
            placeholder="New category..."
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            aria-label="New food category name"
          />
          <button type="submit" className="btn btn-outline category-bar__btn">
            <Plus size={14} /> Add
          </button>
        </form>
      </section>

      {/* Menu Table Panel */}
      <section className="admin-panel">
        <div className="catalog-toolbar">
          <div className="orders-search">
            <Search size={16} className="orders-search__icon" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search dish, restaurant, or category..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Search food items"
            />
          </div>

          <div className="catalog-toolbar__right">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={dietaryFilter}
              onChange={(e) => {
                setDietaryFilter(e.target.value as 'all' | DietaryType);
                setCurrentPage(1);
              }}
              aria-label="Filter by dietary type"
            >
              <option value="all">Veg &amp; Non-Veg</option>
              <option value="veg">Veg Only</option>
              <option value="non-veg">Non-Veg Only</option>
            </select>

            <select
              value={availabilityFilter}
              onChange={(e) => {
                setAvailabilityFilter(
                  e.target.value as 'all' | 'available' | 'unavailable'
                );
                setCurrentPage(1);
              }}
              aria-label="Filter by availability"
            >
              <option value="all">All Availability</option>
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
            </select>

            <button
              type="button"
              className="btn btn-primary catalog-add-btn"
              onClick={openAddModal}
            >
              <Plus size={16} /> Add Food Item
            </button>
          </div>
        </div>

        {pagination.totalItems === 0 ? (
          <div className="admin-empty-state">
            <strong>No dishes match your filters</strong>
            <span>Try clearing your search or add a new menu item.</span>
          </div>
        ) : (
          <>
            <div className="admin-table-wrap">
              <table className="admin-table food-mgmt-table">
                <thead>
                  <tr>
                    <th>Dish</th>
                    <th>Restaurant</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th>Price</th>
                    <th>Availability</th>
                    <th className="order-table__actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pagination.items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="rest-cell">
                          <img src={item.image} alt={item.name} />
                          <div>
                            <strong>{item.name}</strong>
                            <span>{item.preparationTime}</span>
                          </div>
                        </div>
                      </td>
                      <td>{item.restaurantName}</td>
                      <td>
                        <span className="cuisine-tag">{item.category}</span>
                      </td>
                      <td>
                        <span
                          className={`diet-pill diet-pill--${item.dietary}`}
                        >
                          {item.dietary === 'veg' ? 'Veg' : 'Non-Veg'}
                        </span>
                      </td>
                      <td>
                        <strong>₹{item.price}</strong>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`avail-toggle ${
                            item.isAvailable
                              ? 'avail-toggle--on'
                              : 'avail-toggle--off'
                          }`}
                          onClick={() => {
                            toggleFoodAvailability(item.id);
                            onNotify(
                              `"${item.name}" marked as ${
                                item.isAvailable ? 'unavailable' : 'available'
                              }.`
                            );
                          }}
                        >
                          {item.isAvailable ? 'Available' : 'Unavailable'}
                        </button>
                      </td>
                      <td className="order-table__actions-col">
                        <div className="order-table__actions">
                          <button
                            type="button"
                            className="ord-action-btn ord-action-btn--primary"
                            title="Edit food item"
                            onClick={() => openEditModal(item)}
                          >
                            <PencilLine size={15} />
                          </button>
                          <button
                            type="button"
                            className="ord-action-btn ord-action-btn--danger"
                            title="Delete food item"
                            onClick={() => setDeletingFood(item)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="order-pagination">
              <span className="order-pagination__info">
                Showing <strong>{pagination.startIndex}</strong>–
                <strong>{pagination.endIndex}</strong> of{' '}
                <strong>{pagination.totalItems}</strong> dishes
              </span>

              <div className="order-pagination__controls">
                <button
                  type="button"
                  className="page-btn"
                  disabled={pagination.page <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={15} /> Prev
                </button>
                <span className="food-page-indicator">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  className="page-btn"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))
                  }
                >
                  Next <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Add / Edit Food Modal */}
      {formOpen && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setFormOpen(false)}
        >
          <div
            className="admin-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal__head">
              <div>
                <h2>{editingFood ? 'Edit Food Item' : 'Add Food Item'}</h2>
                <p>Supports both image URLs and local image uploads.</p>
              </div>
              <button
                type="button"
                className="admin-modal__close"
                onClick={() => setFormOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <form className="admin-modal__body" onSubmit={handleSave}>
              <div className="admin-form-field">
                <label htmlFor="food-name">Dish Name</label>
                <input
                  id="food-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Paneer Tikka Biryani"
                />
              </div>

              <div className="admin-form-row-2">
                <div className="admin-form-field">
                  <label htmlFor="food-restaurant">Restaurant</label>
                  <select
                    id="food-restaurant"
                    value={form.restaurantId}
                    onChange={(e) =>
                      setForm({ ...form, restaurantId: e.target.value })
                    }
                  >
                    {restaurants.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-form-field">
                  <label htmlFor="food-category">Category</label>
                  <select
                    id="food-category"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="admin-form-row-2">
                <div className="admin-form-field">
                  <label htmlFor="food-price">Price (₹)</label>
                  <input
                    id="food-price"
                    type="number"
                    min={1}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </div>

                <div className="admin-form-field">
                  <label htmlFor="food-dietary">Dietary Type</label>
                  <select
                    id="food-dietary"
                    value={form.dietary}
                    onChange={(e) =>
                      setForm({ ...form, dietary: e.target.value as DietaryType })
                    }
                  >
                    <option value="veg">Vegetarian</option>
                    <option value="non-veg">Non-Vegetarian</option>
                  </select>
                </div>
              </div>

              <div className="admin-form-field">
                <label htmlFor="food-prep">Preparation Time</label>
                <input
                  id="food-prep"
                  type="text"
                  value={form.preparationTime}
                  onChange={(e) =>
                    setForm({ ...form, preparationTime: e.target.value })
                  }
                  placeholder="e.g. 20 min"
                />
              </div>

              <div className="admin-form-field">
                <label htmlFor="food-desc">Description</label>
                <textarea
                  id="food-desc"
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Short appetizing description..."
                />
              </div>

              <div className="admin-form-field">
                <label htmlFor="food-image">Food Image URL or Upload</label>
                <div className="food-image-inputs">
                  <input
                    id="food-image"
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="https://..."
                  />
                  <label className="food-upload-btn">
                    <ImagePlus size={15} /> Upload
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      hidden
                    />
                  </label>
                </div>
                {form.image && (
                  <img
                    src={form.image}
                    alt="Preview"
                    className="food-upload-preview"
                  />
                )}
              </div>

              {formError && (
                <p className="admin-modal__error" role="alert">
                  {formError}
                </p>
              )}

              <div className="admin-modal__foot">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setFormOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingFood ? 'Save Changes' : 'Add Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingFood && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeletingFood(null)}
        >
          <div
            className="admin-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal__head">
              <div>
                <h2>Delete Food Item</h2>
                <p>{deletingFood.name}</p>
              </div>
              <button
                type="button"
                className="admin-modal__close"
                onClick={() => setDeletingFood(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <div className="admin-modal__body">
              <p className="admin-modal__warn">
                Remove <strong>{deletingFood.name}</strong> from the admin menu
                list?
              </p>
              <div className="admin-modal__foot">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setDeletingFood(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-danger-solid"
                  onClick={handleConfirmDelete}
                >
                  Delete Item
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
