'use client';

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Container, Grid, Typography, Button, Box, Paper, Divider, List, ListItem, ListItemIcon, ListItemText, CircularProgress, IconButton, Tooltip, Snackbar, Alert, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ProductDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const { user } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  const [product, setProduct] = useState<any | null>(null);
  const [isFav, setIsFav] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Snackbar Notification State
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'warning' | 'info' }>({
    open: false,
    message: '',
    severity: 'success'
  });

  // Auth Dialog state
  const [authDialogOpen, setAuthDialogOpen] = useState<boolean>(false);

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/products/${id}`);
        if (!res.ok) {
          throw new Error('Product not found');
        }
        const data = await res.json();
        setProduct(data.product);

        // Check if favorite
        if (user) {
          const favRes = await fetch('/api/favorites');
          if (favRes.ok) {
            const favData = await favRes.json();
            const favorited = favData.favorites.some((f: any) => f._id === id);
            setIsFav(favorited);
          }
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load product');
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id, user]);

  const handleToggleFavorite = async () => {
    if (!user) {
      setAuthDialogOpen(true);
      return;
    }

    try {
      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: id }),
      });
      if (res.ok) {
        const data = await res.json();
        setIsFav(data.favorited);
      }
    } catch (e) {
      console.error('Error toggling favorite:', e);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      setAuthDialogOpen(true);
      return;
    }

    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: id, quantity: 1 }),
      });
      const data = await res.json();
      if (res.ok) {
        setSnackbar({
          open: true,
          message: t('addedToCartSuccess'),
          severity: 'success'
        });
        // Refresh product to reflect stock (since it was just checked out, wait, stock only changes on checkout!)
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

  if (error || !product) {
    return (
      <Container sx={{ py: 4, textAlign: 'center' }}>
        <Typography variant="h5" color="error" gutterBottom>
          {error || 'Product not found'}
        </Typography>
        <Button startIcon={<ArrowBackIcon />} component={Link} href="/" variant="contained">
          Volver al Inicio
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Back button */}
      <Button
        startIcon={<ArrowBackIcon />}
        component={Link}
        href="/"
        variant="text"
        sx={{ mb: 4 }}
      >
        {t('home')}
      </Button>

      <Grid container spacing={4}>
        {/* Left Column: Product Image */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper elevation={2} sx={{ overflow: 'hidden', borderRadius: 3, position: 'relative' }}>
            <Box
              component="img"
              src={product.image}
              alt={product.name}
              sx={{
                width: '100%',
                maxHeight: '450px',
                objectFit: 'cover',
                display: 'block'
              }}
            />
            {/* Star Favorite icon (absolute top right of image card) */}
            <Box sx={{ position: 'absolute', top: 16, right: 16, bgcolor: 'rgba(255,255,255,0.85)', borderRadius: '50%' }}>
              <Tooltip title={t('favoriteTooltip')}>
                <IconButton onClick={handleToggleFavorite} size="medium" color="warning">
                  {isFav ? <StarIcon fontSize="medium" /> : <StarBorderIcon fontSize="medium" />}
                </IconButton>
              </Tooltip>
            </Box>
          </Paper>
        </Grid>

        {/* Right Column: Details */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
              {product.name}
            </Typography>

            <Typography variant="h5" color="primary" sx={{ fontWeight: 'bold', mb: 2 }}>
              ${product.price.toFixed(2)}
            </Typography>

            <Box sx={{ mb: 3 }}>
              <Typography variant="body1" sx={{ color: 'text.secondary', mb: 2, fontSize: '1.1rem', lineHeight: 1.6 }}>
                {product.longDescription || product.description}
              </Typography>
              
              <Typography variant="body2" sx={{ fontWeight: 500, color: product.stock > 0 ? 'success.main' : 'error.main' }}>
                {product.stock > 0 ? `${t('stock')}: ${product.stock} unidades disponibles` : t('noStock')}
              </Typography>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Specifications Section */}
            {product.specs && product.specs.length > 0 && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                  {t('specs')}
                </Typography>
                <List dense>
                  {product.specs.map((spec: string, idx: number) => (
                    <ListItem key={idx} disableGutters>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircleIcon color="secondary" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={spec} />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}

            {/* Action Buttons */}
            <Box sx={{ mt: 'auto', display: 'flex', gap: 2 }}>
              <Button
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                variant="contained"
                color="primary"
                size="large"
                startIcon={<ShoppingCartIcon />}
                sx={{ flexGrow: 1, py: 1.5 }}
              >
                {product.stock > 0 ? t('addToCart') : t('noStock')}
              </Button>
            </Box>
          </Box>
        </Grid>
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
        aria-labelledby="auth-dialog-title-detail"
        aria-describedby="auth-dialog-description-detail"
      >
        <DialogTitle id="auth-dialog-title-detail">
          {t('loginRequired')}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="auth-dialog-description-detail">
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
