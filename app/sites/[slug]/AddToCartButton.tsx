'use client';
import { useCart } from './CartContext';

type Props = {
  productId: string;
  name:      string;
  price:     number; // paise
  imageUrl:  string | null;
  style?:    React.CSSProperties;
  className?: string;
  label?:    string;
};

export default function AddToCartButton({ productId, name, price, imageUrl, style, className, label = 'Add to Cart' }: Props) {
  const { addItem } = useCart();
  return (
    <button
      onClick={() => addItem({ productId, name, price, imageUrl })}
      style={style}
      className={className}
    >
      {label}
    </button>
  );
}
