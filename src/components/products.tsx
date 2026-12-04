import { ProductType } from "@/types/products";

type ProductProps = {
  data: ProductType;
};

const Product = ({ data }: ProductProps) => {
  return (
    <div>
      <h2>{data.name}</h2>
      <p>{data.price}</p>
      <p>{data.description}</p>
      <p>{data.category}</p>
    </div>
  );
};

export default Product;