import { PrismaClient, POStatus, RiderStatus } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding AnotherBox database...')

  // ─────────────────────────────────────────────
  // ADMIN USER
  // ─────────────────────────────────────────────
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10)
  await prisma.adminUser.upsert({
    where: { email: 'admin@anotherbox.in' },
    update: {},
    create: {
      email: 'admin@anotherbox.in',
      passwordHash: adminPasswordHash,
      name: 'AnotherBox Admin',
    },
  })
  console.log('✓ Admin user created')

  // ─────────────────────────────────────────────
  // STORES
  // ─────────────────────────────────────────────
  const storeNorth = await prisma.store.upsert({
    where: { id: 'store-north-udhampur' },
    update: {},
    create: {
      id: 'store-north-udhampur',
      name: 'North Udhampur',
      zone: 'North',
      address: 'Near Bus Stand, Railway Colony, Udhampur, J&K 182101',
      lat: 32.924,
      lng: 75.135,
      radiusKm: 2.5,
      phone: '+91-9419191001',
      isActive: true,
    },
  })

  const storeSouth = await prisma.store.upsert({
    where: { id: 'store-south-udhampur' },
    update: {},
    create: {
      id: 'store-south-udhampur',
      name: 'South Udhampur',
      zone: 'South',
      address: 'Near DC Office, Gandhi Nagar, Udhampur, J&K 182101',
      lat: 32.918,
      lng: 75.141,
      radiusKm: 2.5,
      phone: '+91-9419191002',
      isActive: true,
    },
  })
  console.log('✓ Stores created:', storeNorth.name, '&', storeSouth.name)

  // ─────────────────────────────────────────────
  // CATEGORIES
  // ─────────────────────────────────────────────
  const categoryData = [
    { id: 'cat-vegetables', name: 'Vegetables', emoji: '🥦', slug: 'vegetables', sortOrder: 1 },
    { id: 'cat-fruits', name: 'Fruits', emoji: '🍎', slug: 'fruits', sortOrder: 2 },
    { id: 'cat-dairy', name: 'Dairy & Eggs', emoji: '🥛', slug: 'dairy-eggs', sortOrder: 3 },
    { id: 'cat-grains', name: 'Grains & Pulses', emoji: '🌾', slug: 'grains-pulses', sortOrder: 4 },
    { id: 'cat-herbs', name: 'Herbs & Spices', emoji: '🧄', slug: 'herbs-spices', sortOrder: 5 },
    { id: 'cat-drinks', name: 'Drinks', emoji: '🥤', slug: 'drinks', sortOrder: 6 },
    { id: 'cat-condiments', name: 'Condiments', emoji: '🍯', slug: 'condiments', sortOrder: 7 },
    { id: 'cat-household', name: 'Household', emoji: '🏠', slug: 'household', sortOrder: 8 },
  ]

  for (const cat of categoryData) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    })
  }
  console.log('✓ Categories created (8)')

  // ─────────────────────────────────────────────
  // PRODUCTS (40 items with realistic J&K pricing)
  // ─────────────────────────────────────────────
  // All prices in paise. ₹1 = 100 paise.
  const products = [
    // VEGETABLES (12)
    { id: 'prod-tomatoes',    name: 'Tomatoes',                categoryId: 'cat-vegetables', unit: '500g',       price: 2800,  mrp: 3500,  tags: ['fresh','local','daily'],           description: 'Fresh local tomatoes sourced daily from Udhampur farms',         imageUrl: 'https://images.unsplash.com/photo-1546094096-0df4bcabd337?w=400&h=400&fit=crop' },
    { id: 'prod-spinach',     name: 'Spinach',                 categoryId: 'cat-vegetables', unit: 'bunch',      price: 1500,  mrp: 2000,  tags: ['fresh','local','daily','leafy'],    description: 'Fresh palak from nearby farms, picked every morning',            imageUrl: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=400&fit=crop' },
    { id: 'prod-potatoes',    name: 'Potatoes',                categoryId: 'cat-vegetables', unit: '1kg',        price: 3500,  mrp: 4000,  tags: ['fresh','local'],                   description: 'Aloo from Udhampur region — firm and fresh',                    imageUrl: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&h=400&fit=crop' },
    { id: 'prod-onions',      name: 'Onions',                  categoryId: 'cat-vegetables', unit: '1kg',        price: 4200,  mrp: 5000,  tags: ['fresh','daily'],                   description: 'Red onions, essential for every kitchen',                       imageUrl: 'https://images.unsplash.com/photo-1580201092675-a0a6a6cafbb1?w=400&h=400&fit=crop' },
    { id: 'prod-capsicum',    name: 'Capsicum',                categoryId: 'cat-vegetables', unit: '250g',       price: 2200,  mrp: 2800,  tags: ['fresh'],                           description: 'Crisp green capsicum, great for sabzis',                        imageUrl: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&h=400&fit=crop' },
    { id: 'prod-broccoli',    name: 'Broccoli',                categoryId: 'cat-vegetables', unit: '400g',       price: 4500,  mrp: 6000,  tags: ['fresh','healthy'],                 description: 'Fresh broccoli head, perfect for stir-fry',                     imageUrl: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=400&h=400&fit=crop' },
    { id: 'prod-carrots',     name: 'Carrots',                 categoryId: 'cat-vegetables', unit: '500g',       price: 3000,  mrp: 3500,  tags: ['fresh','local'],                   description: 'Sweet Desi gajar — great for halwa or salads',                  imageUrl: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400&h=400&fit=crop' },
    { id: 'prod-cauliflower', name: 'Cauliflower',             categoryId: 'cat-vegetables', unit: 'piece',      price: 3500,  mrp: 4500,  tags: ['fresh','local','seasonal'],        description: 'Full head of fresh gobi from local farms',                      imageUrl: 'https://images.unsplash.com/photo-1568584711271-6c929fb49b60?w=400&h=400&fit=crop' },
    { id: 'prod-peas',        name: 'Green Peas',              categoryId: 'cat-vegetables', unit: '500g',       price: 4000,  mrp: 5000,  tags: ['fresh','seasonal'],                description: 'Shelled green matar, freshly picked',                           imageUrl: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&h=400&fit=crop' },
    { id: 'prod-ladyfinger',  name: 'Ladyfinger (Bhindi)',     categoryId: 'cat-vegetables', unit: '500g',       price: 3500,  mrp: 4200,  tags: ['fresh','local'],                   description: 'Tender bhindi, perfect for frying or curry',                    imageUrl: 'https://images.unsplash.com/photo-1638944248745-49f40a8ea38e?w=400&h=400&fit=crop' },
    { id: 'prod-bittergourd', name: 'Bitter Gourd (Karela)',   categoryId: 'cat-vegetables', unit: '500g',       price: 3000,  mrp: 3800,  tags: ['fresh','healthy'],                 description: 'Fresh karela for health-conscious cooking',                      imageUrl: 'https://images.unsplash.com/photo-1617692855027-33b14f061079?w=400&h=400&fit=crop' },
    { id: 'prod-bottlegourd', name: 'Bottle Gourd (Lauki)',    categoryId: 'cat-vegetables', unit: 'piece',      price: 2500,  mrp: 3000,  tags: ['fresh','local'],                   description: 'Tender lauki, best for light sabzis',                           imageUrl: 'https://images.unsplash.com/photo-1601648764658-cf37e8c89b70?w=400&h=400&fit=crop' },

    // FRUITS (6)
    { id: 'prod-apples',      name: 'Apples (Kashmir)',        categoryId: 'cat-fruits',     unit: '1kg',        price: 12000, mrp: 15000, tags: ['fresh','local','premium'],         description: 'Kashmiri Red Delicious apples — sweet and crisp',               imageUrl: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400&h=400&fit=crop' },
    { id: 'prod-bananas',     name: 'Bananas',                 categoryId: 'cat-fruits',     unit: 'dozen',      price: 4500,  mrp: 5500,  tags: ['fresh','daily'],                   description: 'Ripe yellow kela, a dozen per pack',                            imageUrl: 'https://images.unsplash.com/photo-1528825871115-3581a5387919?w=400&h=400&fit=crop' },
    { id: 'prod-oranges',     name: 'Oranges (Nagpur)',        categoryId: 'cat-fruits',     unit: '1kg',        price: 8000,  mrp: 10000, tags: ['fresh','seasonal'],                description: 'Juicy Nagpur santra, rich in Vitamin C',                        imageUrl: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=400&h=400&fit=crop' },
    { id: 'prod-pomegranate', name: 'Pomegranate',             categoryId: 'cat-fruits',     unit: 'piece',      price: 6000,  mrp: 7500,  tags: ['fresh','healthy'],                 description: 'Sweet and tangy anaar, great for juicing',                      imageUrl: 'https://images.unsplash.com/photo-1615485925600-97237c4fc1ec?w=400&h=400&fit=crop' },
    { id: 'prod-grapes',      name: 'Green Grapes',            categoryId: 'cat-fruits',     unit: '500g',       price: 7000,  mrp: 9000,  tags: ['fresh'],                           description: 'Seedless green grapes, chilled and sweet',                      imageUrl: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=400&h=400&fit=crop' },
    { id: 'prod-mango',       name: 'Mango (Alphonso)',        categoryId: 'cat-fruits',     unit: '1kg',        price: 18000, mrp: 22000, tags: ['fresh','seasonal','premium'],      description: 'King of mangoes — Alphonso from Ratnagiri',                     imageUrl: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&h=400&fit=crop' },

    // DAIRY & EGGS (5)
    { id: 'prod-milk',        name: 'Full Cream Milk',         categoryId: 'cat-dairy',      unit: '500ml',      price: 2800,  mrp: 3000,  tags: ['daily','fresh'],                   description: 'Fresh full cream milk from local dairy cooperative',             imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&h=400&fit=crop' },
    { id: 'prod-paneer',      name: 'Paneer',                  categoryId: 'cat-dairy',      unit: '200g',       price: 8000,  mrp: 9500,  tags: ['fresh','daily'],                   description: 'Soft and fresh paneer made daily',                              imageUrl: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=400&fit=crop' },
    { id: 'prod-eggs',        name: 'Eggs (Free Range)',       categoryId: 'cat-dairy',      unit: 'tray (12pc)',price: 7200,  mrp: 8000,  tags: ['fresh','daily'],                   description: 'Farm-fresh free range eggs, tray of 12',                        imageUrl: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400&h=400&fit=crop' },
    { id: 'prod-curd',        name: 'Curd (Dahi)',             categoryId: 'cat-dairy',      unit: '500g',       price: 4500,  mrp: 5500,  tags: ['fresh','daily'],                   description: 'Thick and creamy set dahi, prepared fresh',                     imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&h=400&fit=crop' },
    { id: 'prod-butter',      name: 'Butter (Salted)',         categoryId: 'cat-dairy',      unit: '100g',       price: 5500,  mrp: 6500,  tags: ['daily'],                           description: 'Creamy salted makhan for rotis and parathas',                   imageUrl: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400&h=400&fit=crop' },

    // GRAINS & PULSES (5)
    { id: 'prod-basmati',     name: 'Basmati Rice',            categoryId: 'cat-grains',     unit: '1kg',        price: 8500,  mrp: 10000, tags: ['staple'],                          description: 'Long-grain aged Basmati from Jammu region',                     imageUrl: 'https://images.unsplash.com/photo-1536304993881-ff86e0c9c0b3?w=400&h=400&fit=crop' },
    { id: 'prod-toor-dal',    name: 'Toor Dal (Arhar)',        categoryId: 'cat-grains',     unit: '500g',       price: 6500,  mrp: 8000,  tags: ['staple','protein'],                description: 'Yellow toor dal — daily daal staple',                           imageUrl: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&h=400&fit=crop' },
    { id: 'prod-rajma',       name: 'Rajma (Kashmiri)',        categoryId: 'cat-grains',     unit: '500g',       price: 9000,  mrp: 11000, tags: ['staple','local','protein'],        description: 'Authentic Kashmiri rajma — small, flavourful',                  imageUrl: 'https://images.unsplash.com/photo-1612257416648-53e3b3c0b91f?w=400&h=400&fit=crop' },
    { id: 'prod-moong-dal',   name: 'Moong Dal (Split)',       categoryId: 'cat-grains',     unit: '500g',       price: 5500,  mrp: 7000,  tags: ['staple','protein'],                description: 'Split moong dal — light and digestible',                        imageUrl: 'https://images.unsplash.com/photo-1601600576337-c1d8a0d1373c?w=400&h=400&fit=crop' },
    { id: 'prod-atta',        name: 'Whole Wheat Atta',        categoryId: 'cat-grains',     unit: '1kg',        price: 5000,  mrp: 6000,  tags: ['staple','daily'],                  description: 'Stone-ground whole wheat atta for soft rotis',                  imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=400&fit=crop' },

    // HERBS & SPICES (4)
    { id: 'prod-coriander',   name: 'Coriander (Dhaniya)',     categoryId: 'cat-herbs',      unit: 'bunch',      price: 1000,  mrp: 1500,  tags: ['fresh','daily','local'],           description: 'Fresh dhaniya with roots — garnish staple',                     imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop' },
    { id: 'prod-ginger',      name: 'Ginger (Adrak)',          categoryId: 'cat-herbs',      unit: '100g',       price: 1800,  mrp: 2500,  tags: ['fresh','local'],                   description: 'Young fresh adrak, great for chai and curries',                 imageUrl: 'https://images.unsplash.com/photo-1615484477778-ca3b77940c25?w=400&h=400&fit=crop' },
    { id: 'prod-garlic',      name: 'Garlic (Lahsun)',         categoryId: 'cat-herbs',      unit: '100g',       price: 2400,  mrp: 3000,  tags: ['fresh','local'],                   description: 'Plump garlic cloves with strong aroma',                         imageUrl: 'https://images.unsplash.com/photo-1501420193133-5e4e593e5b5e?w=400&h=400&fit=crop' },
    { id: 'prod-green-chili', name: 'Green Chillies',          categoryId: 'cat-herbs',      unit: '100g',       price: 1200,  mrp: 1800,  tags: ['fresh','local','daily'],           description: 'Spicy fresh hari mirch — a must in every kitchen',              imageUrl: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=400&h=400&fit=crop' },

    // DRINKS (3)
    { id: 'prod-water',       name: 'Mineral Water (1L)',      categoryId: 'cat-drinks',     unit: 'bottle',     price: 2000,  mrp: 2000,  tags: [],                                  description: 'Bisleri / Himalayan 1L mineral water bottle',                   imageUrl: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&h=400&fit=crop' },
    { id: 'prod-lassi',       name: 'Sweet Lassi',             categoryId: 'cat-drinks',     unit: '300ml',      price: 4000,  mrp: 5000,  tags: ['fresh','daily'],                   description: 'Thick chilled meethi lassi, made fresh daily',                  imageUrl: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400&h=400&fit=crop' },
    { id: 'prod-nimbu-pani',  name: 'Lime Water (Nimbu Pani)', categoryId: 'cat-drinks',     unit: '500ml',      price: 3500,  mrp: 4500,  tags: ['fresh'],                           description: 'Fresh lime water with a hint of salt and jeera',                imageUrl: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=400&h=400&fit=crop' },

    // CONDIMENTS (3)
    { id: 'prod-mustard-oil', name: 'Mustard Oil',             categoryId: 'cat-condiments', unit: '1L',         price: 19000, mrp: 22000, tags: ['staple'],                          description: 'Cold-pressed Kachi Ghani sarson ka tel',                        imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&h=400&fit=crop' },
    { id: 'prod-salt',        name: 'Rock Salt (Sendha Namak)',categoryId: 'cat-condiments', unit: '1kg',        price: 5000,  mrp: 6000,  tags: ['staple'],                          description: 'Pure Himalayan rock salt from J&K region',                      imageUrl: 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=400&h=400&fit=crop' },
    { id: 'prod-turmeric',    name: 'Turmeric Powder (Haldi)', categoryId: 'cat-condiments', unit: '100g',       price: 3500,  mrp: 4500,  tags: ['staple'],                          description: 'Pure haldi powder — vibrant colour and aroma',                  imageUrl: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&h=400&fit=crop' },

    // HOUSEHOLD (2)
    { id: 'prod-soap',        name: 'Bathing Soap (Dettol)',   categoryId: 'cat-household',  unit: 'piece',      price: 5500,  mrp: 6500,  tags: [],                                  description: 'Dettol Original antibacterial soap bar 75g',                    imageUrl: 'https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?w=400&h=400&fit=crop' },
    { id: 'prod-dishwash',    name: 'Dishwash Liquid (Vim)',   categoryId: 'cat-household',  unit: '500ml',      price: 9500,  mrp: 11000, tags: [],                                  description: 'Vim Active Gel dishwash liquid 500ml',                          imageUrl: 'https://images.unsplash.com/photo-1585842378054-ee2e52f94ba2?w=400&h=400&fit=crop' },
  ]

  for (const p of products) {
    await prisma.product.upsert({
      where: { id: p.id },
      update: { imageUrl: p.imageUrl },
      create: p,
    })
  }
  console.log(`✓ Products created (${products.length})`)

  // ─────────────────────────────────────────────
  // INVENTORY (set stock in both stores)
  // ─────────────────────────────────────────────
  const inventoryData: Array<{
    productId: string
    storeId: string
    quantity: number
    lowStockAt: number
  }> = []

  for (const p of products) {
    // North store
    inventoryData.push({
      productId: p.id,
      storeId: storeNorth.id,
      quantity: Math.floor(Math.random() * 80) + 50, // 50-130 units
      lowStockAt: 10,
    })
    // South store
    inventoryData.push({
      productId: p.id,
      storeId: storeSouth.id,
      quantity: Math.floor(Math.random() * 80) + 50,
      lowStockAt: 10,
    })
  }

  for (const inv of inventoryData) {
    await prisma.inventory.upsert({
      where: {
        productId_storeId: {
          productId: inv.productId,
          storeId: inv.storeId,
        },
      },
      update: { quantity: inv.quantity },
      create: inv,
    })
  }
  console.log(`✓ Inventory seeded (${inventoryData.length} entries across both stores)`)

  // ─────────────────────────────────────────────
  // RIDERS
  // ─────────────────────────────────────────────
  const riderPinHash = await bcrypt.hash('1234', 10)

  const riders = [
    {
      id: 'rider-arjun',
      name: 'Arjun Sharma',
      phone: '+919419100001',
      pinHash: riderPinHash,
      storeId: storeNorth.id,
      status: RiderStatus.OFFLINE,
      vehicleType: 'motorcycle',
      vehicleNo: 'JK02-AB-1234',
      isVerified: true,
      rating: 4.9,
      totalOrders: 342,
    },
    {
      id: 'rider-vikas',
      name: 'Vikas Kumar',
      phone: '+919419100002',
      pinHash: riderPinHash,
      storeId: storeNorth.id,
      status: RiderStatus.OFFLINE,
      vehicleType: 'motorcycle',
      vehicleNo: 'JK02-CD-5678',
      isVerified: true,
      rating: 4.7,
      totalOrders: 218,
    },
    {
      id: 'rider-suresh',
      name: 'Suresh Dogra',
      phone: '+919419100003',
      pinHash: riderPinHash,
      storeId: storeSouth.id,
      status: RiderStatus.OFFLINE,
      vehicleType: 'motorcycle',
      vehicleNo: 'JK02-EF-9012',
      isVerified: true,
      rating: 4.8,
      totalOrders: 195,
    },
  ]

  for (const r of riders) {
    await prisma.rider.upsert({
      where: { phone: r.phone },
      update: {},
      create: r,
    })
  }
  console.log('✓ Riders created (3)')

  // ─────────────────────────────────────────────
  // SUPPLIERS
  // ─────────────────────────────────────────────
  const supplierPasswordHash = await bcrypt.hash('Supplier@123', 10)

  const suppliers = [
    {
      id: 'supplier-ram-vegetables',
      name: 'Ram Vegetables & Fruits',
      phone: '+919419200001',
      email: 'ram.vegetables@gmail.com',
      passwordHash: supplierPasswordHash,
      address: 'Vegetable Mandi, Main Market, Udhampur, J&K 182101',
      categories: ['Vegetables', 'Fruits'],
      gstNumber: '01ABCDE1234F1Z5',
      rating: 4.8,
    },
    {
      id: 'supplier-shiv-dairy',
      name: 'Shiv Dairy & Provisions',
      phone: '+919419200002',
      email: 'shiv.dairy@gmail.com',
      passwordHash: supplierPasswordHash,
      address: 'Near Post Office, Railway Colony, Udhampur, J&K 182101',
      categories: ['Dairy & Eggs', 'Grains & Pulses'],
      gstNumber: '01FGHIJ5678K2Z6',
      rating: 4.6,
    },
  ]

  for (const s of suppliers) {
    await prisma.supplier.upsert({
      where: { phone: s.phone },
      update: {},
      create: s,
    })
  }
  console.log('✓ Suppliers created (2)')

  // ─────────────────────────────────────────────
  // SAMPLE PURCHASE ORDERS
  // ─────────────────────────────────────────────
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  tomorrow.setHours(7, 0, 0, 0)

  const po1 = await prisma.purchaseOrder.upsert({
    where: { id: 'po-001' },
    update: {},
    create: {
      id: 'po-001',
      supplierId: 'supplier-ram-vegetables',
      storeId: storeNorth.id,
      status: POStatus.CONFIRMED,
      totalAmount: 450000, // ₹4,500
      scheduledAt: tomorrow,
      notes: 'Morning delivery before 8 AM',
    },
  })

  await prisma.pOItem.upsert({
    where: { id: 'poitem-001-tomatoes' },
    update: {},
    create: {
      id: 'poitem-001-tomatoes',
      poId: po1.id,
      productId: 'prod-tomatoes',
      quantity: 50,
      unit: '500g packets',
      pricePerUnit: 2400,
      total: 120000,
    },
  })

  await prisma.pOItem.upsert({
    where: { id: 'poitem-001-spinach' },
    update: {},
    create: {
      id: 'poitem-001-spinach',
      poId: po1.id,
      productId: 'prod-spinach',
      quantity: 40,
      unit: 'bunches',
      pricePerUnit: 1200,
      total: 48000,
    },
  })

  await prisma.pOItem.upsert({
    where: { id: 'poitem-001-potatoes' },
    update: {},
    create: {
      id: 'poitem-001-potatoes',
      poId: po1.id,
      productId: 'prod-potatoes',
      quantity: 30,
      unit: '1kg bags',
      pricePerUnit: 3000,
      total: 90000,
    },
  })

  await prisma.pOItem.upsert({
    where: { id: 'poitem-001-coriander' },
    update: {},
    create: {
      id: 'poitem-001-coriander',
      poId: po1.id,
      productId: 'prod-coriander',
      quantity: 80,
      unit: 'bunches',
      pricePerUnit: 800,
      total: 64000,
    },
  })

  console.log('✓ Purchase orders created (1 sample PO)')

  // ─────────────────────────────────────────────
  // COUPONS
  // ─────────────────────────────────────────────
  const now = new Date()
  const sixMonthsLater = new Date(now)
  sixMonthsLater.setMonth(sixMonthsLater.getMonth() + 6)

  const coupons = [
    {
      id: 'coupon-haazir20',
      code: 'HAAZIR20',
      type: 'PERCENT',
      value: 20,           // 20% off
      minOrder: 15000,     // minimum ₹150
      maxDiscount: 10000,  // max discount ₹100
      usageLimit: 500,
      validFrom: now,
      validUntil: sixMonthsLater,
      isActive: true,
    },
    {
      id: 'coupon-fresh50',
      code: 'FRESH50',
      type: 'FLAT',
      value: 5000,         // ₹50 flat off
      minOrder: 30000,     // minimum ₹300
      maxDiscount: null,
      usageLimit: 300,
      validFrom: now,
      validUntil: sixMonthsLater,
      isActive: true,
    },
    {
      id: 'coupon-welcome',
      code: 'WELCOME',
      type: 'FLAT',
      value: 3000,         // ₹30 flat off
      minOrder: 0,         // no minimum — first order
      maxDiscount: null,
      usageLimit: 1,       // one-time use per account
      validFrom: now,
      validUntil: sixMonthsLater,
      isActive: true,
    },
  ]

  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: {},
      create: c,
    })
  }
  console.log('✓ Coupons created (3): HAAZIR20, FRESH50, WELCOME')

  // ─────────────────────────────────────────────
  // SAMPLE USERS (for testing)
  // ─────────────────────────────────────────────
  const sampleUsers = [
    {
      id: 'user-test-001',
      phone: '+919419300001',
      name: 'Rahul Sharma',
      email: 'rahul@example.com',
      loyaltyPoints: 340,
    },
    {
      id: 'user-test-002',
      phone: '+919419300002',
      name: 'Priya Dogra',
      email: 'priya@example.com',
      loyaltyPoints: 120,
    },
  ]

  for (const u of sampleUsers) {
    const user = await prisma.user.upsert({
      where: { phone: u.phone },
      update: {},
      create: u,
    })

    // Add a default address for each test user
    await prisma.address.upsert({
      where: { id: `addr-${u.id}` },
      update: {},
      create: {
        id: `addr-${u.id}`,
        userId: user.id,
        label: 'Home',
        line1: '42, Gandhi Nagar',
        line2: 'Near Government Hospital',
        area: 'Gandhi Nagar',
        city: 'Udhampur',
        pincode: '182101',
        lat: 32.92,
        lng: 75.138,
        isDefault: true,
      },
    })
  }
  console.log('✓ Sample test users created (2)')

  // ─────────────────────────────────────────────
  // SUMMARY
  // ─────────────────────────────────────────────
  console.log('\n✅ Seed complete!')
  console.log('─────────────────────────────────────')
  console.log('  Admin:     admin@anotherbox.in / Admin@123')
  console.log('  Suppliers: ram.vegetables@gmail.com / shiv.dairy@gmail.com  → Supplier@123')
  console.log('  Rider PIN: 1234 (all riders)')
  console.log('  Stores:    North Udhampur + South Udhampur')
  console.log('  Products:  40 items across 8 categories')
  console.log('  Coupons:   HAAZIR20 | FRESH50 | WELCOME')
  console.log('─────────────────────────────────────')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
