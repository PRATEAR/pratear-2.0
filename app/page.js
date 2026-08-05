import Storefront from "../components/Storefront";
import products from "../data/products.json";

export default function Home() {
  return <Storefront products={products} />;
}
