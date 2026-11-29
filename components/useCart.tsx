'use client'

import { useState, useEffect, useCallback } from 'react'

export interface CartItem {
  id: string | number;
  name: string;
  price?: number | null;
  quantity: number;
}

export const useCart = (storeId: string) => {
  const storageKey = `JBcart_${storeId}`;
  // 1. Inicializa vazio para bater com a renderização do servidor (SSR)
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  // 2. Carrega do localStorage apenas no navegador (Client-side)
  useEffect(() => {
    if (!storeId) return;
    
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      } else {
        setItems([]);
      }
    } catch (error) {
      console.error('Error loading cart from localStorage:', error);
      setItems([]);
    } finally {
      setIsLoaded(true);
    }
  }, [storeId, storageKey]);
  // 3. Sincroniza alterações com o localStorage somente após o carregamento inicial
  useEffect(() => {
    if (!isLoaded || !storeId) return;

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(items));
    } catch (error) {
      console.error('Error saving cart to localStorage:', error);
    }
  }, [items, isLoaded, storeId, storageKey]);
  const addItem = useCallback((product: Omit<CartItem, 'quantity'>, quantity: number = 1) => {
    setItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.id === product.id);
      if (existingIndex !== -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [...prev, { ...product, quantity }];
    });
  }, []);
  // Atualizar quantidade diretamente (remove se chegar a 0)
  const updateQuantity = useCallback((productId: string | number, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.id !== productId));
      return;
    }
    setItems((prev) => 
      prev.map((item) => 
        item.id === productId ? { ...item, quantity } : item
      )
    );
  }, []);
  // Remover item específico
  const removeItem = useCallback((productId: string | number) => {
    setItems((prev) => prev.filter((item) => item.id !== productId));
  }, []);

  // Limpar carrinho da loja atual
  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  // Totais derivados
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

  const totalPrice = items.reduce((acc, item) => {
    if (typeof item.price === 'number') {
      return acc + item.price * item.quantity;
    }
    return acc;
  }, 0);

  const hasConsultItems = items.some((item) => typeof item.price !== 'number');

  return {
    items,
    isLoaded,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    totalItems,
    totalPrice,
    hasConsultItems,
  };
}