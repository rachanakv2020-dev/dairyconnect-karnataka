import { useCallback, useEffect, useState } from 'react';
import { useToast } from '../context/ToastContext';

/**
 * Reusable CRUD data-fetching hook handling loading, error, refresh, create, update, and delete.
 */
export function useResource(service, label = 'item') {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await service.list();
      setItems(Array.isArray(data) ? data : data?.items || []);
    } catch (err) {
      setError(err.message || `Failed to load ${label}s.`);
    } finally {
      setLoading(false);
    }
  }, [service, label]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const createItem = async (payload) => {
    const created = await service.create(payload);
    setItems((prev) => [created, ...prev]);
    showToast(`${label} created successfully.`, 'success');
    return created;
  };

  const updateItem = async (id, payload, toastMsg) => {
    const updated = await service.update(id, payload);
    setItems((prev) => prev.map((x) => (x.id === id ? updated : x)));
    showToast(toastMsg || `${label} updated successfully.`, 'success');
    return updated;
  };

  const removeItem = async (id) => {
    await service.remove(id);
    setItems((prev) => prev.filter((x) => x.id !== id));
    showToast(`${label} deleted.`, 'success');
  };

  return { items, setItems, loading, error, refresh: fetchAll, createItem, updateItem, removeItem };
}
