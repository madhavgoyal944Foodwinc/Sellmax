import { CartProvider } from './CartContext';
import CartDrawer from './CartDrawer';

export default function CartWrapper({ children, slug }: { children: React.ReactNode; slug: string }) {
  return (
    <CartProvider slug={slug}>
      {children}
      <CartDrawer slug={slug} />
    </CartProvider>
  );
}
