'use client';

import React, { useEffect, useState } from 'react';
import { Container, Grid, Typography, CircularProgress, Snackbar, Alert, Button, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import ProductCard from '@/components/ProductCard';
import Link from 'next/link';

export default function HomePage() {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [products, setProducts] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Snackbar Notification State
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'warning' | 'info' }>({
    open: false,
    message: '',
    severity: 'success'
  });

  // Auth Dialog state
  const [authDialogOpen, setAuthDialogOpen] = useState<boolean>(false);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } catch (e) {
      console.error('Error fetching products:', e);
    }
  };

  const fetchFavorites = async () => {
    if (!user) {
      setFavorites([]);
      return;
    }
    try {
      const res = await fetch('/api/favorites');
      if (res.ok) {
        const data = await res.json();
        const favIds = data.favorites.map((f: any) => f._id);
        setFavorites(favIds);
      }
    } catch (e) {
      console.error('Error fetching favorites:', e);
    }
  };

  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      await fetchProducts();
      await fetchFavorites();
      setLoading(false);
    };
    initData();
  }, [user]);

  const handleToggleFavorite = async (productId: string) => {
    if (!user) {
      setAuthDialogOpen(true);
      return;
    }

    try {
      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.favorited) {
          setFavorites(prev => [...prev, productId]);
        } else {
          setFavorites(prev => prev.filter(id => id !== productId));
        }
      }
    } catch (e) {
      console.error('Error toggling favorite:', e);
    }
  };

  const handleAddToCart = async (productId: string) => {
    if (!user) {
      setAuthDialogOpen(true);
      return;
    }

    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      const data = await res.json();
      if (res.ok) {
        setSnackbar({
          open: true,
          message: t('addedToCartSuccess'),
          severity: 'success'
        });
      } else {
        setSnackbar({
          open: true,
          message: t(data.error === 'Not enough stock available' ? 'errorStock' : 'errorProcessing'),
          severity: 'error'
        });
      }
    } catch (e) {
      setSnackbar({
        open: true,
        message: t('errorProcessing'),
        severity: 'error'
      });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress size={60} />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold', mb: 4, color: 'text.primary' }}>
        {t('catalogTitle')}
      </Typography>

      <Grid container spacing={3}>
        {products.map((product) => (
          <Grid key={product._id} size={{ xs: 12, sm: 6, md: 4 }}>
            <ProductCard
              product={product}
              isFavorite={favorites.includes(product._id)}
              onToggleFavorite={handleToggleFavorite}
              onAddToCart={handleAddToCart}
            />
          </Grid>
        ))}
      </Grid>

      {/* Snackbar notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Auth Prompt Dialog */}
      <Dialog
        open={authDialogOpen}
        onClose={() => setAuthDialogOpen(false)}
        aria-labelledby="auth-dialog-title"
        aria-describedby="auth-dialog-description"
      >
        <DialogTitle id="auth-dialog-title">
          {t('loginRequired')}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="auth-dialog-description">
            Para agregar productos al carrito, marcarlos como favoritos o realizar compras, debes iniciar sesión o crear una cuenta primero.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setAuthDialogOpen(false)} color="inherit">
            Cancelar
          </Button>
          <Button
            component={Link}
            href="/login"
            variant="outlined"
            color="primary"
            onClick={() => setAuthDialogOpen(false)}
          >
            {t('login')}
          </Button>
          <Button
            component={Link}
            href="/register"
            variant="contained"
            color="primary"
            onClick={() => setAuthDialogOpen(false)}
          >
            {t('register')}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
