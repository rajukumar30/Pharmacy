export type Lang = "en" | "hi";
export type Shop = {
  name: string; address: string; address_hi: string; phones: string[]; whatsapp: string; email: string;
  open_24h: boolean; hours_text: string; hours_text_hi: string; owner_name: string;
  licence_20: string; licence_21: string; licence_valid_until: string | null; pharmacist_name: string; pharmacist_reg_no: string;
  gstin: string; fssai: string; complaint_name: string; complaint_contact: string; return_policy: string; return_policy_hi: string;
  delivery_on: boolean; delivery_pincodes: string[]; delivery_fee: number; free_delivery_above: number | null;
};
export type Category = { slug: string; name: string; name_hi: string; icon: string };
export type Product = { id: number; name: string; name_hi: string; brand: string; composition: string; pack: string; mrp: number; price: number; stock: number; needs_rx: boolean; category: string; icon: string };
export type Order = {
  id: number; status: string; fulfilment: "delivery" | "pickup"; name: string; address: string; pincode: string; shop_note: string;
  subtotal: number; delivery_fee: number; total: number; rx_status: string; paid_with: string | null; created_at: string;
  items: { name: string; pack: string; price: number; qty: number }[];
};
