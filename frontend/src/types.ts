export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  image?: string;
  description?: string;
  sortindex?: number;
  countproducts?: number;
}

export interface Variant {
  id?: string;
  size?: string | null;
  color?: string | null;
  colorhex?: string | null;
  sku?: string | null;
  price?: number | null;
  stock: number;
}

export interface Product {
  id: string;
  categoryid: string;
  categoryname?: string;
  categoryslug?: string;
  name: string;
  slug: string;
  brand?: string;
  sku?: string;
  summary?: string;
  description?: string;
  image: string;
  gallery?: string[];
  badge?: string | null;
  price: number;
  oldprice?: number | null;
  rating: number;
  countreviews: number;
  countsold?: number;
  stock: number;
  countvariants?: number;
  sizes?: string[];
  colors?: string[];
  isfeatured: boolean;
  ispublished: boolean;
  dtcreated?: string;
  variants?: Variant[];
  related?: Product[];
  baseprice?: number;
  baseoldprice?: number | null;
  promoid?: string | null;
  promoname?: string | null;
  promokind?: 'flash' | 'sale' | null;
  promopercent?: number | null;
  promoend?: string | null;
}

export interface Settings {
  storename: string;
  tagline: string;
  announcement: string;
  whatsapp: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
  freeshipping: number;
  shippingfee: number;
  herotitle: string;
  herosubtitle: string;
  heroimage: string;
  herocta: string;
  site?: unknown;
}

export type OrderStatus = 'new' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  id: string;
  productid?: string;
  variantid?: string;
  name: string;
  variant?: string | null;
  image?: string;
  price: number;
  qty: number;
  total: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  city?: string;
  address?: string;
  note?: string;
  countorders: number;
  totalspent: number;
  dtlastorder?: string;
  dtcreated: string;
  orders?: Order[];
}

export interface Order {
  id: string;
  number: string;
  customerid?: string;
  name: string;
  phone: string;
  email?: string;
  city?: string;
  address?: string;
  note?: string;
  status: OrderStatus;
  channel: string;
  countitems: number;
  subtotal: number;
  shipping: number;
  discount?: number;
  coupon?: string | null;
  total: number;
  ispaid: boolean;
  image?: string;
  dtcreated: string;
  items?: OrderItem[];
  customer?: Customer | null;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  body: string;
  isread: boolean;
  dtcreated: string;
}

export interface Banner {
  id: string;
  kind: 'slide' | 'popup';
  title: string;
  subtitle?: string;
  image?: string;
  cta?: string;
  url?: string;
  code?: string | null;
  theme?: 'light' | 'dark' | 'blue' | '';
  delay?: number;
  sortindex?: number;
  dtstart?: string | null;
  dtend?: string | null;
  isactive?: boolean;
  islive?: boolean;
  countclicks?: number;
}

export interface Promotion {
  id: string;
  name: string;
  kind: 'flash' | 'sale';
  percent: number;
  scope?: 'all' | 'category' | 'products';
  categoryid?: string | null;
  categoryname?: string | null;
  productids?: string[] | null;
  dtstart?: string;
  dtend: string;
  isactive?: boolean;
  islive?: boolean;
  countproducts?: number;
  products?: Product[];
}

export interface Coupon {
  id: string;
  code: string;
  description?: string;
  type: 'percent' | 'fixed' | 'shipping';
  value: number;
  minamount: number;
  maxuses: number;
  countused: number;
  totaldiscount: number;
  revenue?: number;
  dtstart?: string | null;
  dtend?: string | null;
  isactive: boolean;
  dtcreated?: string;
}

export interface Campaign {
  id: string;
  name: string;
  channel: 'whatsapp' | 'email';
  segment: string;
  filter?: { days?: number | null; minspent?: number | null; city?: string | null } | string;
  message: string;
  code?: string | null;
  countrecipients: number;
  countsent?: number;
  sent?: string[];
  recipients?: Recipient[];
  dtcreated: string;
}

export interface Recipient {
  id: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  city?: string | null;
  countorders: number;
  totalspent: number;
  dtlastorder?: string | null;
}

export interface MarketingPublic {
  slides: Banner[];
  popup: Banner | null;
  flash: Promotion | null;
  promotions: { id: string; name: string; kind: string; percent: number; scope?: string; categoryid?: string; dtend: string }[];
}

export interface CouponResult {
  code: string;
  type: string;
  value: number;
  discount: number;
  freeshipping: boolean;
  description?: string;
}
