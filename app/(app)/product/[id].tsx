import { RequireSession } from '../../../src/features/auth/presentation/components/RequireSession';
import ProductDetail from '../../../src/features/products/presentation/screens/ProductDetail';

export default function ProductRoute() {
  return <RequireSession role="client"><ProductDetail /></RequireSession>;
}
