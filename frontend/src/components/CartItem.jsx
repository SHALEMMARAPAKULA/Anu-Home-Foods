import React from 'react';
import { Trash2 } from 'lucide-react';
import QuantitySelector from './QuantitySelector';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();
  const { t, getLocalizedProduct } = useLanguage();
  const localizedItem = getLocalizedProduct(item);

  return (
    <tr>
      <td>
        <div className="cart-item-info">
          <img
            src={localizedItem.image}
            alt={localizedItem.name}
            className="cart-item-img"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500';
            }}
          />
          <div>
            <h4 className="cart-item-title">{localizedItem.name}</h4>
            <span className="cart-item-weight">{t('common.packSize')} {item.selectedWeight}</span>
          </div>
        </div>
      </td>
      <td style={{ fontWeight: 600 }}>₹{item.unitPrice}</td>
      <td>
        <QuantitySelector
          quantity={item.quantity}
          onDecrease={() => updateQuantity(item.id, item.selectedWeight, item.quantity - 1)}
          onIncrease={() => updateQuantity(item.id, item.selectedWeight, item.quantity + 1)}
        />
      </td>
      <td style={{ fontWeight: 800, color: 'var(--chili-red)' }}>
        ₹{item.unitPrice * item.quantity}
      </td>
      <td>
        <button
          className="btn-remove-cart"
          onClick={() => removeFromCart(item.id, item.selectedWeight)}
          title={t('common.removeFromCart')}
        >
          <Trash2 size={18} />
        </button>
      </td>
    </tr>
  );
};

export default CartItem;
