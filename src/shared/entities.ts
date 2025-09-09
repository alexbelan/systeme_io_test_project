import productsData from "@mocks/products.json";
import pagesData from "@mocks/pages.json";
import pricePlansData from "@mocks/price-plans.json";

export type Product = (typeof productsData)[number];
export type CmsPage = (typeof pagesData)[number];
export type PricePlan = (typeof pricePlansData)[number];
