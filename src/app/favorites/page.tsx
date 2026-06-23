'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Container, Grid, Typography, CircularProgress, Box, Button, Snackbar, Alert } from '@mui/material';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import ProductCard from '@/components/ProductCard';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

export default function FavoritesPage() {
  const { user, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const fetchFavorites = async () => {
    if (!user) return;
    try {
      const res = await fetch('/api/favorites');
      if (res.ok) {
        const data = await res.json();
        setFavorites(data.favorites || []);
      }
    } catch (e) {
      console.error('Error fetching favorites:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchFavorites();
    }
  }, [user]);

  const handleToggleFavorite = async (productId: string) => {
    try {
      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      });
      if (res.ok) {
        // Since we are on the favorites page, toggling off should remove it from the list
        setFavorites(prev => prev.filter(p => p._id !== productId));
      }
    } catch (e) {
      console.error('Error toggling favorite:', e);
    }
  };

  const handleAddToCart = async (productId: string) => {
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

  if (authLoading || (user && loading)) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress size={60} />
      </Container>
    );
  }

  if (!user) {
    return null; // Will redirect in useEffect
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold', mb: 4 }}>
        {t('yourFavorites')}
      </Typography>

      {favorites.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {t('noFavorites')}
          </Typography>
          <Button startIcon={<ArrowBackIcon />} onClick={() => router.push('/')} variant="contained" sx={{ mt: 2 }}>
            {t('home')}
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {favorites.map((product) => (
            <Grid key={product._id} size={{ xs: 12, sm: 6, md: 4 }}>
              <ProductCard
                product={product}
                isFavorite={true} // They are all favorites in this page
                onToggleFavorite={handleToggleFavorite}
                onAddToCart={handleAddToCart}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setSnackbar(prev => ({ ...prev, open: false }))} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}
