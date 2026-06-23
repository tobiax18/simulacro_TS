'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppBar, Toolbar, Typography, Button, Box, IconButton, Select, MenuItem, Badge } from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import FavoriteIcon from '@mui/icons-material/Favorite';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const router = useRouter();
  const [cartCount, setCartCount] = useState<number>(0);

  // Fetch cart items to display quantity badge
  useEffect(() => {
    if (user) {
      const fetchCart = async () => {
        try {
          const res = await fetch('/api/cart');
          if (res.ok) {
            const data = await res.json();
            const count = data.cart.reduce((sum: number, item: any) => sum + item.quantity, 0);
            setCartCount(count);
          }
        } catch (e) {
          console.error('Failed to fetch cart count in navbar', e);
        }
      };
      fetchCart();
      // Poll every 8 seconds for a simple reactive cart badge
      const interval = setInterval(fetchCart, 8000);
      return () => clearInterval(interval);
    } else {
      setCartCount(0);
    }
  }, [user]);

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <AppBar position="sticky" sx={{ mb: 4, background: 'linear-gradient(90deg, #3f51b5 0%, #1a237e 100%)' }}>
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
        {/* Brand Logo */}
        <Typography
          variant="h6"
          component={Link}
          href="/"
          sx={{
            textDecoration: 'none',
            color: 'inherit',
            fontWeight: 'bold',
            letterSpacing: 1,
            '&:hover': { opacity: 0.9 }
          }}
        >
          🎁 E-Shop
        </Typography>

        {/* Navigation Actions */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {/* Home Link */}
          <Button component={Link} href="/" color="inherit">
            {t('home')}
          </Button>

          {/* Favorites Link */}
          <IconButton component={Link} href="/favorites" color="inherit" title={t('favorites')}>
            <FavoriteIcon />
          </IconButton>

          {/* Cart Link */}
          <IconButton component={Link} href="/cart" color="inherit" title={t('cart')}>
            <Badge badgeContent={cartCount} color="error">
              <ShoppingCartIcon />
            </Badge>
          </IconButton>

          {/* Language Selector */}
          <Select
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            variant="standard"
            disableUnderline
            sx={{
              color: 'white',
              fontWeight: 'bold',
              mx: 1,
              '& .MuiSelect-icon': { color: 'white' },
              '&:before': { border: 'none' },
              '&:after': { border: 'none' }
            }}
          >
            <MenuItem value="es">🇪🇸 ES</MenuItem>
            <MenuItem value="en">🇺🇸 EN</MenuItem>
            <MenuItem value="pt">🇵🇹 PT</MenuItem>
          </Select>

          {/* Auth Greeting / Actions */}
          {user ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' }, fontWeight: 500 }}>
                {t('welcome')}, <strong>{user.name}</strong>
              </Typography>
              <IconButton color="inherit" sx={{ display: { xs: 'block', sm: 'none' } }} title={user.name}>
                <AccountCircleIcon />
              </IconButton>
              <Button onClick={handleLogout} variant="outlined" color="inherit" size="small" sx={{ borderColor: 'rgba(255,255,255,0.5)' }}>
                {t('logout')}
              </Button>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button component={Link} href="/login" color="inherit" variant="text">
                {t('login')}
              </Button>
              <Button
                component={Link}
                href="/register"
                variant="contained"
                color="secondary"
                size="small"
                sx={{ boxShadow: 'none' }}
              >
                {t('register')}
              </Button>
            </Box>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
