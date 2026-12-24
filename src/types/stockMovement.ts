export type MovementType = "entry" | "loss";

export interface StockMovement {
  id: string;
  productId: string;
  quantity: number;
  createdAt: Date;
  type: MovementType;
  reason: string | null;
  managerId: string | null;
}

export interface StockMovementPagination {
  movements: StockMovement[];
  pagination: {
    page: number;
    limit: number;
    totalMovements: number;
    totalPages: number;
  };
}
