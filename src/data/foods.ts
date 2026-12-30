import type { FoodCategory, FoodItem } from '../types';
import { EXTRA_CATEGORY_FOODS } from './categoryCatalog';
import { diversifyFoodImages } from './foodPhotos';

const CATEGORY_DEFINITIONS: Omit<FoodCategory, 'itemCount'>[] = [
  {
    id: 'cat-biryani',
    name: 'Biryani',
    slug: 'biryani',
    image:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cat-pizza',
    name: 'Pizza',
    slug: 'pizza',
    image:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cat-burgers',
    name: 'Burgers',
    slug: 'burgers',
    image:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cat-sushi',
    name: 'Sushi',
    slug: 'sushi',
    image:
      'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cat-south-indian',
    name: 'South Indian',
    slug: 'south-indian',
    image:
      'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cat-healthy',
    name: 'Healthy',
    slug: 'healthy',
    image:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cat-mexican',
    name: 'Mexican',
    slug: 'mexican',
    image:
      'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cat-chinese',
    name: 'Chinese',
    slug: 'chinese',
    image:
      'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cat-street-food',
    name: 'Street Food',
    slug: 'street-food',
    image:
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cat-noodles',
    name: 'Asian Bowls',
    slug: 'asian-bowls',
    image:
      'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cat-desserts',
    name: 'Desserts',
    slug: 'desserts',
    image:
      'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'cat-beverages',
    name: 'Beverages',
    slug: 'beverages',
    image:
      'https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=400&q=80',
  },
];

const BASE_FOODS: FoodItem[] = [
  /* rest-01: Spice Route Kitchen */
  {
    id: 'food-01',
    restaurantId: 'rest-01',
    restaurantName: 'Spice Route Kitchen',
    name: 'Hyderabadi Dum Biryani',
    description:
      'Aromatic saffron basmati rice slow-cooked with spiced tender chicken, crispy onions, and fresh mint.',
    price: 329,
    originalPrice: 399,
    image:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=80',
    category: 'Biryani',
    dietary: 'non-veg',
    rating: 4.8,
    reviewCount: 642,
    isPopular: true,
    isBestseller: true,
    preparationTime: '20 min',
  },
  {
    id: 'food-07',
    restaurantId: 'rest-01',
    restaurantName: 'Spice Route Kitchen',
    name: 'Smoked Paneer Butter Masala',
    description:
      'Char-grilled cottage cheese cubes simmered in velvety tomato-cashew gravy finished with kasuri methi.',
    price: 289,
    image:
      'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=700&q=80',
    category: 'North Indian',
    dietary: 'veg',
    rating: 4.7,
    reviewCount: 418,
    isBestseller: true,
    preparationTime: '18 min',
  },
  {
    id: 'food-08',
    restaurantId: 'rest-01',
    restaurantName: 'Spice Route Kitchen',
    name: 'Subz Nizami Dum Biryani',
    description:
      'Layered garden vegetables, paneer, and caramelized shallots sealed in saffron-infused basmati rice with raita.',
    price: 259,
    originalPrice: 299,
    image:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=80',
    category: 'Biryani',
    dietary: 'veg',
    rating: 4.6,
    reviewCount: 287,
    preparationTime: '20 min',
  },
  {
    id: 'food-09',
    restaurantId: 'rest-01',
    restaurantName: 'Spice Route Kitchen',
    name: 'Tandoori Chicken Platter',
    description:
      'Overnight-marinated bone-in chicken roasted in a clay tandoor, served with mint chutney and pickled onions.',
    price: 389,
    image:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=700&q=80',
    category: 'Tandoor',
    dietary: 'non-veg',
    rating: 4.8,
    reviewCount: 356,
    isBestseller: true,
    preparationTime: '22 min',
  },
  {
    id: 'food-62',
    restaurantId: 'rest-01',
    restaurantName: 'Spice Route Kitchen',
    name: 'Lucknowi Awadhi Chicken Biryani',
    description:
      'Delicate yakhni-cooked basmati rice layered with succulent chicken, kewra water, rose petals, and saffron.',
    price: 349,
    originalPrice: 399,
    image:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=80',
    category: 'Biryani',
    dietary: 'non-veg',
    rating: 4.8,
    reviewCount: 318,
    isBestseller: true,
    preparationTime: '22 min',
  },
  {
    id: 'food-63',
    restaurantId: 'rest-01',
    restaurantName: 'Spice Route Kitchen',
    name: 'Kolkata Potato & Egg Biryani',
    description:
      'Lightly spiced fragrant saffron rice featuring melt-in-mouth golden potato, boiled egg, and caramelized onion.',
    price: 279,
    image:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=80',
    category: 'Biryani',
    dietary: 'non-veg',
    rating: 4.7,
    reviewCount: 245,
    preparationTime: '20 min',
  },
  {
    id: 'food-30',
    restaurantId: 'rest-01',
    restaurantName: 'Spice Route Kitchen',
    name: 'Garlic Butter Naan Basket (3 pcs)',
    description:
      'Blistered tandoor-baked flatbreads brushed generously with roasted garlic butter and cilantro.',
    price: 149,
    image:
      'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=700&q=80',
    category: 'North Indian',
    dietary: 'veg',
    rating: 4.7,
    reviewCount: 290,
    preparationTime: '10 min',
  },

  /* rest-02: Forno Woodfire Pizza */
  {
    id: 'food-02',
    restaurantId: 'rest-02',
    restaurantName: 'Forno Woodfire Pizza',
    name: 'Burrata Margherita Pizza',
    description:
      'Blistered sourdough crust topped with San Marzano tomato sauce, creamy burrata, basil, and olive oil.',
    price: 449,
    originalPrice: 499,
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=700&q=80',
    category: 'Pizza',
    dietary: 'veg',
    rating: 4.9,
    reviewCount: 518,
    isPopular: true,
    isBestseller: true,
    preparationTime: '18 min',
  },
  {
    id: 'food-10',
    restaurantId: 'rest-02',
    restaurantName: 'Forno Woodfire Pizza',
    name: 'Hot Honey Pepperoni Pizza',
    description:
      'Wood-fired crust layered with mozzarella, crisp pepperoni cups, oregano, and chili-infused blossom honey.',
    price: 519,
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=700&q=80',
    category: 'Pizza',
    dietary: 'non-veg',
    rating: 4.8,
    reviewCount: 392,
    isBestseller: true,
    preparationTime: '20 min',
  },
  {
    id: 'food-11',
    restaurantId: 'rest-02',
    restaurantName: 'Forno Woodfire Pizza',
    name: 'Charred Mushroom & Truffle Pizza',
    description:
      'Roasted cremini mushrooms, garlic cream base, fior di latte, fresh thyme, and white truffle drizzle.',
    price: 469,
    image:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=700&q=80',
    category: 'Pizza',
    dietary: 'veg',
    rating: 4.7,
    reviewCount: 244,
    preparationTime: '19 min',
  },
  {
    id: 'food-64',
    restaurantId: 'rest-02',
    restaurantName: 'Forno Woodfire Pizza',
    name: 'Four Cheese Quattro Formaggi Pizza',
    description:
      'Ultra-creamy blend of mozzarella, aged parmesan, smooth ricotta, and tangy gorgonzola on blistered sourdough.',
    price: 499,
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=700&q=80',
    category: 'Pizza',
    dietary: 'veg',
    rating: 4.8,
    reviewCount: 276,
    isBestseller: true,
    preparationTime: '18 min',
  },
  {
    id: 'food-65',
    restaurantId: 'rest-02',
    restaurantName: 'Forno Woodfire Pizza',
    name: 'Tandoori Paneer Tikka Pizza',
    description:
      'Smoky tandoor-roasted cottage cheese, red onions, charred capsicum, mozzarella, and cool mint drizzle.',
    price: 459,
    originalPrice: 519,
    image:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=700&q=80',
    category: 'Pizza',
    dietary: 'veg',
    rating: 4.8,
    reviewCount: 388,
    isPopular: true,
    isBestseller: true,
    preparationTime: '19 min',
  },
  {
    id: 'food-66',
    restaurantId: 'rest-02',
    restaurantName: 'Forno Woodfire Pizza',
    name: 'Farmhouse Garden Veggie Pizza',
    description:
      'Crisp wood-fired base loaded with zucchini, roasted bell peppers, black olives, sweet corn, and fresh basil.',
    price: 419,
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=700&q=80',
    category: 'Pizza',
    dietary: 'veg',
    rating: 4.6,
    reviewCount: 214,
    preparationTime: '18 min',
  },
  {
    id: 'food-12',
    restaurantId: 'rest-02',
    restaurantName: 'Forno Woodfire Pizza',
    name: 'Basil Pesto Penne Pasta',
    description:
      'Al dente penne tossed in vibrant basil-pine nut pesto, cherry tomatoes, aged parmesan, and garlic oil.',
    price: 349,
    image:
      'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=700&q=80',
    category: 'Pasta',
    dietary: 'veg',
    rating: 4.7,
    reviewCount: 226,
    isBestseller: true,
    preparationTime: '16 min',
  },

  /* rest-03: Smash & Stack Burgers */
  {
    id: 'food-03',
    restaurantId: 'rest-03',
    restaurantName: 'Smash & Stack Burgers',
    name: 'Crispy Truffle Smash Burger',
    description:
      'Double seared patty with aged cheddar, caramelized onions, pickles, and house truffle aioli in brioche.',
    price: 299,
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80',
    category: 'Burgers',
    dietary: 'non-veg',
    rating: 4.7,
    reviewCount: 389,
    isPopular: true,
    isBestseller: true,
    preparationTime: '15 min',
  },
  {
    id: 'food-13',
    restaurantId: 'rest-03',
    restaurantName: 'Smash & Stack Burgers',
    name: 'Spicy Nashville Chicken Burger',
    description:
      'Buttermilk fried chicken glazed in chili oil, topped with crisp slaw and cool dill mayo on toasted potato bun.',
    price: 279,
    originalPrice: 319,
    image:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=700&q=80',
    category: 'Burgers',
    dietary: 'non-veg',
    rating: 4.8,
    reviewCount: 304,
    isBestseller: true,
    preparationTime: '16 min',
  },
  {
    id: 'food-14',
    restaurantId: 'rest-03',
    restaurantName: 'Smash & Stack Burgers',
    name: 'Smoky Black Bean Melt Burger',
    description:
      'Seared chipotle black bean patty with melted Monterey Jack, avocado crema, and pickled jalapeños.',
    price: 249,
    image:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=700&q=80',
    category: 'Burgers',
    dietary: 'veg',
    rating: 4.5,
    reviewCount: 176,
    preparationTime: '14 min',
  },
  {
    id: 'food-67',
    restaurantId: 'rest-03',
    restaurantName: 'Smash & Stack Burgers',
    name: 'Crispy Aloo Tikki Classic Burger',
    description:
      'Golden spiced potato & pea patty layered with crisp lettuce, juicy tomato, onions, and tangy house sauce.',
    price: 179,
    image:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=700&q=80',
    category: 'Burgers',
    dietary: 'veg',
    rating: 4.6,
    reviewCount: 412,
    isBestseller: true,
    preparationTime: '12 min',
  },
  {
    id: 'food-68',
    restaurantId: 'rest-03',
    restaurantName: 'Smash & Stack Burgers',
    name: 'Double BBQ Onion Ring Smash Burger',
    description:
      'Double seared smashed patties stacked with melted cheddar, crispy beer-battered onion rings, and smoky BBQ glaze.',
    price: 349,
    originalPrice: 399,
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80',
    category: 'Burgers',
    dietary: 'non-veg',
    rating: 4.9,
    reviewCount: 356,
    isPopular: true,
    isBestseller: true,
    preparationTime: '16 min',
  },
  {
    id: 'food-69',
    restaurantId: 'rest-03',
    restaurantName: 'Smash & Stack Burgers',
    name: 'Peri-Peri Grilled Paneer Burger',
    description:
      'Thick char-grilled cottage cheese slab brushed in peri-peri spice with crunchy slaw and garlic mayo.',
    price: 259,
    image:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=700&q=80',
    category: 'Burgers',
    dietary: 'veg',
    rating: 4.7,
    reviewCount: 288,
    isBestseller: true,
    preparationTime: '14 min',
  },
  {
    id: 'food-70',
    restaurantId: 'rest-03',
    restaurantName: 'Smash & Stack Burgers',
    name: 'Classic American Cheeseburger',
    description:
      'Juicy seared patty topped with double American cheese, dill pickles, diced white onions, and tangy mustard.',
    price: 229,
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80',
    category: 'Burgers',
    dietary: 'non-veg',
    rating: 4.6,
    reviewCount: 234,
    preparationTime: '12 min',
  },
  {
    id: 'food-71',
    restaurantId: 'rest-03',
    restaurantName: 'Smash & Stack Burgers',
    name: 'Korean Gochujang Fried Chicken Burger',
    description:
      'Extra-crunchy fried chicken glazed in sweet-spicy gochujang sauce with toasted sesame slaw on brioche.',
    price: 309,
    image:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=700&q=80',
    category: 'Burgers',
    dietary: 'non-veg',
    rating: 4.8,
    reviewCount: 291,
    isBestseller: true,
    preparationTime: '16 min',
  },
  {
    id: 'food-72',
    restaurantId: 'rest-03',
    restaurantName: 'Smash & Stack Burgers',
    name: 'Mushroom Swiss Gourmet Burger',
    description:
      'Sautéed thyme-garlic mushrooms and melted Swiss cheese draped over a seared patty with caramelized onions.',
    price: 319,
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80',
    category: 'Burgers',
    dietary: 'non-veg',
    rating: 4.7,
    reviewCount: 189,
    preparationTime: '16 min',
  },
  {
    id: 'food-31',
    restaurantId: 'rest-03',
    restaurantName: 'Smash & Stack Burgers',
    name: 'Loaded Peri-Peri Crinkle Fries',
    description:
      'Golden extra-crispy crinkle fries dusted with spicy peri-peri seasoning and served with garlic dip.',
    price: 159,
    image:
      'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=700&q=80',
    category: 'Sides',
    dietary: 'veg',
    rating: 4.6,
    reviewCount: 412,
    isBestseller: true,
    preparationTime: '10 min',
  },

  /* rest-04: Sakura Sushi Bar */
  {
    id: 'food-04',
    restaurantId: 'rest-04',
    restaurantName: 'Sakura Sushi Bar',
    name: 'Dragon Crunch Sushi Roll',
    description:
      'Fresh avocado, cucumber, and crispy tempura rolled with nori, sesame glaze, and spicy mayo drizzle.',
    price: 529,
    originalPrice: 599,
    image:
      'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=700&q=80',
    category: 'Sushi',
    dietary: 'veg',
    rating: 4.9,
    reviewCount: 274,
    isPopular: true,
    isBestseller: true,
    preparationTime: '22 min',
  },
  {
    id: 'food-15',
    restaurantId: 'rest-04',
    restaurantName: 'Sakura Sushi Bar',
    name: 'Salmon Nigiri Tasting Box',
    description:
      'Six pieces of chilled Atlantic salmon over seasoned sushi rice served with pickled ginger, wasabi, and soy.',
    price: 649,
    image:
      'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=700&q=80',
    category: 'Sushi',
    dietary: 'non-veg',
    rating: 4.9,
    reviewCount: 211,
    isBestseller: true,
    preparationTime: '20 min',
  },
  {
    id: 'food-16',
    restaurantId: 'rest-04',
    restaurantName: 'Sakura Sushi Bar',
    name: 'Miso Tonkotsu Ramen Bowl',
    description:
      'Slow-simmered savory broth with springy ramen noodles, soft-boiled egg, scallions, sweet corn, and nori.',
    price: 489,
    image:
      'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=700&q=80',
    category: 'Asian Bowls',
    dietary: 'non-veg',
    rating: 4.7,
    reviewCount: 185,
    preparationTime: '18 min',
  },

  /* rest-05: Dakshin Spice House */
  {
    id: 'food-05',
    restaurantId: 'rest-05',
    restaurantName: 'Dakshin Spice House',
    name: 'Ghee Roast Masala Dosa',
    description:
      'Golden crisp fermented crepe brushed with pure ghee, stuffed with spiced potato masala and chutneys.',
    price: 169,
    image:
      'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=700&q=80',
    category: 'South Indian',
    dietary: 'veg',
    rating: 4.8,
    reviewCount: 812,
    isPopular: true,
    isBestseller: true,
    preparationTime: '12 min',
  },
  {
    id: 'food-17',
    restaurantId: 'rest-05',
    restaurantName: 'Dakshin Spice House',
    name: 'Podi Button Idli Combo',
    description:
      'Steamed miniature rice cakes tossed in aromatic lentil gunpowder and ghee, paired with hot sambar.',
    price: 139,
    originalPrice: 169,
    image:
      'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=700&q=80',
    category: 'South Indian',
    dietary: 'veg',
    rating: 4.7,
    reviewCount: 540,
    isBestseller: true,
    preparationTime: '10 min',
  },
  {
    id: 'food-18',
    restaurantId: 'rest-05',
    restaurantName: 'Dakshin Spice House',
    name: 'Mysore Onion Rava Dosa',
    description:
      'Lacy crisp semolina crepe studded with shallots, green chilies, and curry leaves with red garlic chutney.',
    price: 189,
    image:
      'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=700&q=80',
    category: 'South Indian',
    dietary: 'veg',
    rating: 4.6,
    reviewCount: 312,
    preparationTime: '14 min',
  },

  /* rest-06: Green Bowl Co. */
  {
    id: 'food-06',
    restaurantId: 'rest-06',
    restaurantName: 'Green Bowl Co.',
    name: 'Avocado & Quinoa Power Bowl',
    description:
      'Herb quinoa, roasted sweet potato, ripe avocado, chickpeas, baby spinach, and lemon tahini dressing.',
    price: 349,
    image:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=700&q=80',
    category: 'Healthy',
    dietary: 'veg',
    rating: 4.6,
    reviewCount: 215,
    isPopular: true,
    isBestseller: true,
    preparationTime: '14 min',
  },
  {
    id: 'food-19',
    restaurantId: 'rest-06',
    restaurantName: 'Green Bowl Co.',
    name: 'Mediterranean Harvest Salad',
    description:
      'Crisp romaine, cherry tomatoes, cucumber, Kalamata olives, crumbled feta, and oregano vinaigrette.',
    price: 299,
    image:
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=80',
    category: 'Healthy',
    dietary: 'veg',
    rating: 4.5,
    reviewCount: 164,
    preparationTime: '10 min',
  },
  {
    id: 'food-20',
    restaurantId: 'rest-06',
    restaurantName: 'Green Bowl Co.',
    name: 'Herb Grilled Chicken Grain Bowl',
    description:
      'High-protein lemon-herb chicken breast over warm brown rice, charred broccoli, edamame, and sesame dressing.',
    price: 389,
    originalPrice: 439,
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=80',
    category: 'Healthy',
    dietary: 'non-veg',
    rating: 4.8,
    reviewCount: 248,
    isBestseller: true,
    preparationTime: '15 min',
  },

  /* rest-07: Noodle Republic */
  {
    id: 'food-21',
    restaurantId: 'rest-07',
    restaurantName: 'Noodle Republic',
    name: 'Spicy Sesame Dan Dan Noodles',
    description:
      'Hand-pulled wheat noodles tossed in roasted sesame chili paste, bok choy, crushed peanuts, and scallions.',
    price: 319,
    image:
      'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=700&q=80',
    category: 'Asian Bowls',
    dietary: 'veg',
    rating: 4.6,
    reviewCount: 289,
    isBestseller: true,
    preparationTime: '16 min',
  },
  {
    id: 'food-22',
    restaurantId: 'rest-07',
    restaurantName: 'Noodle Republic',
    name: 'Teriyaki Chicken Ramen',
    description:
      'Glazed seared chicken over savory ginger-soy broth, soft egg, bamboo shoots, and toasted sesame seeds.',
    price: 379,
    originalPrice: 429,
    image:
      'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=700&q=80',
    category: 'Asian Bowls',
    dietary: 'non-veg',
    rating: 4.5,
    reviewCount: 204,
    preparationTime: '18 min',
  },
  {
    id: 'food-23',
    restaurantId: 'rest-07',
    restaurantName: 'Noodle Republic',
    name: 'Crispy Garlic Hakka Noodles',
    description:
      'Wok-charred noodles with shredded cabbage, bell peppers, burnt garlic oil, and house soy glaze.',
    price: 269,
    image:
      'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=700&q=80',
    category: 'Chinese',
    dietary: 'veg',
    rating: 4.4,
    reviewCount: 175,
    preparationTime: '14 min',
  },

  /* rest-08: Nizam Royal Biryani */
  {
    id: 'food-24',
    restaurantId: 'rest-08',
    restaurantName: 'Nizam Royal Biryani',
    name: 'Royal Mutton Dum Biryani',
    description:
      'Slow-braised succulent mutton layered with aged long-grain basmati, whole spices, and saffron milk.',
    price: 429,
    originalPrice: 479,
    image:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=80',
    category: 'Biryani',
    dietary: 'non-veg',
    rating: 4.6,
    reviewCount: 512,
    isBestseller: true,
    preparationTime: '24 min',
  },
  {
    id: 'food-25',
    restaurantId: 'rest-08',
    restaurantName: 'Nizam Royal Biryani',
    name: 'Mughlai Chicken Fry Piece Biryani',
    description:
      'Fragrant biryani rice topped with crisp spice-tossed boneless chicken bites and mirchi ka salan.',
    price: 339,
    image:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=80',
    category: 'Biryani',
    dietary: 'non-veg',
    rating: 4.5,
    reviewCount: 398,
    preparationTime: '22 min',
  },
  {
    id: 'food-26',
    restaurantId: 'rest-08',
    restaurantName: 'Nizam Royal Biryani',
    name: 'Paneer Tikka Handi Biryani',
    description:
      'Charred cottage cheese skewers nestled inside spiced dum basmati rice with mint cooling raita.',
    price: 279,
    image:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=700&q=80',
    category: 'Biryani',
    dietary: 'veg',
    rating: 4.3,
    reviewCount: 221,
    preparationTime: '20 min',
  },

  /* rest-09: Crème & Crumb Bakery */
  {
    id: 'food-73',
    restaurantId: 'rest-08',
    restaurantName: 'Nizam Royal Biryani',
    name: 'Ambur Star Mutton Biryani',
    description:
      'Iconic Tamil Nadu style Seeraga samba rice slow-cooked with tender mutton, red chili paste, and fresh mint.',
    price: 449,
    image:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=80',
    category: 'Biryani',
    dietary: 'non-veg',
    rating: 4.8,
    reviewCount: 364,
    isBestseller: true,
    preparationTime: '24 min',
  },
  {
    id: 'food-74',
    restaurantId: 'rest-08',
    restaurantName: 'Nizam Royal Biryani',
    name: 'Malabar Thalassery Fish Biryani',
    description:
      'Fragrant short-grain Kaima rice layered with masala-fried kingfish, golden cashews, raisins, and crispy shallots.',
    price: 419,
    originalPrice: 469,
    image:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=80',
    category: 'Biryani',
    dietary: 'non-veg',
    rating: 4.7,
    reviewCount: 229,
    preparationTime: '25 min',
  },
  {
    id: 'food-75',
    restaurantId: 'rest-08',
    restaurantName: 'Nizam Royal Biryani',
    name: 'Dindigul Pepper Chicken Biryani',
    description:
      'Bold black-peppercorn and tangy curd biryani made with aromatic samba rice and bone-in succulent chicken.',
    price: 349,
    image:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=80',
    category: 'Biryani',
    dietary: 'non-veg',
    rating: 4.6,
    reviewCount: 278,
    isBestseller: true,
    preparationTime: '22 min',
  },
  {
    id: 'food-76',
    restaurantId: 'rest-08',
    restaurantName: 'Nizam Royal Biryani',
    name: 'Egg Masala Dum Biryani',
    description:
      'Two masala-roast boiled eggs tucked beneath saffron-steamed dum basmati rice with cooling cucumber raita.',
    price: 229,
    image:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=80',
    category: 'Biryani',
    dietary: 'non-veg',
    rating: 4.4,
    reviewCount: 312,
    preparationTime: '18 min',
  },
  {
    id: 'food-77',
    restaurantId: 'rest-08',
    restaurantName: 'Nizam Royal Biryani',
    name: 'Jackfruit (Kathal) Veg Dum Biryani',
    description:
      'Meaty young jackfruit slow-braised in caramelized onion-ginger masala and sealed in aged basmati rice.',
    price: 269,
    image:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=700&q=80',
    category: 'Biryani',
    dietary: 'veg',
    rating: 4.5,
    reviewCount: 164,
    preparationTime: '20 min',
  },
  {
    id: 'food-78',
    restaurantId: 'rest-08',
    restaurantName: 'Nizam Royal Biryani',
    name: 'Prawn Zafrani Dum Biryani',
    description:
      'Succulent tiger prawns tossed in saffron-cardamom spice masala layered over steaming long-grain basmati.',
    price: 469,
    originalPrice: 529,
    image:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=80',
    category: 'Biryani',
    dietary: 'non-veg',
    rating: 4.8,
    reviewCount: 204,
    isPopular: true,
    isBestseller: true,
    preparationTime: '24 min',
  },
  {
    id: 'food-27',
    restaurantId: 'rest-09',
    restaurantName: 'Crème & Crumb Bakery',
    name: 'Assorted Glazed Donut Box (4 pcs)',
    description:
      'Pillow-soft brioche donuts finished in dark Belgian ganache, vanilla bean glaze, salted caramel, and berry.',
    price: 349,
    originalPrice: 399,
    image:
      'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=700&q=80',
    category: 'Desserts',
    dietary: 'veg',
    rating: 4.9,
    reviewCount: 428,
    isBestseller: true,
    preparationTime: '10 min',
  },
  {
    id: 'food-28',
    restaurantId: 'rest-09',
    restaurantName: 'Crème & Crumb Bakery',
    name: 'Dutch Truffle Chocolate Cake Slice',
    description:
      'Decadent multi-layered 70% dark chocolate sponge frosted in silky whipped ganache.',
    price: 229,
    image:
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=80',
    category: 'Desserts',
    dietary: 'veg',
    rating: 4.9,
    reviewCount: 384,
    isPopular: true,
    isBestseller: true,
    preparationTime: '8 min',
  },
  {
    id: 'food-29',
    restaurantId: 'rest-09',
    restaurantName: 'Crème & Crumb Bakery',
    name: 'Strawberry Cream Brioche Roll',
    description:
      'Flaky laminated pastry layered with whipped mascarpone cream and fresh strawberry compote.',
    price: 219,
    image:
      'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=700&q=80',
    category: 'Desserts',
    dietary: 'veg',
    rating: 4.7,
    reviewCount: 162,
    preparationTime: '10 min',
  },

  /* rest-10: Taco Fiesta Kitchen */
  {
    id: 'food-32',
    restaurantId: 'rest-10',
    restaurantName: 'Taco Fiesta Kitchen',
    name: 'Crispy Chipotle Chicken Tacos (3 pcs)',
    description:
      'Warm corn tortillas filled with smoky grilled chicken, pico de gallo, pickled onions, and lime crema.',
    price: 289,
    originalPrice: 329,
    image:
      'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=700&q=80',
    category: 'Mexican',
    dietary: 'non-veg',
    rating: 4.7,
    reviewCount: 342,
    isPopular: true,
    isBestseller: true,
    preparationTime: '14 min',
  },
  {
    id: 'food-33',
    restaurantId: 'rest-10',
    restaurantName: 'Taco Fiesta Kitchen',
    name: 'Loaded Guacamole Bean Burrito',
    description:
      'Jumbo grilled flour tortilla stuffed with cilantro-lime rice, black beans, salsa fresca, cheese, and guac.',
    price: 269,
    image:
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=700&q=80',
    category: 'Mexican',
    dietary: 'veg',
    rating: 4.6,
    reviewCount: 264,
    isBestseller: true,
    preparationTime: '15 min',
  },
  {
    id: 'food-34',
    restaurantId: 'rest-10',
    restaurantName: 'Taco Fiesta Kitchen',
    name: 'Fajita Veggie Quesadilla',
    description:
      'Golden pressed tortilla packed with blistered peppers, sweet corn, Oaxaca cheese, and sour cream dip.',
    price: 249,
    image:
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=700&q=80',
    category: 'Mexican',
    dietary: 'veg',
    rating: 4.5,
    reviewCount: 198,
    preparationTime: '12 min',
  },
  {
    id: 'food-35',
    restaurantId: 'rest-10',
    restaurantName: 'Taco Fiesta Kitchen',
    name: 'Spicy Salsa Nacho Fries',
    description:
      'Crisp golden fries topped with warm queso, jalapeños, black olives, and smoky tomato salsa.',
    price: 189,
    image:
      'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=700&q=80',
    category: 'Mexican',
    dietary: 'veg',
    rating: 4.6,
    reviewCount: 215,
    preparationTime: '10 min',
  },

  /* rest-11: Beijing Wok Express */
  {
    id: 'food-36',
    restaurantId: 'rest-11',
    restaurantName: 'Beijing Wok Express',
    name: 'Steamed Himalayan Chicken Momos (8 pcs)',
    description:
      'Hand-pleated thin dumplings filled with juicy herb chicken, served with fiery red garlic chutney.',
    price: 219,
    originalPrice: 259,
    image:
      'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=700&q=80',
    category: 'Chinese',
    dietary: 'non-veg',
    rating: 4.7,
    reviewCount: 486,
    isPopular: true,
    isBestseller: true,
    preparationTime: '14 min',
  },
  {
    id: 'food-37',
    restaurantId: 'rest-11',
    restaurantName: 'Beijing Wok Express',
    name: 'Schezwan Veg Hakka Noodles',
    description:
      'High-flame wok noodles tossed with crunchy veggies, smoked chili-garlic Schezwan sauce, and scallions.',
    price: 239,
    image:
      'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=700&q=80',
    category: 'Chinese',
    dietary: 'veg',
    rating: 4.5,
    reviewCount: 312,
    isBestseller: true,
    preparationTime: '15 min',
  },
  {
    id: 'food-38',
    restaurantId: 'rest-11',
    restaurantName: 'Beijing Wok Express',
    name: 'Crispy Chili Paneer Momos (6 pcs)',
    description:
      'Pan-seared cottage cheese dumplings tossed in tangy soy-chili glaze and toasted sesame seeds.',
    price: 229,
    image:
      'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=700&q=80',
    category: 'Chinese',
    dietary: 'veg',
    rating: 4.6,
    reviewCount: 254,
    preparationTime: '16 min',
  },

  /* rest-12: Mediterranean Mezze */
  {
    id: 'food-39',
    restaurantId: 'rest-12',
    restaurantName: 'Mediterranean Mezze',
    name: 'Chargrilled Chicken Kebab Wrap',
    description:
      'Smoky sumac-spiced chicken wrapped in warm pita with creamy hummus, pickled turnips, and garlic toum.',
    price: 289,
    image:
      'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=700&q=80',
    category: 'Wraps',
    dietary: 'non-veg',
    rating: 4.8,
    reviewCount: 344,
    isBestseller: true,
    preparationTime: '16 min',
  },
  {
    id: 'food-40',
    restaurantId: 'rest-12',
    restaurantName: 'Mediterranean Mezze',
    name: 'Crispy Falafel & Hummus Bowl',
    description:
      'Golden herb chickpea falafels served over whipped tahini hummus, tabbouleh salad, and warm pita wedges.',
    price: 319,
    originalPrice: 369,
    image:
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=80',
    category: 'Healthy',
    dietary: 'veg',
    rating: 4.7,
    reviewCount: 229,
    isBestseller: true,
    preparationTime: '14 min',
  },
  {
    id: 'food-41',
    restaurantId: 'rest-12',
    restaurantName: 'Mediterranean Mezze',
    name: 'Smoky Club Grilled Sandwich',
    description:
      'Toasted sourdough sandwich layered with grilled peppers, herb pesto, feta, and crisp greens.',
    price: 249,
    image:
      'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=700&q=80',
    category: 'Snacks',
    dietary: 'veg',
    rating: 4.5,
    reviewCount: 158,
    preparationTime: '12 min',
  },

  /* rest-13: Chai & Chaat Corner */
  {
    id: 'food-42',
    restaurantId: 'rest-13',
    restaurantName: 'Chai & Chaat Corner',
    name: 'Punjabi Samosa Chaat Platter',
    description:
      'Crushed flaky spiced potato samosas topped with tangy tamarind, mint chutney, yogurt, and crunchy sev.',
    price: 129,
    originalPrice: 159,
    image:
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=80',
    category: 'Street Food',
    dietary: 'veg',
    rating: 4.8,
    reviewCount: 742,
    isPopular: true,
    isBestseller: true,
    preparationTime: '10 min',
  },
  {
    id: 'food-43',
    restaurantId: 'rest-13',
    restaurantName: 'Chai & Chaat Corner',
    name: 'Bombay Masala Toast Sandwich',
    description:
      'Butter-toasted bread stuffed with spiced potato mash, beets, green chutney, cheese, and chaat masala.',
    price: 149,
    image:
      'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=700&q=80',
    category: 'Street Food',
    dietary: 'veg',
    rating: 4.6,
    reviewCount: 418,
    isBestseller: true,
    preparationTime: '12 min',
  },
  {
    id: 'food-44',
    restaurantId: 'rest-13',
    restaurantName: 'Chai & Chaat Corner',
    name: 'Dahi Puri & Sev Basket',
    description:
      'Eight crisp hollow puris generously stuffed with chilled sweet curd, spiced potatoes, and pomegranate.',
    price: 119,
    image:
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=80',
    category: 'Street Food',
    dietary: 'veg',
    rating: 4.7,
    reviewCount: 512,
    preparationTime: '8 min',
  },
  {
    id: 'food-79',
    restaurantId: 'rest-13',
    restaurantName: 'Chai & Chaat Corner',
    name: 'Mumbai Butter Pav Bhaji',
    description:
      'Rich spiced vegetable mash topped with melting Amul butter, chopped onions, lemon, and two toasted soft pavs.',
    price: 169,
    originalPrice: 199,
    image:
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=80',
    category: 'Street Food',
    dietary: 'veg',
    rating: 4.8,
    reviewCount: 684,
    isPopular: true,
    isBestseller: true,
    preparationTime: '12 min',
  },
  {
    id: 'food-80',
    restaurantId: 'rest-13',
    restaurantName: 'Chai & Chaat Corner',
    name: 'Pani Puri (Golgappa) Kit (10 pcs)',
    description:
      'Crisp semolina puris packed with spicy mint-coriander teekha pani, sweet dates chutney, and spiced potato filling.',
    price: 99,
    image:
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=80',
    category: 'Street Food',
    dietary: 'veg',
    rating: 4.9,
    reviewCount: 812,
    isBestseller: true,
    preparationTime: '8 min',
  },
  {
    id: 'food-81',
    restaurantId: 'rest-13',
    restaurantName: 'Chai & Chaat Corner',
    name: 'Classic Mumbai Vada Pav (2 pcs)',
    description:
      'Hot crisp batata vada tucked inside buttered ladi pav with fiery dry garlic chutney and salted fried green chili.',
    price: 119,
    image:
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=80',
    category: 'Street Food',
    dietary: 'veg',
    rating: 4.7,
    reviewCount: 540,
    isBestseller: true,
    preparationTime: '10 min',
  },
  {
    id: 'food-82',
    restaurantId: 'rest-13',
    restaurantName: 'Chai & Chaat Corner',
    name: 'Aloo Tikki Chole Chaat',
    description:
      'Two pan-crisp stuffed potato patties topped with hot spiced chickpeas, creamy curd, and tangy tamarind glaze.',
    price: 149,
    image:
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=80',
    category: 'Street Food',
    dietary: 'veg',
    rating: 4.7,
    reviewCount: 392,
    preparationTime: '12 min',
  },
  {
    id: 'food-83',
    restaurantId: 'rest-13',
    restaurantName: 'Chai & Chaat Corner',
    name: 'Crispy Bhel Puri Crunch',
    description:
      'Light puffed rice tossed with fine sev, crunchy peanuts, diced mango, tomatoes, onions, and zesty chutneys.',
    price: 99,
    image:
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=80',
    category: 'Street Food',
    dietary: 'veg',
    rating: 4.5,
    reviewCount: 318,
    preparationTime: '8 min',
  },
  {
    id: 'food-84',
    restaurantId: 'rest-13',
    restaurantName: 'Chai & Chaat Corner',
    name: 'Sizzling Street Masala Maggi',
    description:
      'Classic pahadi-style buttered masala noodles cooked with green peas, carrots, onions, and toasted chili flakes.',
    price: 119,
    image:
      'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=700&q=80',
    category: 'Street Food',
    dietary: 'veg',
    rating: 4.6,
    reviewCount: 446,
    preparationTime: '10 min',
  },
  {
    id: 'food-85',
    restaurantId: 'rest-13',
    restaurantName: 'Chai & Chaat Corner',
    name: 'Amritsari Chole Bhature Combo',
    description:
      'Two puffy golden fried bhaturas paired with rich slow-simmered spicy chickpeas, pickled carrots, and mint chutney.',
    price: 189,
    originalPrice: 229,
    image:
      'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=700&q=80',
    category: 'Street Food',
    dietary: 'veg',
    rating: 4.8,
    reviewCount: 620,
    isBestseller: true,
    preparationTime: '14 min',
  },
  {
    id: 'food-45',
    restaurantId: 'rest-13',
    restaurantName: 'Chai & Chaat Corner',
    name: 'Classic Masala Cold Coffee',
    description:
      'Chilled whipped café coffee blended lightly with milk, cocoa dust, and a hint of cardamom.',
    price: 109,
    image:
      'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=80',
    category: 'Beverages',
    dietary: 'veg',
    rating: 4.5,
    reviewCount: 284,
    preparationTime: '6 min',
  },

  /* rest-14: Bangkok Street Thai */
  {
    id: 'food-46',
    restaurantId: 'rest-14',
    restaurantName: 'Bangkok Street Thai',
    name: 'Thai Green Curry & Jasmine Rice',
    description:
      'Fragrant coconut curry simmered with lemongrass, Thai basil, bell peppers, and bamboo shoots over steamed rice.',
    price: 399,
    originalPrice: 449,
    image:
      'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?auto=format&fit=crop&w=700&q=80',
    category: 'Asian Bowls',
    dietary: 'veg',
    rating: 4.8,
    reviewCount: 274,
    isBestseller: true,
    preparationTime: '20 min',
  },
  {
    id: 'food-47',
    restaurantId: 'rest-14',
    restaurantName: 'Bangkok Street Thai',
    name: 'Street-Style Chicken Pad Thai',
    description:
      'Stir-fried flat rice noodles tossed in tamarind-palm glaze, bean sprouts, roasted peanuts, and lime.',
    price: 379,
    image:
      'https://images.unsplash.com/photo-1559314809-0d155014e29e?auto=format&fit=crop&w=700&q=80',
    category: 'Asian Bowls',
    dietary: 'non-veg',
    rating: 4.9,
    reviewCount: 318,
    isBestseller: true,
    preparationTime: '18 min',
  },
  {
    id: 'food-48',
    restaurantId: 'rest-14',
    restaurantName: 'Bangkok Street Thai',
    name: 'Red Curry Prawn Bowl',
    description:
      'Succulent prawns cooked in rich kaffir-lime red curry paste with baby corn and steamed jasmine rice.',
    price: 469,
    image:
      'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?auto=format&fit=crop&w=700&q=80',
    category: 'Asian Bowls',
    dietary: 'non-veg',
    rating: 4.7,
    reviewCount: 162,
    preparationTime: '22 min',
  },

  /* rest-15: Punjabi Haveli Dhaba */
  {
    id: 'food-49',
    restaurantId: 'rest-15',
    restaurantName: 'Punjabi Haveli Dhaba',
    name: 'Royal Maharaja Veg Thali',
    description:
      'Complete meal with Dal Makhani, Paneer Lababdar, jeera rice, 2 butter naans, raita, salad, and gulab jamun.',
    price: 319,
    originalPrice: 379,
    image:
      'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=80',
    category: 'North Indian',
    dietary: 'veg',
    rating: 4.7,
    reviewCount: 620,
    isBestseller: true,
    preparationTime: '20 min',
  },
  {
    id: 'food-50',
    restaurantId: 'rest-15',
    restaurantName: 'Punjabi Haveli Dhaba',
    name: 'Dhaba Dal Makhani & Garlic Naan',
    description:
      'Slow-simmered black lentils enriched with white butter and cream, served alongside two crisp garlic naans.',
    price: 259,
    image:
      'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=700&q=80',
    category: 'North Indian',
    dietary: 'veg',
    rating: 4.6,
    reviewCount: 412,
    isBestseller: true,
    preparationTime: '18 min',
  },
  {
    id: 'food-51',
    restaurantId: 'rest-15',
    restaurantName: 'Punjabi Haveli Dhaba',
    name: 'Amritsari Chicken Curry Thali',
    description:
      'Hearty spiced chicken curry paired with jeera pulao, dal tadka, tandoori rotis, and pickled onions.',
    price: 369,
    image:
      'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=80',
    category: 'North Indian',
    dietary: 'non-veg',
    rating: 4.6,
    reviewCount: 334,
    preparationTime: '22 min',
  },

  /* rest-16: Coastal Curry House */
  {
    id: 'food-52',
    restaurantId: 'rest-16',
    restaurantName: 'Coastal Curry House',
    name: 'Malabar Fish Curry & Appam',
    description:
      'Fresh kingfish simmered in tangy coconut-tamarind gravy served with two lacy soft fermented appams.',
    price: 429,
    originalPrice: 489,
    image:
      'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=700&q=80',
    category: 'South Indian',
    dietary: 'non-veg',
    rating: 4.8,
    reviewCount: 294,
    isBestseller: true,
    preparationTime: '22 min',
  },
  {
    id: 'food-53',
    restaurantId: 'rest-16',
    restaurantName: 'Coastal Curry House',
    name: 'Mangalorean Prawn Ghee Roast',
    description:
      'Juicy tiger prawns tossed in fiery Byadagi chili masala roasted in pure cow ghee with curry leaves.',
    price: 479,
    image:
      'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=700&q=80',
    category: 'Seafood',
    dietary: 'non-veg',
    rating: 4.9,
    reviewCount: 248,
    isBestseller: true,
    preparationTime: '24 min',
  },
  {
    id: 'food-54',
    restaurantId: 'rest-16',
    restaurantName: 'Coastal Curry House',
    name: 'Kerala Veg Stew & String Hoppers',
    description:
      'Silky cardamom-coconut vegetable stew served alongside steamed rice idiyappam nests.',
    price: 269,
    image:
      'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=700&q=80',
    category: 'South Indian',
    dietary: 'veg',
    rating: 4.5,
    reviewCount: 146,
    preparationTime: '16 min',
  },

  /* rest-17: Urban Juice & Smoothies */
  {
    id: 'food-55',
    restaurantId: 'rest-17',
    restaurantName: 'Urban Juice & Smoothies',
    name: 'Mixed Berry Antioxidant Smoothie',
    description:
      'Blended strawberries, blueberries, Greek yogurt, chia seeds, and raw wildflower honey — zero added sugar.',
    price: 199,
    originalPrice: 239,
    image:
      'https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=700&q=80',
    category: 'Beverages',
    dietary: 'veg',
    rating: 4.8,
    reviewCount: 312,
    isPopular: true,
    isBestseller: true,
    preparationTime: '8 min',
  },
  {
    id: 'food-56',
    restaurantId: 'rest-17',
    restaurantName: 'Urban Juice & Smoothies',
    name: 'Iced Caramel Cold Brew Latte',
    description:
      '18-hour slow-steeped Arabica cold brew over ice with silky oat milk and house salted caramel.',
    price: 179,
    image:
      'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=80',
    category: 'Beverages',
    dietary: 'veg',
    rating: 4.7,
    reviewCount: 284,
    isBestseller: true,
    preparationTime: '6 min',
  },
  {
    id: 'food-57',
    restaurantId: 'rest-17',
    restaurantName: 'Urban Juice & Smoothies',
    name: 'Green Detox Avocado Bowl',
    description:
      'Chilled spinach, mango, and avocado smoothie bowl topped with granola crunch and toasted coconut flakes.',
    price: 259,
    image:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=700&q=80',
    category: 'Healthy',
    dietary: 'veg',
    rating: 4.6,
    reviewCount: 178,
    preparationTime: '10 min',
  },

  /* rest-18: Midnight Pizza & Wings */
  {
    id: 'food-58',
    restaurantId: 'rest-18',
    restaurantName: 'Midnight Pizza & Wings',
    name: 'Smoky BBQ Glazed Chicken Wings (8 pcs)',
    description:
      'Double-crisp bone-in wings tossed in tangy hickory barbecue glaze with chilled ranch dipping sauce.',
    price: 319,
    originalPrice: 369,
    image:
      'https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=700&q=80',
    category: 'Snacks',
    dietary: 'non-veg',
    rating: 4.7,
    reviewCount: 418,
    isPopular: true,
    isBestseller: true,
    preparationTime: '16 min',
  },
  {
    id: 'food-59',
    restaurantId: 'rest-18',
    restaurantName: 'Midnight Pizza & Wings',
    name: 'Fiery Peri-Peri Chicken Pizza',
    description:
      'Hand-stretched crust topped with spiced peri-peri chicken, roasted red peppers, jalapeños, and melted cheddar.',
    price: 429,
    image:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=700&q=80',
    category: 'Pizza',
    dietary: 'non-veg',
    rating: 4.6,
    reviewCount: 286,
    isBestseller: true,
    preparationTime: '20 min',
  },
  {
    id: 'food-86',
    restaurantId: 'rest-18',
    restaurantName: 'Midnight Pizza & Wings',
    name: 'Double Cheese Burst Margherita',
    description:
      'Molten cheddar cheese-stuffed crust loaded generously with gooey mozzarella, herbs, and tangy tomato sauce.',
    price: 399,
    originalPrice: 449,
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=700&q=80',
    category: 'Pizza',
    dietary: 'veg',
    rating: 4.7,
    reviewCount: 394,
    isBestseller: true,
    preparationTime: '18 min',
  },
  {
    id: 'food-87',
    restaurantId: 'rest-18',
    restaurantName: 'Midnight Pizza & Wings',
    name: 'Smoky BBQ Chicken & Jalapeño Pizza',
    description:
      'Flame-kissed BBQ chicken chunks, caramelized red onions, spicy jalapeños, and smoked mozzarella.',
    price: 449,
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=700&q=80',
    category: 'Pizza',
    dietary: 'non-veg',
    rating: 4.8,
    reviewCount: 312,
    isBestseller: true,
    preparationTime: '20 min',
  },
  {
    id: 'food-88',
    restaurantId: 'rest-18',
    restaurantName: 'Midnight Pizza & Wings',
    name: 'Chicken Keema Masala Desi Pizza',
    description:
      'Rich spiced minced chicken cooked with green chilies, cilantro, onions, and stretchy baked mozzarella.',
    price: 459,
    image:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=700&q=80',
    category: 'Pizza',
    dietary: 'non-veg',
    rating: 4.7,
    reviewCount: 254,
    preparationTime: '20 min',
  },
  {
    id: 'food-60',
    restaurantId: 'rest-18',
    restaurantName: 'Midnight Pizza & Wings',
    name: 'Classic Garlic Fries & Dip Box',
    description:
      'Large sharing box of golden garlic-herb fries paired with smoky chipotle mayo and cheese sauce.',
    price: 179,
    image:
      'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=700&q=80',
    category: 'Sides',
    dietary: 'veg',
    rating: 4.5,
    reviewCount: 244,
    preparationTime: '10 min',
  },
  {
    id: 'food-61',
    restaurantId: 'rest-18',
    restaurantName: 'Midnight Pizza & Wings',
    name: 'Double Chocolate Lava Slice',
    description:
      'Warm fudgy chocolate layer cake perfect for late-night sweet cravings.',
    price: 199,
    image:
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=80',
    category: 'Desserts',
    dietary: 'veg',
    rating: 4.7,
    reviewCount: 190,
    preparationTime: '8 min',
  },
];

export const FOODS: FoodItem[] = diversifyFoodImages([
  ...BASE_FOODS,
  ...EXTRA_CATEGORY_FOODS,
]);

export const FOOD_CATEGORIES: FoodCategory[] = CATEGORY_DEFINITIONS.map(
  (category) => ({
    ...category,
    itemCount: FOODS.filter(
      (food) => food.category.toLowerCase() === category.name.toLowerCase()
    ).length,
  })
);

export const POPULAR_DISHES: FoodItem[] = FOODS.filter((food) => food.isPopular);

export function getFoodsByRestaurant(restaurantId: string): FoodItem[] {
  return FOODS.filter((food) => food.restaurantId === restaurantId);
}
