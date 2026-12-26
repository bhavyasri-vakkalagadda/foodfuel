import React, { useState, useEffect, useContext, useMemo } from 'react';
import { db } from '../firebase';
import { collection, getDocs, doc, updateDoc, deleteDoc, addDoc, onSnapshot } from 'firebase/firestore';
import { StoreContext } from '../storeContext';
import { Navigate } from 'react-router-dom';
import { formatMoney, formatPrice, parsePrice } from '../utils/price';
import { isValidImageUrl } from '../utils/validation';
import { menuItems as localMenu, seedMenu, syncMenuToFirestore } from '../menuSeed';
import fallbackFoodImg from '../assets/chocolate.jpg';
import {
  PackageIcon,
  TrendingUpIcon,
  ClockIcon,
  CheckCircleIcon,
  UsersIcon,
  SearchIcon,
  EditIcon,
  TrashIcon,
  AlertTriangleIcon,
  PlusIcon,
} from '../component/Icons';
import './Admin.css';

const MENU_CATEGORIES = [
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

const ORDER_STATUSES = ['All', 'Pending', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];

function Admin() {
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeUserIds, setActiveUserIds] = useState(() => new Set());
  const [wishlistCounts, setWishlistCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const { isAdmin, authLoading, showToast } = useContext(StoreContext);

  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [menuFormError, setMenuFormError] = useState('');
  const [menuSearch, setMenuSearch] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [menuForm, setMenuForm] = useState({
    name: '',
    price: '',
    type: 'Ice Creams',
    img: '',
    outOfStock: false,
  });

  useEffect(() => {
    const fetchAllData = async () => {
      if (!isAdmin) return;
      setLoading(true);
      try {
        let ordersList = [];
        try {
          const ordersSnap = await getDocs(collection(db, 'orders'));
          ordersList = ordersSnap.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));
        } catch (err) {
          console.warn('Could not fetch orders from Firestore:', err);
        }

        const localOrders = JSON.parse(localStorage.getItem('localOrders') || '[]').map((o) => {
          const d = o.timestamp?.seconds
            ? new Date(o.timestamp.seconds * 1000)
            : new Date(o.timestamp || Date.now());
          return {
            ...o,
            timestamp: {
              toDate: () => d,
              seconds: Math.floor(d.getTime() / 1000),
            },
          };
        });

        const allOrders = [...ordersList, ...localOrders];
        allOrders.sort((a, b) => {
          const tA = a.timestamp?.toDate() || new Date(0);
          const tB = b.timestamp?.toDate() || new Date(0);
          return tB - tA;
        });
        setOrders(allOrders);

        let menuList = [];
        try {
          const menuSnap = await getDocs(collection(db, 'menuItems'));
          menuList = menuSnap.docs.map((docSnap) => ({ ...docSnap.data(), docId: docSnap.id }));
        } catch (err) {
          console.warn('Could not fetch menu items from Firestore:', err);
        }

        if (menuList.length === 0) {
          try {
            await seedMenu();
            const menuSnap = await getDocs(collection(db, 'menuItems'));
            menuList = menuSnap.docs.map((docSnap) => ({ ...docSnap.data(), docId: docSnap.id }));
          } catch (seedErr) {
            console.error('Failed to seed menu items to Firestore, falling back to local:', seedErr);
            const localOutOfStockIds = JSON.parse(localStorage.getItem('localOutOfStockIds') || '[]');
            menuList = localMenu.map((i) => ({
              ...i,
              outOfStock: localOutOfStockIds.includes(i.id),
            }));
          }
        }
        menuList.sort((a, b) => (a.id || 0) - (b.id || 0));
        setMenuItems(menuList);

        let usersList = [];
        try {
          const usersSnap = await getDocs(collection(db, 'users'));
          usersList = usersSnap.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));
        } catch (err) {
          console.warn('Could not fetch users from Firestore:', err);
        }

        const localUsers = JSON.parse(localStorage.getItem('localUsers') || '[]').map((u) => {
          const d = new Date(u.joinDate);
          return {
            ...u,
            id: u.uid,
            joinDate: {
              toDate: () => d,
            },
          };
        });

        const byUid = new Map();
        usersList.forEach((u) => {
          const key = u.uid || u.id;
          if (key) byUid.set(key, { ...u, id: key });
        });
        localUsers.forEach((u) => {
          if (u.id && !byUid.has(u.id)) byUid.set(u.id, u);
        });
        const allUsers = Array.from(byUid.values());
        allUsers.sort((a, b) => {
          const tA = a.joinDate?.toDate ? a.joinDate.toDate() : new Date(0);
          const tB = b.joinDate?.toDate ? b.joinDate.toDate() : new Date(0);
          return tB - tA;
        });
        setUsers(allUsers);
      } catch (error) {
        console.error('Error fetching admin data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (!authLoading && isAdmin) {
      fetchAllData();
    }
  }, [isAdmin, authLoading]);

  // Real-time Active Users & Wishlists listeners for Admin
  useEffect(() => {
    if (authLoading || !isAdmin) return undefined;

    const unsubActive = onSnapshot(
      collection(db, 'activeUsers'),
      (snap) => {
        const nextIds = new Set();
        snap.docs.forEach((d) => {
          const data = d.data();
          if (data?.isOnline !== false) {
            nextIds.add(data?.uid || d.id);
          }
        });
        setActiveUserIds(nextIds);
      },
      (err) => console.warn('Active users snapshot error:', err)
    );

    const unsubWishlists = onSnapshot(
      collection(db, 'wishlists'),
      (snap) => {
        const counts = {};
        snap.docs.forEach((d) => {
          const items = d.data()?.items;
          counts[d.id] = Array.isArray(items) ? items.length : 0;
        });
        setWishlistCounts(counts);
      },
      (err) => console.warn('Wishlists snapshot error:', err)
    );

    return () => {
      unsubActive();
      unsubWishlists();
    };
  }, [isAdmin, authLoading]);

  const handleSyncMenuToCloud = async () => {
    setLoading(true);
    try {
      const count = await syncMenuToFirestore();
      const menuSnap = await getDocs(collection(db, 'menuItems'));
      const synced = menuSnap.docs
        .map((docSnap) => ({ ...docSnap.data(), docId: docSnap.id }))
        .sort((a, b) => (a.id || 0) - (b.id || 0));
      setMenuItems(synced);
      showToast?.(`Synced ${count} INR dishes to Firebase`);
    } catch (error) {
      console.error('Error syncing menu to Firestore:', error);
      alert('Failed to sync menu to Firebase. Check your Firestore rules/connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      if (orderId.startsWith('local-')) {
        const localOrders = JSON.parse(localStorage.getItem('localOrders') || '[]');
        const updatedLocal = localOrders.map((o) =>
          o.id === orderId ? { ...o, status: newStatus } : o
        );
        localStorage.setItem('localOrders', JSON.stringify(updatedLocal));
        setOrders(orders.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order)));
        showToast?.(`Order updated to ${newStatus}`);
        return;
      }

      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, { status: newStatus });
      setOrders(orders.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order)));
      showToast?.(`Order updated to ${newStatus}`);
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Failed to update status. Please try again.');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to remove this user from the database?')) return;
    try {
      await deleteDoc(doc(db, 'users', userId));
      setUsers(users.filter((u) => u.id !== userId));
      showToast?.('Member removed');
    } catch (error) {
      console.error('Error removing user:', error);
      alert('Failed to remove user.');
    }
  };

  const validateMenuForm = () => {
    if (menuForm.name.trim().length < 2) {
      return 'Dish name must be at least 2 characters.';
    }
    if (parsePrice(menuForm.price) <= 0) {
      return 'Please enter a valid price greater than ₹0.';
    }
    if (!isValidImageUrl(menuForm.img)) {
      return 'Please enter a valid image URL starting with http:// or https://.';
    }
    return '';
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    const validationError = validateMenuForm();
    if (validationError) {
      setMenuFormError(validationError);
      return;
    }
    setMenuFormError('');
    try {
      const newItemData = {
        name: menuForm.name.trim(),
        price: formatPrice(menuForm.price),
        type: menuForm.type,
        img: menuForm.img.trim(),
        outOfStock: menuForm.outOfStock || false,
        id: Date.now(),
      };

      const docRef = await addDoc(collection(db, 'menuItems'), newItemData);
      setMenuItems([...menuItems, { ...newItemData, docId: docRef.id }]);
      setMenuForm({ name: '', price: '', type: 'Ice Creams', img: '', outOfStock: false });
      showToast?.(`${newItemData.name} added to menu`);
    } catch (error) {
      console.error('Error adding item:', error);
      alert('Failed to add menu item.');
    }
  };

  const handleEditItem = async (e) => {
    e.preventDefault();
    if (!editingItem) return;
    const validationError = validateMenuForm();
    if (validationError) {
      setMenuFormError(validationError);
      return;
    }
    setMenuFormError('');

    try {
      const updatedFields = {
        name: menuForm.name.trim(),
        price: formatPrice(menuForm.price),
        type: menuForm.type,
        img: menuForm.img.trim(),
        outOfStock: menuForm.outOfStock || false,
      };

      if (editingItem.docId) {
        const itemRef = doc(db, 'menuItems', editingItem.docId);
        await updateDoc(itemRef, updatedFields);
      } else {
        const localOutOfStock = JSON.parse(localStorage.getItem('localOutOfStockIds') || '[]');
        if (updatedFields.outOfStock) {
          if (!localOutOfStock.includes(editingItem.id)) {
            localOutOfStock.push(editingItem.id);
          }
        } else {
          const index = localOutOfStock.indexOf(editingItem.id);
          if (index > -1) {
            localOutOfStock.splice(index, 1);
          }
        }
        localStorage.setItem('localOutOfStockIds', JSON.stringify(localOutOfStock));
      }

      setMenuItems(
        menuItems.map((item) =>
          (item.docId && item.docId === editingItem.docId) || item.id === editingItem.id
            ? { ...item, ...updatedFields }
            : item
        )
      );

      setMenuForm({ name: '', price: '', type: 'Ice Creams', img: '', outOfStock: false });
      setEditingItem(null);
      setIsEditMode(false);
      showToast?.('Menu item updated');
    } catch (error) {
      console.error('Error updating item:', error);
      alert('Failed to update menu item.');
    }
  };

  const handleDeleteMenuItem = async (docId) => {
    if (!docId) {
      alert('Local seed items cannot be deleted directly without Firestore sync.');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this menu item?')) return;
    try {
      await deleteDoc(doc(db, 'menuItems', docId));
      setMenuItems(menuItems.filter((item) => item.docId !== docId));
      showToast?.('Menu item deleted');
    } catch (error) {
      console.error('Error deleting menu item:', error);
      alert('Failed to delete menu item.');
    }
  };

  const handleToggleOutOfStock = async (item) => {
    try {
      const newStatus = !item.outOfStock;
      if (item.docId) {
        const itemRef = doc(db, 'menuItems', item.docId);
        await updateDoc(itemRef, { outOfStock: newStatus });
      } else {
        const localOutOfStock = JSON.parse(localStorage.getItem('localOutOfStockIds') || '[]');
        if (newStatus) {
          if (!localOutOfStock.includes(item.id)) {
            localOutOfStock.push(item.id);
          }
        } else {
          const index = localOutOfStock.indexOf(item.id);
          if (index > -1) {
            localOutOfStock.splice(index, 1);
          }
        }
        localStorage.setItem('localOutOfStockIds', JSON.stringify(localOutOfStock));
      }
      setMenuItems(
        menuItems.map((i) =>
          (i.docId && i.docId === item.docId) || i.id === item.id ? { ...i, outOfStock: newStatus } : i
        )
      );
    } catch (error) {
      console.error('Error toggling stock status:', error);
      alert('Failed to update stock status. Please try again.');
    }
  };

  const handleResetData = async () => {
    const confirmation = window.prompt(
      "WARNING: This will delete ALL orders and ALL member profiles (except yours). This cannot be undone. Type 'RESET' to confirm."
    );
    if (confirmation !== 'RESET') return;

    setLoading(true);
    try {
      const orderSnap = await getDocs(collection(db, 'orders'));
      const orderDeletions = orderSnap.docs.map((d) => deleteDoc(doc(db, 'orders', d.id)));

      const wishlistSnap = await getDocs(collection(db, 'wishlists'));
      const wishlistDeletions = wishlistSnap.docs.map((d) => deleteDoc(doc(db, 'wishlists', d.id)));

      const userSnap = await getDocs(collection(db, 'users'));
      const userDeletions = userSnap.docs
        .filter((d) => d.data().email !== 'v.bhavyasri2001@gmail.com')
        .map((d) => deleteDoc(doc(db, 'users', d.id)));

      await Promise.all([...orderDeletions, ...wishlistDeletions, ...userDeletions]);
      alert('Database Reset Successful! All customer data has been cleared.');
      window.location.reload();
    } catch (error) {
      console.error('Error resetting data:', error);
      alert('Reset failed. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const handleCleanDuplicates = async () => {
    if (!window.confirm('This will scan the menu and remove duplicate items. Proceed?')) return;
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, 'menuItems'));
      const seen = new Set();
      const toDelete = [];

      snap.docs.forEach((d) => {
        const name = d.data().name;
        if (!name || seen.has(name)) {
          toDelete.push(d.id);
        } else {
          seen.add(name);
        }
      });

      if (toDelete.length === 0) {
        alert('No duplicates found! Your menu is already clean.');
        setLoading(false);
        return;
      }

      await Promise.all(toDelete.map((docId) => deleteDoc(doc(db, 'menuItems', docId))));
      alert(`Cleaned ${toDelete.length} duplicate item(s) from the menu!`);
      window.location.reload();
    } catch (error) {
      console.error('Error cleaning duplicates:', error);
      alert('Failed to clean duplicates.');
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'All') return orders;
    return orders.filter((o) => (o.status || 'Pending') === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const filteredMenu = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    if (!q) return menuItems;
    return menuItems.filter(
      (i) => i.name?.toLowerCase().includes(q) || i.type?.toLowerCase().includes(q)
    );
  }, [menuItems, menuSearch]);

  if (authLoading) {
    return (
      <div className="ff-admin-loading">
        <div className="ff-spinner" />
      </div>
    );
  }

  if (!isAdmin) return <Navigate to="/Home" replace />;

  const totalRevenue = orders.reduce((sum, order) => {
    if ((order.status || 'Pending').toLowerCase() === 'cancelled') return sum;
    return sum + (parseFloat(order.total) || 0);
  }, 0);

  const pendingOrders = orders.filter((o) => (o.status || 'Pending') === 'Pending').length;
  const deliveredOrders = orders.filter((o) => o.status === 'Delivered').length;

  return (
    <div className="ff-admin-page">
      <div className="ff-container">
        <div className="ff-admin-head">
          <div>
            <span className="ff-eyebrow">Operations</span>
            <h1>Admin Control Center</h1>
          </div>

          <div className="ff-admin-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'orders'}
              className={activeTab === 'orders' ? 'active' : ''}
              onClick={() => setActiveTab('orders')}
            >
              Orders ({orders.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'menu'}
              className={activeTab === 'menu' ? 'active' : ''}
              onClick={() => setActiveTab('menu')}
            >
              Menu ({menuItems.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'users'}
              className={activeTab === 'users' ? 'active' : ''}
              onClick={() => setActiveTab('users')}
            >
              Members ({users.length})
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="ff-kpi-grid">
          <div className="ff-kpi-card">
            <div className="ff-kpi-icon">
              <PackageIcon size={20} />
            </div>
            <div>
              <span>Total Orders</span>
              <strong>{orders.length}</strong>
            </div>
          </div>

          <div className="ff-kpi-card">
            <div className="ff-kpi-icon is-gold">
              <TrendingUpIcon size={20} />
            </div>
            <div>
              <span>Total Revenue</span>
              <strong>{formatMoney(totalRevenue)}</strong>
            </div>
          </div>

          <div className="ff-kpi-card">
            <div className="ff-kpi-icon is-warn">
              <ClockIcon size={20} />
            </div>
            <div>
              <span>Pending Orders</span>
              <strong>{pendingOrders}</strong>
            </div>
          </div>

          <div className="ff-kpi-card">
            <div className="ff-kpi-icon is-success">
              <CheckCircleIcon size={20} />
            </div>
            <div>
              <span>Delivered</span>
              <strong>{deliveredOrders}</strong>
            </div>
          </div>

          <div className="ff-kpi-card">
            <div className="ff-kpi-icon">
              <UsersIcon size={20} />
            </div>
            <div>
              <span>Members</span>
              <strong>{users.length}</strong>
            </div>
          </div>
        </div>

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <section className="ff-admin-section">
            <div className="ff-admin-bar">
              <h2>Customer Orders</h2>
              <div className="ff-status-filters">
                {ORDER_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`ff-filter-chip ${orderStatusFilter === st ? 'active' : ''}`}
                    onClick={() => setOrderStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="ff-admin-loading">
                <div className="ff-spinner" />
              </div>
            ) : (
              <div className="ff-table-card">
                <div className="ff-table-scroll">
                  <table className="ff-admin-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Items</th>
                        <th>Address</th>
                        <th>Total</th>
                        <th>Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((order) => {
                        const orderDate = order.timestamp?.toDate()
                          ? order.timestamp.toDate().toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'N/A';

                        const addressString = order.shippingInfo
                          ? `${order.shippingInfo.address || ''}, ${order.shippingInfo.city || ''} - ${
                              order.shippingInfo.zipCode || ''
                            } (${order.shippingInfo.phone || ''})`
                          : 'N/A';

                        const statusVal = order.status || 'Pending';
                        const statusSlug = statusVal.toLowerCase().replace(/\s+/g, '-');

                        return (
                          <tr key={order.id}>
                            <td>
                              <span className="ff-table-id">#{order.id.slice(0, 6).toUpperCase()}</span>
                            </td>
                            <td>
                              <div className="ff-table-customer">
                                <strong>{order.customerName || order.shippingInfo?.fullName || 'Guest'}</strong>
                                <span>{order.customerEmail || order.shippingInfo?.email || 'N/A'}</span>
                              </div>
                            </td>
                            <td>
                              <div className="ff-table-items">
                                {(order.items || []).map((i, idx) => (
                                  <span key={idx} className="ff-item-chip">
                                    {i.quantity}x {i.name}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td>
                              <span className="ff-table-address" title={addressString}>
                                {addressString}
                              </span>
                            </td>
                            <td>
                              <strong className="ff-table-amount">{formatMoney(order.total || 0)}</strong>
                            </td>
                            <td>
                              <span className="ff-table-date">{orderDate}</span>
                            </td>
                            <td>
                              <select
                                className={`ff-status-select is-${statusSlug}`}
                                value={statusVal}
                                onChange={(e) => handleStatusChange(order.id, e.target.value)}
                              >
                                <option value="Pending">Pending</option>
                                <option value="Preparing">Preparing</option>
                                <option value="Out for Delivery">Out for Delivery</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                        );
                      })}

                      {filteredOrders.length === 0 && (
                        <tr>
                          <td colSpan="7" className="ff-table-empty">
                            No orders match this status filter.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        )}

        {/* MENU TAB */}
        {activeTab === 'menu' && (
          <section className="ff-admin-section">
            <div className="ff-menu-admin-layout">
              <div className="ff-menu-form-card">
                <h2>{isEditMode ? 'Edit Menu Dish' : 'Add New Dish'}</h2>
                <form onSubmit={isEditMode ? handleEditItem : handleAddItem} noValidate>
                  {menuFormError && (
                    <div className="ff-form-alert" role="alert">
                      {menuFormError}
                    </div>
                  )}
                  <div className="ff-field">
                    <label htmlFor="m-name">Dish Name</label>
                    <input
                      id="m-name"
                      type="text"
                      placeholder="e.g. Belgian Nutella Waffle"
                      value={menuForm.name}
                      onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="ff-field-row">
                    <div className="ff-field">
                      <label htmlFor="m-price">Price</label>
                      <input
                        id="m-price"
                        type="text"
                        placeholder="e.g. ₹150"
                        value={menuForm.price}
                        onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })}
                        required
                      />
                    </div>
                    <div className="ff-field">
                      <label htmlFor="m-cat">Category</label>
                      <select
                        id="m-cat"
                        value={menuForm.type}
                        onChange={(e) => setMenuForm({ ...menuForm, type: e.target.value })}
                      >
                        {MENU_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="ff-field">
                    <label htmlFor="m-img">Image URL</label>
                    <input
                      id="m-img"
                      type="text"
                      placeholder="https://..."
                      value={menuForm.img}
                      onChange={(e) => setMenuForm({ ...menuForm, img: e.target.value })}
                      required
                    />
                  </div>

                  {menuForm.img && (
                    <div className="ff-img-preview">
                      <img
                        src={menuForm.img}
                        alt="Preview"
                        onError={(e) => {
                          e.currentTarget.src = fallbackFoodImg;
                        }}
                      />
                      <span>Live Image Preview</span>
                    </div>
                  )}

                  <label className="ff-stock-checkbox">
                    <input
                      type="checkbox"
                      checked={menuForm.outOfStock || false}
                      onChange={(e) => setMenuForm({ ...menuForm, outOfStock: e.target.checked })}
                    />
                    <span>Mark as Out of Stock</span>
                  </label>

                  <div className="ff-form-btn-row">
                    <button type="submit" className="ff-btn ff-btn-primary">
                      {isEditMode ? 'Save Changes' : (
                        <>
                          <PlusIcon size={16} /> Add Dish
                        </>
                      )}
                    </button>
                    {isEditMode && (
                      <button
                        type="button"
                        className="ff-btn ff-btn-secondary"
                        onClick={() => {
                          setIsEditMode(false);
                          setEditingItem(null);
                          setMenuForm({ name: '', price: '', type: 'Ice Creams', img: '', outOfStock: false });
                        }}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="ff-menu-catalog">
                <div className="ff-admin-bar">
                  <h2>Current Menu ({filteredMenu.length})</h2>
                  <div className="ff-admin-search">
                    <SearchIcon size={16} />
                    <input
                      type="text"
                      placeholder="Filter dishes..."
                      value={menuSearch}
                      onChange={(e) => setMenuSearch(e.target.value)}
                    />
                  </div>
                </div>

                {loading ? (
                  <div className="ff-admin-loading">
                    <div className="ff-spinner" />
                  </div>
                ) : (
                  <div className="ff-admin-menu-grid">
                    {filteredMenu.map((item) => (
                      <div
                        key={item.docId || item.id}
                        className={`ff-admin-dish-card ${item.outOfStock ? 'is-out' : ''}`}
                      >
                        <div className="ff-admin-dish-media">
                          <img
                            src={item.img}
                            alt={item.name}
                            onError={(e) => {
                              e.currentTarget.src = fallbackFoodImg;
                            }}
                          />
                          <button
                            type="button"
                            className={`ff-stock-pill ${item.outOfStock ? 'out' : 'in'}`}
                            onClick={() => handleToggleOutOfStock(item)}
                            title="Click to toggle stock status"
                          >
                            {item.outOfStock ? 'Out of Stock' : 'In Stock'}
                          </button>
                        </div>

                        <div className="ff-admin-dish-body">
                          <span className="ff-admin-dish-cat">{item.type}</span>
                          <h3>{item.name}</h3>
                          <p className="ff-admin-dish-price">{formatPrice(item.price)}</p>

                          <div className="ff-admin-dish-actions">
                            <button
                              type="button"
                              className="ff-mini-btn"
                              onClick={() => {
                                setEditingItem(item);
                                setMenuForm({
                                  name: item.name,
                                  price: formatPrice(item.price),
                                  type: item.type,
                                  img: item.img,
                                  outOfStock: item.outOfStock || false,
                                });
                                setIsEditMode(true);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                            >
                              <EditIcon size={14} /> Edit
                            </button>
                            <button
                              type="button"
                              className="ff-mini-btn is-danger"
                              onClick={() => handleDeleteMenuItem(item.docId)}
                            >
                              <TrashIcon size={14} /> Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <section className="ff-admin-section">
            <div className="ff-admin-bar">
              <h2>
                Registered Members ({users.length}) &middot;{' '}
                <span style={{ color: 'var(--success)' }}>{activeUserIds.size} Active Now</span>
              </h2>
            </div>

            {loading ? (
              <div className="ff-admin-loading">
                <div className="ff-spinner" />
              </div>
            ) : (
              <div className="ff-table-card">
                <div className="ff-table-scroll">
                  <table className="ff-admin-table">
                    <thead>
                      <tr>
                        <th>Member</th>
                        <th>Email</th>
                        <th>Status</th>
                        <th>Wishlist</th>
                        <th>Last Active</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => {
                        const isOnline = activeUserIds.has(user.id) || user.isOnline === true;
                        const lastActive =
                          user.lastActiveAt?.toDate?.() ||
                          user.lastLoginAt?.toDate?.() ||
                          user.joinDate?.toDate?.() ||
                          null;
                        return (
                          <tr key={user.id}>
                            <td>
                              <div className="ff-member-cell">
                                <span className="ff-member-avatar">
                                  {(user.fullName || 'U').charAt(0).toUpperCase()}
                                </span>
                                <strong>{user.fullName || 'FoodFuel User'}</strong>
                              </div>
                            </td>
                            <td>{user.email}</td>
                            <td>
                              <span
                                style={{
                                  display: 'inline-block',
                                  padding: '4px 10px',
                                  borderRadius: '999px',
                                  fontSize: '0.75rem',
                                  fontWeight: 700,
                                  background: isOnline ? 'var(--success-soft)' : 'rgba(123,130,119,0.16)',
                                  color: isOnline ? 'var(--success)' : 'var(--muted)',
                                }}
                              >
                                {isOnline ? 'Online' : 'Offline'}
                              </span>
                            </td>
                            <td>{wishlistCounts[user.id] ?? 0} saved</td>
                            <td>
                              {lastActive
                                ? lastActive.toLocaleString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })
                                : 'N/A'}
                            </td>
                            <td>
                              <button
                                type="button"
                                className="ff-mini-btn is-danger"
                                onClick={() => handleDeleteUser(user.id)}
                              >
                                <TrashIcon size={14} /> Remove
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {users.length === 0 && (
                        <tr>
                          <td colSpan="6" className="ff-table-empty">
                            No members recorded yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        )}

        {/* DANGER ZONE */}
        <section className="ff-danger-zone">
          <div className="ff-danger-head">
            <AlertTriangleIcon size={20} />
            <h2>Database Utilities &amp; Danger Zone</h2>
          </div>

          <div className="ff-danger-actions">
            <div className="ff-danger-row">
              <div>
                <strong>Sync 98 INR Dishes to Firebase</strong>
                <p>Upload or update all 98 menu dishes with Indian Rupee prices into Firestore (no duplicates).</p>
              </div>
              <button type="button" className="ff-btn ff-btn-pine" onClick={handleSyncMenuToCloud}>
                Sync Menu to Firebase
              </button>
            </div>

            <div className="ff-danger-sep" />

            <div className="ff-danger-row">
              <div>
                <strong>Clean Duplicate Menu Items</strong>
                <p>Scan the Firestore menu collection and remove items with duplicate names.</p>
              </div>
              <button type="button" className="ff-btn ff-btn-warn" onClick={handleCleanDuplicates}>
                Clean Duplicates
              </button>
            </div>

            <div className="ff-danger-sep" />

            <div className="ff-danger-row">
              <div>
                <strong>Reset Customer Database</strong>
                <p>Delete all orders, wishlists, and customer profiles (except admin). Cannot be undone.</p>
              </div>
              <button type="button" className="ff-btn ff-btn-danger" onClick={handleResetData}>
                Reset Customer Database
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Admin;
