'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Container, Typography, CircularProgress, Box, Button,
  Snackbar, Alert, Paper, Divider, IconButton,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteIcon from '@mui/icons-material/Delete';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export default function CartPage() {
  const { user, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [snackbar, setSnackbar] = useState<{
    open: boolean; message: string; severity: 'success' | 'error' | 'info';
  }>({ open: false, message: '', severity: 'success' });

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const fetchCart = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch('/api/cart');
      if (res.ok) {
        const data = await res.json();
        setCartItems(data.cart || []);
      }
    } catch (e) {
      console.error('Error fetching cart:', e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) fetchCart();
  }, [user, fetchCart]);

  const handleUpdateQuantity = async (productId: string, delta: number) => {
    const item = cartItems.find(i => i.productId === productId);
    if (!item) return;
    const newQty = item.quantity + delta;

    if (newQty < 1) {
      handleRemove(productId);
      return;
    }

    // Optimistic update
    setCartItems(prev =>
      prev.map(i => i.productId === productId ? { ...i, quantity: newQty } : i)
    );

    try {
      const res = await fetch('/api/cart', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity: newQty }),
      });
      if (!res.ok) {
        const data = await res.json();
        // Revert on error
        setCartItems(prev =>
          prev.map(i => i.productId === productId ? { ...i, quantity: item.quantity } : i)
        );
        setSnackbar({ open: true, message: data.error || t('errorProcessing'), severity: 'error' });
      }
    } catch (e) {
      fetchCart(); // re-sync on network error
    }
  };

  const handleRemove = async (productId: string) => {
    // Optimistic update
    setCartItems(prev => prev.filter(i => i.productId !== productId));

    try {
      await fetch(`/api/cart?productId=${productId}`, { method: 'DELETE' });
    } catch (e) {
      fetchCart(); // re-sync on error
    }
  };

  const handleCheckout = async () => {
    setConfirmOpen(false);
    setCheckoutLoading(true);
    try {
      const res = await fetch('/api/checkout', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setCartItems([]);
        setSnackbar({ open: true, message: t('purchaseSuccess'), severity: 'success' });
      } else {
        setSnackbar({ open: true, message: data.error || t('errorProcessing'), severity: 'error' });
      }
    } catch (e) {
      setSnackbar({ open: true, message: t('errorProcessing'), severity: 'error' });
    } finally {
      setCheckoutLoading(false);
    }
  };

  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // ---- Render states ----
  if (authLoading || (user && loading)) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress size={60} />
      </Container>
    );
  }

  if (!user) return null;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold', mb: 4 }}>
        {t('yourCart')}
      </Typography>

      {cartItems.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 10 }}>
          <ShoppingCartIcon sx={{ fontSize: 80, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {t('emptyCart')}
          </Typography>
          <Button
            startIcon={<ArrowBackIcon />}
            component={Link}
            href="/"
            variant="contained"
            sx={{ mt: 2 }}
          >
            {t('home')}
          </Button>
        </Box>
      ) : (
        <>
          {/* Cart Table */}
          <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 2, mb: 3 }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'primary.main' }}>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold', width: 80 }}>Imagen</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Producto</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="center">
                    {t('quantity')}
                  </TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="right">
                    Precio Unit.
                  </TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="right">
                    Subtotal
                  </TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="center">
                    Quitar
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {cartItems.map((item) => (
                  <TableRow
                    key={item.productId}
                    hover
                    sx={{ '&:last-child td': { border: 0 } }}
                  >
                    {/* Product Image */}
                    <TableCell>
                      <Box
                        component="img"
                        src={item.image}
                        alt={item.name}
                        sx={{
                          width: 60, height: 60, objectFit: 'cover',
                          borderRadius: 1, display: 'block'
                        }}
                      />
                    </TableCell>

                    {/* Product Name */}
                    <TableCell>
                      <Typography
                        variant="body1"
                        component={Link}
                        href={`/products/${item.productId}`}
                        sx={{ color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' }, fontWeight: 500 }}
                      >
                        {item.name}
                      </Typography>
                    </TableCell>

                    {/* Quantity Controls */}
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                        <IconButton
                          size="small"
                          onClick={() => handleUpdateQuantity(item.productId, -1)}
                          sx={{ border: '1px solid', borderColor: 'divider' }}
                        >
                          <RemoveIcon fontSize="small" />
                        </IconButton>
                        <Typography sx={{ minWidth: 28, textAlign: 'center', fontWeight: 'bold' }}>
                          {item.quantity}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => handleUpdateQuantity(item.productId, 1)}
                          sx={{ border: '1px solid', borderColor: 'divider' }}
                        >
                          <AddIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>

                    {/* Unit Price */}
                    <TableCell align="right">
                      <Typography variant="body2" color="text.secondary">
                        ${item.price.toFixed(2)}
                      </Typography>
                    </TableCell>

                    {/* Subtotal */}
                    <TableCell align="right">
                      <Typography variant="body1" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                        ${(item.price * item.quantity).toFixed(2)}
                      </Typography>
                    </TableCell>

                    {/* Remove */}
                    <TableCell align="center">
                      <IconButton
                        onClick={() => handleRemove(item.productId)}
                        color="error"
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Order Summary */}
          <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
              Resumen del Pedido
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography color="text.secondary">
                Subtotal ({cartItems.reduce((s, i) => s + i.quantity, 0)} artículos)
              </Typography>
              <Typography sx={{ fontWeight: 500 }}>${total.toFixed(2)}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography color="text.secondary">Envío</Typography>
              <Typography sx={{ color: 'success.main', fontWeight: 500 }}>Gratis</Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>{t('total')}</Typography>
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                ${total.toFixed(2)}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
              <Button
                component={Link}
                href="/"
                variant="outlined"
                startIcon={<ArrowBackIcon />}
                sx={{ flex: 1 }}
              >
                {t('home')}
              </Button>
              <Button
                variant="contained"
                color="secondary"
                size="large"
                disabled={checkoutLoading}
                onClick={() => setConfirmOpen(true)}
                sx={{ flex: 2, py: 1.5, fontWeight: 'bold' }}
              >
                {checkoutLoading ? 'Procesando...' : t('checkoutButton')}
              </Button>
            </Box>
          </Paper>
        </>
      )}

      {/* Checkout Confirmation Dialog */}
      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        aria-labelledby="checkout-dialog-title"
      >
        <DialogTitle id="checkout-dialog-title" sx={{ fontWeight: 'bold' }}>
          Confirmar Compra
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Deseas confirmar tu compra por un total de{' '}
            <strong>${total.toFixed(2)}</strong>?
            Esta acción no se puede deshacer.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button onClick={() => setConfirmOpen(false)} color="inherit">
            Cancelar
          </Button>
          <Button
            onClick={handleCheckout}
            variant="contained"
            color="secondary"
            autoFocus
          >
            Confirmar Compra
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}
