import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { db } from '../firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { menuItems as localMenuItems } from '../menuSeed';
import { parsePrice } from '../utils/price';
import DishCard from './DishCard';
import { SearchIcon, CloseIcon } from './Icons';
import './HorizontalMenu.css';

const categories = [
  'All',
  'Ice Creams',
  'Sundaes',
  'Waffles',
  'Shakes',
  'Cakes',
  'Desserts',
  'Smoothies',
  'Shawarma',
  'Starters',
  'Pizzas',
];

function HorizontalMenu() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category');
  const validInitialCat = categories.includes(initialCat) ? initialCat : 'All';

  const [activeCategory, setActiveCategory] = useState(validInitialCat);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && categories.includes(paramCat)) {
      setActiveCategory(paramCat);
    } else if (!paramCat) {
      setActiveCategory('All');
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const querySnapshot = await getDocs(query(collection(db, 'menuItems'), orderBy('id', 'asc')));
        const items = querySnapshot.docs.map((docSnap) => ({
          ...docSnap.data(),
          docId: docSnap.id,
        }));
        if (items.length > 0) {
          setMenuItems(items);
        } else {
          const localOutOfStock = JSON.parse(localStorage.getItem('localOutOfStockIds') || '[]');
          setMenuItems(
            localMenuItems.map((i) => ({
              ...i,
              outOfStock: localOutOfStock.includes(i.id),
            }))
          );
        }
      } catch (error) {
        console.error('Error fetching menu items, falling back to local list:', error);
        const localOutOfStock = JSON.parse(localStorage.getItem('localOutOfStockIds') || '[]');
        setMenuItems(
          localMenuItems.map((i) => ({
            ...i,
            outOfStock: localOutOfStock.includes(i.id),
          }))
        );
      } finally {
        setLoading(false);
      }
    };
    fetchItems();
  }, []);

  const availableItems = useMemo(
    () => menuItems.filter((item) => !item.outOfStock),
    [menuItems]
  );

  const categoryCounts = useMemo(() => {
    const counts = { All: availableItems.length };
    availableItems.forEach((item) => {
      counts[item.type] = (counts[item.type] || 0) + 1;
    });
    return counts;
  }, [availableItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const byCat =
      activeCategory === 'All'
        ? availableItems
        : availableItems.filter((item) => item.type === activeCategory);

    const bySearch = q
      ? byCat.filter(
          (item) =>
            item.name?.toLowerCase().includes(q) || item.type?.toLowerCase().includes(q)
        )
      : byCat;

    const list = [...bySearch];
    if (sortBy === 'price-asc') {
      list.sort((a, b) => parsePrice(a.price) - parsePrice(b.price));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
    } else if (sortBy === 'name-asc') {
      list.sort((a, b) => String(a.name).localeCompare(String(b.name)));
    }
    return list;
  }, [availableItems, activeCategory, searchQuery, sortBy]);

  const handleCategorySelect = (cat) => {
    setActiveCategory(cat);
    if (cat === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category: cat });
    }
  };

  if (loading) {
    return (
      <div className="ff-container ff-menu-body">
        <div className="ff-menu-grid">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="ff-menu-skeleton-card">
              <div className="ff-skeleton ff-skel-img" />
              <div className="ff-skel-body">
                <div className="ff-skeleton ff-skel-line" />
                <div className="ff-skeleton ff-skel-line short" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="ff-container ff-menu-body">
      <div className="ff-menu-controls">
        <div className="ff-menu-tabs" role="tablist" aria-label="Menu categories">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              className={`ff-menu-tab ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => handleCategorySelect(cat)}
            >
              <span>{cat}</span>
              <span className="ff-menu-tab-count">{categoryCounts[cat] || 0}</span>
            </button>
          ))}
        </div>

        <div className="ff-menu-right-tools">
          <div className="ff-menu-search">
            <SearchIcon size={15} />
            <input
              id="menu-page-search"
              name="menuPageSearch"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search something good..."
              aria-label="Search menu"
            />
            {searchQuery && (
              <button
                type="button"
                className="ff-menu-search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <CloseIcon size={14} />
              </button>
            )}
          </div>

          <select
            className="ff-menu-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort menu items"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="ff-empty-state">
          <h2>No matching dishes</h2>
          <p>Try clearing your search or picking another category above.</p>
          <button
            type="button"
            className="ff-btn ff-btn-primary"
            onClick={() => {
              setSearchQuery('');
              handleCategorySelect('All');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="ff-menu-grid">
          {filteredItems.map((item) => (
            <DishCard key={item.docId || item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

export default HorizontalMenu;
