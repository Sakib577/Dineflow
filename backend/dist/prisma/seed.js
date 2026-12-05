"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding DineFlow SaaS database...');
    const starterPlan = await prisma.subscriptionPlan.upsert({
        where: { tier: client_1.SubscriptionTier.STARTER },
        update: {},
        create: {
            tier: client_1.SubscriptionTier.STARTER,
            name: 'Starter',
            monthlyPrice: 29.0,
            maxTables: 10,
            maxStaff: 5,
            commissionRate: 3.0,
            features: {
                pos: true,
                qrMenu: true,
                kds: false,
                waiterApp: false,
                riderApp: false,
                advancedAnalytics: false,
            },
        },
    });
    const proPlan = await prisma.subscriptionPlan.upsert({
        where: { tier: client_1.SubscriptionTier.PRO },
        update: {},
        create: {
            tier: client_1.SubscriptionTier.PRO,
            name: 'Pro',
            monthlyPrice: 79.0,
            maxTables: 35,
            maxStaff: 20,
            commissionRate: 2.0,
            features: {
                pos: true,
                qrMenu: true,
                kds: true,
                waiterApp: true,
                riderApp: true,
                advancedAnalytics: false,
            },
        },
    });
    await prisma.subscriptionPlan.upsert({
        where: { tier: client_1.SubscriptionTier.ENTERPRISE },
        update: {},
        create: {
            tier: client_1.SubscriptionTier.ENTERPRISE,
            name: 'Enterprise',
            monthlyPrice: 199.0,
            maxTables: 9999,
            maxStaff: 9999,
            commissionRate: 1.0,
            features: {
                pos: true,
                qrMenu: true,
                kds: true,
                waiterApp: true,
                riderApp: true,
                advancedAnalytics: true,
            },
        },
    });
    const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
    await prisma.user.upsert({
        where: { email: 'admin@dineflow.com' },
        update: {},
        create: {
            name: 'DineFlow Super Admin',
            email: 'admin@dineflow.com',
            phone: '+8801700000000',
            passwordHash: adminPasswordHash,
            role: client_1.Role.SUPER_ADMIN,
            isActive: true,
        },
    });
    const subscriptionEndsAt = new Date();
    subscriptionEndsAt.setDate(subscriptionEndsAt.getDate() + 365);
    const restaurant = await prisma.restaurant.upsert({
        where: { slug: 'spice-crust' },
        update: {},
        create: {
            name: 'Spice & Crust',
            slug: 'spice-crust',
            description: 'Artisanal wood-fired kitchen and modern grill.',
            address: 'House 42, Road 11, Banani, Dhaka 1213',
            phone: '+8801711223344',
            currencySymbol: '৳',
            vatPercentage: 5.0,
            defaultDeliveryFee: 60.0,
            planId: proPlan.id,
            subscriptionStatus: client_1.SubscriptionStatus.ACTIVE,
            subscriptionEndsAt,
            isActive: true,
        },
    });
    const staffPasswordHash = await bcrypt.hash('Demo@123', 10);
    const staffSeed = [
        { name: 'Tariq Rahman', email: 'owner@spicecrust.com', role: client_1.Role.OWNER, phone: '+8801711000001' },
        { name: 'Nadia Karim', email: 'manager@spicecrust.com', role: client_1.Role.MANAGER, phone: '+8801711000002' },
        { name: 'Rafiq Hasan', email: 'cashier@spicecrust.com', role: client_1.Role.CASHIER, phone: '+8801711000003' },
        { name: 'Chef Farhan', email: 'chef@spicecrust.com', role: client_1.Role.CHEF, phone: '+8801711000004' },
        { name: 'Sajib Mia', email: 'waiter@spicecrust.com', role: client_1.Role.WAITER, phone: '+8801711000005' },
        { name: 'Kamal Hossain', email: 'rider@spicecrust.com', role: client_1.Role.RIDER, phone: '+8801711000006' },
    ];
    for (const s of staffSeed) {
        await prisma.user.upsert({
            where: { email: s.email },
            update: {},
            create: {
                restaurantId: restaurant.id,
                name: s.name,
                email: s.email,
                phone: s.phone,
                passwordHash: staffPasswordHash,
                role: s.role,
                isActive: true,
            },
        });
    }
    for (let i = 1; i <= 8; i++) {
        const tableNumber = `T-0${i}`;
        await prisma.table.upsert({
            where: {
                restaurantId_tableNumber: {
                    restaurantId: restaurant.id,
                    tableNumber,
                },
            },
            update: {},
            create: {
                restaurantId: restaurant.id,
                tableNumber,
                floorName: i <= 5 ? 'Ground Floor' : 'Rooftop Terrace',
                capacity: i % 2 === 0 ? 4 : 2,
                status: client_1.TableStatus.AVAILABLE,
            },
        });
    }
    const existingCategories = await prisma.category.count({
        where: { restaurantId: restaurant.id },
    });
    if (existingCategories === 0) {
        const starters = await prisma.category.create({
            data: { restaurantId: restaurant.id, name: 'Starters', sortOrder: 1 },
        });
        const pizzas = await prisma.category.create({
            data: { restaurantId: restaurant.id, name: 'Wood-Fired Pizzas', sortOrder: 2 },
        });
        const mains = await prisma.category.create({
            data: { restaurantId: restaurant.id, name: 'Mains & Grill', sortOrder: 3 },
        });
        const beverages = await prisma.category.create({
            data: { restaurantId: restaurant.id, name: 'Beverages', sortOrder: 4 },
        });
        const dishImageUrls = {
            'Truffle Garlic Knots': 'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?auto=format&fit=crop&w=800&q=80',
            'Smoked Paprika Chicken Wings': 'https://images.unsplash.com/photo-1608039755401-742074f0548d?auto=format&fit=crop&w=800&q=80',
            'Crispy Calamari Rings': 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=800&q=80',
            'Burrata & Heirloom Tomato': 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?auto=format&fit=crop&w=800&q=80',
            'Margherita Classica': 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80',
            'Pepperoni Diavola': 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80',
            'Smoked Chicken & Pesto': 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
            'Wild Mushroom & Truffle': 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
            'Herb-Crusted Grilled Chicken': 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=800&q=80',
            'Chargrilled Ribeye Steak': 'https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=800&q=80',
            'Pan-Seared Atlantic Salmon': 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80',
            'Spiced Lamb Shank': 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
            'Mint & Green Apple Cooler': 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80',
            'Iced Caramel Espresso': 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80',
            'Classic Sparkling Lemonade': 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
        };
        const items = [
            {
                categoryId: starters.id,
                name: 'Truffle Garlic Knots',
                description: 'Warm sourdough knots brushed with roasted garlic and truffle butter.',
                price: 320,
                costPrice: 110,
                isVeg: true,
                prepTimeMins: 10,
                variants: [{ name: '4 pcs', priceDelta: 0 }, { name: '8 pcs', priceDelta: 240 }],
                addons: [{ name: 'Extra Marinara Dip', price: 60 }],
            },
            {
                categoryId: starters.id,
                name: 'Smoked Paprika Chicken Wings',
                description: 'Crispy wings glazed in house honey-chipotle sauce.',
                price: 450,
                costPrice: 180,
                isVeg: false,
                prepTimeMins: 14,
                variants: [{ name: '6 pcs', priceDelta: 0 }, { name: '12 pcs', priceDelta: 380 }],
                addons: [{ name: 'Blue Cheese Dip', price: 80 }],
            },
            {
                categoryId: starters.id,
                name: 'Crispy Calamari Rings',
                description: 'Lightly battered squid rings with charred lemon aioli.',
                price: 520,
                costPrice: 220,
                isVeg: false,
                prepTimeMins: 12,
                variants: [],
                addons: [{ name: 'Extra Aioli', price: 50 }],
            },
            {
                categoryId: starters.id,
                name: 'Burrata & Heirloom Tomato',
                description: 'Creamy burrata with basil oil, flaky sea salt, and toasted ciabatta.',
                price: 640,
                costPrice: 280,
                isVeg: true,
                prepTimeMins: 8,
                variants: [],
                addons: [{ name: 'Prosciutto Crudo', price: 180 }],
            },
            {
                categoryId: pizzas.id,
                name: 'Margherita Classica',
                description: 'San Marzano tomato, fior di latte mozzarella, fresh basil.',
                price: 780,
                costPrice: 260,
                isVeg: true,
                prepTimeMins: 15,
                variants: [{ name: '10 inch', priceDelta: 0 }, { name: '14 inch', priceDelta: 320 }],
                addons: [{ name: 'Extra Buffalo Mozzarella', price: 150 }, { name: 'Chili Oil', price: 40 }],
            },
            {
                categoryId: pizzas.id,
                name: 'Pepperoni Diavola',
                description: 'Crispy beef pepperoni, mozzarella, wildflower hot honey.',
                price: 960,
                costPrice: 350,
                isVeg: false,
                prepTimeMins: 16,
                variants: [{ name: '10 inch', priceDelta: 0 }, { name: '14 inch', priceDelta: 360 }],
                addons: [{ name: 'Jalapeños', price: 60 }, { name: 'Extra Pepperoni', price: 180 }],
            },
            {
                categoryId: pizzas.id,
                name: 'Smoked Chicken & Pesto',
                description: 'Charcoal-grilled chicken, basil pesto, sun-dried tomatoes, pine nuts.',
                price: 920,
                costPrice: 330,
                isVeg: false,
                prepTimeMins: 16,
                variants: [{ name: '10 inch', priceDelta: 0 }, { name: '14 inch', priceDelta: 350 }],
                addons: [{ name: 'Roasted Mushrooms', price: 90 }],
            },
            {
                categoryId: pizzas.id,
                name: 'Wild Mushroom & Truffle',
                description: 'Portobello, shiitake, white truffle cream, thyme, aged parmesan.',
                price: 990,
                costPrice: 360,
                isVeg: true,
                prepTimeMins: 15,
                variants: [{ name: '10 inch', priceDelta: 0 }, { name: '14 inch', priceDelta: 360 }],
                addons: [{ name: 'Poached Egg', price: 70 }],
            },
            {
                categoryId: mains.id,
                name: 'Herb-Crusted Grilled Chicken',
                description: 'Half spring chicken with mashed potatoes and peppercorn jus.',
                price: 890,
                costPrice: 340,
                isVeg: false,
                prepTimeMins: 22,
                variants: [],
                addons: [{ name: 'Sautéed Greens', price: 120 }, { name: 'Extra Jus', price: 60 }],
            },
            {
                categoryId: mains.id,
                name: 'Chargrilled Ribeye Steak',
                description: '250g prime ribeye with garlic herb butter and hand-cut fries.',
                price: 1850,
                costPrice: 820,
                isVeg: false,
                prepTimeMins: 25,
                variants: [
                    { name: 'Medium Rare', priceDelta: 0 },
                    { name: 'Medium', priceDelta: 0 },
                    { name: 'Well Done', priceDelta: 0 },
                ],
                addons: [{ name: 'Peppercorn Sauce', price: 110 }, { name: 'Truffle Fries Upgrade', price: 140 }],
            },
            {
                categoryId: mains.id,
                name: 'Pan-Seared Atlantic Salmon',
                description: 'Crispy-skin salmon, saffron risotto, charred asparagus.',
                price: 1450,
                costPrice: 640,
                isVeg: false,
                prepTimeMins: 20,
                variants: [],
                addons: [{ name: 'Lemon Capers Butter', price: 80 }],
            },
            {
                categoryId: mains.id,
                name: 'Spiced Lamb Shank',
                description: 'Slow-braised lamb shank over fragrant buttered couscous.',
                price: 1520,
                costPrice: 660,
                isVeg: false,
                prepTimeMins: 22,
                variants: [],
                addons: [{ name: 'Warm Flatbread', price: 70 }],
            },
            {
                categoryId: beverages.id,
                name: 'Mint & Green Apple Cooler',
                description: 'Freshly muddled garden mint, green apple, sparkling soda.',
                price: 240,
                costPrice: 65,
                isVeg: true,
                prepTimeMins: 5,
                variants: [{ name: 'Regular', priceDelta: 0 }, { name: 'Pitcher', priceDelta: 380 }],
                addons: [],
            },
            {
                categoryId: beverages.id,
                name: 'Iced Caramel Espresso',
                description: 'Double-shot arabica espresso over oat milk and salted caramel.',
                price: 290,
                costPrice: 85,
                isVeg: true,
                prepTimeMins: 5,
                variants: [{ name: 'Regular', priceDelta: 0 }, { name: 'Large', priceDelta: 80 }],
                addons: [{ name: 'Extra Espresso Shot', price: 70 }],
            },
            {
                categoryId: beverages.id,
                name: 'Classic Sparkling Lemonade',
                description: 'Hand-pressed Meyer lemons with organic cane syrup.',
                price: 190,
                costPrice: 45,
                isVeg: true,
                prepTimeMins: 4,
                variants: [],
                addons: [{ name: 'Strawberry Puree', price: 50 }],
            },
        ];
        for (const item of items) {
            await prisma.menuItem.create({
                data: {
                    restaurantId: restaurant.id,
                    imageUrl: dishImageUrls[item.name],
                    ...item,
                },
            });
        }
    }
    const backfillImageUrls = {
        'Truffle Garlic Knots': 'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?auto=format&fit=crop&w=800&q=80',
        'Smoked Paprika Chicken Wings': 'https://images.unsplash.com/photo-1608039755401-742074f0548d?auto=format&fit=crop&w=800&q=80',
        'Crispy Calamari Rings': 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=800&q=80',
        'Burrata & Heirloom Tomato': 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?auto=format&fit=crop&w=800&q=80',
        'Margherita Classica': 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80',
        'Pepperoni Diavola': 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80',
        'Smoked Chicken & Pesto': 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
        'Wild Mushroom & Truffle': 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
        'Herb-Crusted Grilled Chicken': 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=800&q=80',
        'Chargrilled Ribeye Steak': 'https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=800&q=80',
        'Pan-Seared Atlantic Salmon': 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80',
        'Spiced Lamb Shank': 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
        'Mint & Green Apple Cooler': 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80',
        'Iced Caramel Espresso': 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80',
        'Classic Sparkling Lemonade': 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
    };
    for (const [dishName, imageUrl] of Object.entries(backfillImageUrls)) {
        await prisma.menuItem.updateMany({
            where: {
                restaurantId: restaurant.id,
                name: dishName,
                OR: [{ imageUrl: null }, { imageUrl: '' }],
            },
            data: { imageUrl },
        });
    }
    console.log(`Seed completed: Plans (${starterPlan.name}, ${proPlan.name}, Enterprise), SuperAdmin, Spice & Crust (${restaurant.slug}), 6 Staff, 8 Tables, 4 Categories, 15 Menu Items.`);
}
main()
    .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map