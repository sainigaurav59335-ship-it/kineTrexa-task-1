const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');

const seedData = async () => {
  try {
    // 1. Clear existing database collections
    await User.deleteMany({});
    await Restaurant.deleteMany({});
    await MenuItem.deleteMany({});

    console.log('Cleared existing database collections.');

    // 2. Create seed users
    const customer = new User({
      name: 'John Doe',
      email: 'customer@example.com',
      password: 'password123',
      role: 'customer',
    });

    const admin = new User({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin',
    });

    await customer.save();
    await admin.save();
    console.log('Created seed users:');
    console.log('  Customer: customer@example.com (password123)');
    console.log('  Admin: admin@example.com (password123)');

    // 3. Create restaurants
    const restaurantsData = [
      {
        name: 'Burger Bistro',
        cuisine: 'Burgers & Fast Food',
        address: '123 Grill Ave, Foodville',
        imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
        rating: 4.8,
      },
      {
        name: 'Pasta Palace',
        cuisine: 'Italian & Pizza',
        address: '456 Olive St, Rome City',
        imageUrl: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=600&q=80',
        rating: 4.6,
      },
      {
        name: 'Sushi Samurai',
        cuisine: 'Japanese & Seafood',
        address: '789 Sakura Way, Tokyo Plaza',
        imageUrl: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80',
        rating: 4.9,
      },
      {
        name: 'Taco Fiesta',
        cuisine: 'Mexican & Grill',
        address: '321 Salsa Blvd, Sombrerotown',
        imageUrl: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=600&q=80',
        rating: 4.5,
      },
    ];

    const insertedRestaurants = await Restaurant.insertMany(restaurantsData);
    console.log(`Created ${insertedRestaurants.length} restaurants.`);

    // 4. Create menu items for each restaurant
    const menuItemsData = [];

    // Burger Bistro Menu
    const burgerBistroId = insertedRestaurants[0]._id;
    menuItemsData.push(
      {
        restaurantId: burgerBistroId,
        name: 'Classic Cheeseburger',
        description: 'Juicy beef patty with melted cheddar, lettuce, tomato, pickles, and our signature burger sauce on a toasted brioche bun.',
        price: 9.99,
        category: 'Mains',
        imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
        available: true,
      },
      {
        restaurantId: burgerBistroId,
        name: 'Double BBQ Bacon Burger',
        description: 'Two beef patties, crispy bacon, cheddar cheese, onion rings, and smoky BBQ sauce.',
        price: 13.49,
        category: 'Mains',
        imageUrl: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=600&q=80',
        available: true,
      },
      {
        restaurantId: burgerBistroId,
        name: 'Crispy Onion Rings',
        description: 'Golden-fried beer-battered onion rings served with ranch dipping sauce.',
        price: 4.99,
        category: 'Starters',
        imageUrl: 'https://images.unsplash.com/photo-1639024471283-2da7b3c6a267?auto=format&fit=crop&w=600&q=80',
        available: true,
      },
      {
        restaurantId: burgerBistroId,
        name: 'Loaded Cheese Fries',
        description: 'Crispy French fries topped with melted cheddar, bacon bits, jalapeños, and sour cream.',
        price: 6.99,
        category: 'Starters',
        imageUrl: 'https://images.unsplash.com/photo-1585109649139-366815a0d713?auto=format&fit=crop&w=600&q=80',
        available: true,
      },
      {
        restaurantId: burgerBistroId,
        name: 'Fudge Chocolate Brownie',
        description: 'Warm, gooey chocolate brownie topped with chocolate drizzle and served with vanilla ice cream.',
        price: 5.99,
        category: 'Desserts',
        imageUrl: 'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?auto=format&fit=crop&w=600&q=80',
        available: true,
      },
      {
        restaurantId: burgerBistroId,
        name: 'Craft Strawberry Milkshake',
        description: 'Creamy house-made milkshake blended with fresh strawberries and topped with whipped cream.',
        price: 4.49,
        category: 'Beverages',
        imageUrl: 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=600&q=80',
        available: true,
      }
    );

    // Pasta Palace Menu
    const pastaPalaceId = insertedRestaurants[1]._id;
    menuItemsData.push(
      {
        restaurantId: pastaPalaceId,
        name: 'Garlic Bread with Cheese',
        description: 'Toasted baguette slices brushed with garlic butter and topped with melted mozzarella and fresh parsley.',
        price: 4.99,
        category: 'Starters',
        imageUrl: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=600&q=80',
        available: true,
      },
      {
        restaurantId: pastaPalaceId,
        name: 'Fettuccine Alfredo with Chicken',
        description: 'Tender grilled chicken breast served over fettuccine tossed in a rich, creamy Parmesan garlic sauce.',
        price: 14.99,
        category: 'Mains',
        imageUrl: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=600&q=80',
        available: true,
      },
      {
        restaurantId: pastaPalaceId,
        name: 'Margherita Wood-Fired Pizza',
        description: 'Simple and classic: tomato sauce, fresh mozzarella, fresh basil leaves, and a drizzle of extra virgin olive oil.',
        price: 11.99,
        category: 'Mains',
        imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
        available: true,
      },
      {
        restaurantId: pastaPalaceId,
        name: 'Tiramisu',
        description: 'Traditional Italian dessert featuring layers of coffee-soaked ladyfingers and whipped mascarpone cream, dusted with cocoa powder.',
        price: 6.99,
        category: 'Desserts',
        imageUrl: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80',
        available: true,
      },
      {
        restaurantId: pastaPalaceId,
        name: 'San Pellegrino Sparkling Water',
        description: 'Refreshing Italian sparkling mineral water.',
        price: 2.99,
        category: 'Beverages',
        imageUrl: 'https://images.unsplash.com/photo-1608885898957-a599fb18de37?auto=format&fit=crop&w=600&q=80',
        available: true,
      }
    );

    // Sushi Samurai Menu
    const sushiSamuraiId = insertedRestaurants[2]._id;
    menuItemsData.push(
      {
        restaurantId: sushiSamuraiId,
        name: 'Garlic Edamame',
        description: 'Steamed soybeans tossed in garlic chili butter and sprinkled with coarse sea salt.',
        price: 5.49,
        category: 'Starters',
        imageUrl: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
        available: true,
      },
      {
        restaurantId: sushiSamuraiId,
        name: 'Premium California Roll',
        description: 'Real snow crab, avocado, and cucumber wrapped in seaweed and rice, topped with toasted sesame seeds.',
        price: 8.99,
        category: 'Mains',
        imageUrl: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80',
        available: true,
      },
      {
        restaurantId: sushiSamuraiId,
        name: 'Dragon Roll Platter',
        description: 'Eel and cucumber inside, topped with thinly sliced avocado, unagi sauce, and flying fish roe.',
        price: 15.99,
        category: 'Mains',
        imageUrl: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=600&q=80',
        available: true,
      },
      {
        restaurantId: sushiSamuraiId,
        name: 'Matcha Green Tea Ice Cream',
        description: 'Authentic rich, earthy Japanese green tea ice cream topped with red bean paste.',
        price: 4.99,
        category: 'Desserts',
        imageUrl: 'https://images.unsplash.com/photo-1505394033343-4ed85c911b26?auto=format&fit=crop&w=600&q=80',
        available: true,
      },
      {
        restaurantId: sushiSamuraiId,
        name: 'Iced Oolong Tea',
        description: 'Chilled traditional Japanese unsweetened oolong tea.',
        price: 2.49,
        category: 'Beverages',
        imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80',
        available: true,
      }
    );

    // Taco Fiesta Menu
    const tacoFiestaId = insertedRestaurants[3]._id;
    menuItemsData.push(
      {
        restaurantId: tacoFiestaId,
        name: 'Loaded Tortilla Nachos',
        description: 'Warm tortilla chips piled high with black beans, melted cheese sauce, guacamole, pico de gallo, and sour cream.',
        price: 7.99,
        category: 'Starters',
        imageUrl: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?auto=format&fit=crop&w=600&q=80',
        available: true,
      },
      {
        restaurantId: tacoFiestaId,
        name: 'Street Taco Trio',
        description: 'Three soft corn tortillas with choice of grilled steak, chicken, or carnitas, topped with onions, cilantro, and lime.',
        price: 10.99,
        category: 'Mains',
        imageUrl: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=600&q=80',
        available: true,
      },
      {
        restaurantId: tacoFiestaId,
        name: 'Fiesta Chicken Quesadilla',
        description: 'Large flour tortilla stuffed with grilled chicken, melted Jack and cheddar cheeses, bell peppers, and onions.',
        price: 11.49,
        category: 'Mains',
        imageUrl: 'https://images.unsplash.com/photo-1615870216519-2f9fa575fa5c?auto=format&fit=crop&w=600&q=80',
        available: true,
      },
      {
        restaurantId: tacoFiestaId,
        name: 'Warm Cinnamon Churros',
        description: 'Golden fried pastry dough sticks dusted in cinnamon sugar, served with warm dulce de leche dipping sauce.',
        price: 5.49,
        category: 'Desserts',
        imageUrl: 'https://images.unsplash.com/photo-1589135306090-e7273cf1d488?auto=format&fit=crop&w=600&q=80',
        available: true,
      },
      {
        restaurantId: tacoFiestaId,
        name: 'Mexican Horchata',
        description: 'Traditional sweet beverage made from rice milk, cinnamon, and vanilla, served over ice.',
        price: 3.49,
        category: 'Beverages',
        imageUrl: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80',
        available: true,
      }
    );

    await MenuItem.insertMany(menuItemsData);
    console.log(`Created ${menuItemsData.length} menu items.`);
    console.log('Database seeding successfully complete!');
  } catch (error) {
    console.error('Error seeding data:', error);
  }
};

// Export the seed function
module.exports = seedData;

// If run directly via command line
if (require.main === module) {
  const { connectDB, disconnectDB } = require('../config/db');
  require('dotenv').config();
  (async () => {
    await connectDB();
    await disconnectDB();
  })();
}
