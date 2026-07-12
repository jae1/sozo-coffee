export type OrderStatus = "ordered" | "in_progress" | "ready";
export type Temperature = "hot" | "iced";

export interface MemberChoice {
  id: string;
  displayName: string;
}

export interface MenuChoice {
  id: string;
  displayName: string;
  usesDairyMilk: boolean;
  imagePath: string | null;
}

export interface ManagedMenuItem extends MenuChoice {
  isActive: boolean;
  sortOrder: number;
}

export interface BoardOrder {
  id: string;
  orderNumber: number;
  customerName: string;
  drink: string;
  temperature: Temperature;
  milk: "dairy" | null;
  note: string | null;
  status: OrderStatus;
  orderedAt: string;
  readyAt: string | null;
}

export interface BoardData {
  session: { id: string; status: "open" } | null;
  members: MemberChoice[];
  menu: MenuChoice[];
  orders: BoardOrder[];
}
