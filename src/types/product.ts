
export interface Product {
    id: string,
    name: string,
    description: string,
    price: number,
    quantityInStock: number,
    category: string,
    createdAt: Date,
    updatedAt: Date
}

export interface CreateProductInput {
     name: string,
    description: string,
    price: number,
    quantityInStock: number,
    category: string,
}

export interface ProductPagination {
    products: Product[],
    pagination: {
        page: number,
        limit: number,
        totalProducts: number,
        totalPages: number
    }
}

export type ProductSortField = 'name' | 'price' | 'quantityInStock';
export type SortOrder = 'asc' | 'desc';

export type UpdateProductInput = Partial<CreateProductInput>;