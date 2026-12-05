import { Role, TableStatus } from '@prisma/client';
export declare class CreateStaffDto {
    name: string;
    email: string;
    phone?: string;
    password: string;
    role: Role;
}
export declare class UpdateStaffDto {
    name?: string;
    phone?: string;
    role?: Role;
    isActive?: boolean;
}
export declare class CreateTableDto {
    tableNumber: string;
    floorName?: string;
    capacity?: number;
}
export declare class UpdateTableDto {
    tableNumber?: string;
    floorName?: string;
    capacity?: number;
    status?: TableStatus;
}
export declare class CreateCategoryDto {
    name: string;
    sortOrder?: number;
    isActive?: boolean;
}
export declare class UpdateCategoryDto {
    name?: string;
    sortOrder?: number;
    isActive?: boolean;
}
export declare class CreateMenuItemDto {
    categoryId: string;
    name: string;
    description?: string;
    price: number;
    costPrice?: number;
    imageUrl?: string;
    isVeg?: boolean;
    isAvailable?: boolean;
    prepTimeMins?: number;
    variants?: any[];
    addons?: any[];
}
export declare class UpdateMenuItemDto {
    categoryId?: string;
    name?: string;
    description?: string;
    price?: number;
    costPrice?: number;
    imageUrl?: string;
    isVeg?: boolean;
    isAvailable?: boolean;
    prepTimeMins?: number;
    variants?: any[];
    addons?: any[];
}
export declare class CreateExpenseDto {
    title: string;
    category: string;
    amount: number;
    expenseDate?: string;
    notes?: string;
}
export declare class DailyClosingDto {
    reportDate: string;
}
