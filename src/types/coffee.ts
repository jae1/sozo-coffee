export type OrderStatus = "ordered" | "in_progress" | "ready";
export type Temperature = "hot" | "iced";
export type DrinkSize = "small" | "medium" | "large";

export interface MemberChoice {
  id: string;
  displayName: string;
}

export interface MenuChoice {
  id: string;
  displayName: string;
  usesDairyMilk: boolean;
  imagePath: string | null;
  availableSizes: DrinkSize[];
  defaultSize: DrinkSize;
  availableTemperatures: Temperature[];
  defaultTemperature: Temperature;
}

export interface ManagedMenuItem extends MenuChoice {
  isActive: boolean;
  sortOrder: number;
}

export interface SizeChoice {
  id: DrinkSize;
  displayName: string;
}

export interface BoardOrder {
  id: string;
  orderNumber: number;
  customerName: string;
  drink: string;
  temperature: Temperature;
  size: DrinkSize;
  sizeLabel: string;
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
  sizes: SizeChoice[];
  orders: BoardOrder[];
}
