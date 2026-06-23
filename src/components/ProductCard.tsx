'use client';

import React from 'react';
import Link from 'next/link';
import { Card, CardMedia, CardContent, CardActions, Typography, Button, Box, IconButton, Tooltip } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { useLanguage } from '@/context/LanguageContext';

export interface ProductCardProps {
  product: {
    _id: string;
    name: string;
    description: string;
    price: number;
    image: string;
    stock: number;
  };
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
}) => {
  const { t } = useLanguage();

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
        },
      }}
    >
      {/* Favorite Star Toggle (Top Right) */}
      <Box sx={{ position: 'absolute', top: 8, right: 8, zIndex: 10, bgcolor: 'rgba(255,255,255,0.7)', borderRadius: '50%' }}>
        <Tooltip title={t('favoriteTooltip')}>
          <IconButton onClick={() => onToggleFavorite(product._id)} size="small" color="warning">
            {isFavorite ? <StarIcon /> : <StarBorderIcon />}
          </IconButton>
        </Tooltip>
      </Box>

      {/* Product Image click goes to detail */}
      <Link href={`/products/${product._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
        <CardMedia
          component="img"
          height="180"
          image={product.image}
          alt={product.name}
          sx={{ objectFit: 'cover', cursor: 'pointer' }}
        />
      </Link>

      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pt: 2 }}>
        <Link href={`/products/${product._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
          <Box sx={{ cursor: 'pointer' }}>
            <Typography variant="h6" component="div" noWrap sx={{ fontWeight: 'bold', mb: 1 }}>
              {product.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              height: '40px',
              mb: 2
            }}>
              {product.description}
            </Typography>
          </Box>
        </Link>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" color="primary.main" sx={{ fontWeight: 'bold' }}>
            ${product.price.toFixed(2)}
          </Typography>
          
          <Typography variant="caption" color={product.stock > 0 ? 'text.secondary' : 'error.main'}>
            {product.stock > 0 ? `${t('stock')}: ${product.stock}` : t('noStock')}
          </Typography>
        </Box>
      </CardContent>

      <CardActions sx={{ px: 2, pb: 2, pt: 0 }}>
        <Button
          onClick={() => onAddToCart(product._id)}
          disabled={product.stock <= 0}
          fullWidth
          variant="contained"
          color="primary"
          startIcon={<ShoppingCartIcon />}
          sx={{ py: 1 }}
        >
          {product.stock > 0 ? t('addToCart') : t('noStock')}
        </Button>
      </CardActions>
    </Card>
  );
};

export default ProductCard;
