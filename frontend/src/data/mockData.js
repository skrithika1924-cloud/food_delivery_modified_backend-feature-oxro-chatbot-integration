import { localImages } from '../assets/images';

export const CATEGORIES = [
  {
    id: 'biryani',
    name: 'Biryani',
    image: localImages.catBiryani,
    count: '34 places'
  },
  {
    id: 'burger',
    name: 'Burgers',
    image: localImages.catBurger,
    count: '48 places'
  },
  {
    id: 'pizza',
    name: 'Pizzas',
    image: localImages.catPizza,
    count: '52 places'
  },
  {
    id: 'pasta',
    name: 'Pasta',
    image: localImages.catPasta,
    count: '29 places'
  },
  {
    id: 'rolls',
    name: 'Rolls & Wraps',
    image: localImages.catRolls,
    count: '41 places'
  },
  {
    id: 'dessert',
    name: 'Desserts',
    image: localImages.catDessert,
    count: '38 places'
  },
  {
    id: 'salads',
    name: 'Healthy Bowls',
    image: localImages.catSalads,
    count: '24 places'
  },
  {
    id: 'coffee',
    name: 'Brews & Cafe',
    image: localImages.catCoffee,
    count: '19 places'
  }
];

export const RESTAURANTS = [
  {
    id: 1,
    name: 'The Burger Barn & Grill',
    cuisine: ['Burgers', 'American', 'Beverages'],
    rating: 4.6,
    reviews: '2.4k+',
    time: '20-25 mins',
    distance: '1.8 km',
    priceForTwo: '₹350 for two',
    discount: '50% OFF UP TO ₹100',
    isVeg: false,
    featured: true,
    type: 'food',
    image: localImages.resBurgerBarn,
    badge: 'Bestseller',
    contactNumber: '+91 80 4123 4567',
    sellerName: 'Barn Hospitality & Foodworks Pvt. Ltd.',
    address: 'Plot 42, 100ft Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka - 560038',
    fssaiLicenseNumber: '11223334000128',
    fssaiStatus: 'Verified',
    isVerified: true,
    operatingHours: '11:00 AM - 11:30 PM',
    fssaiValidUntil: '31-Dec-2028',
    menu: [
      {
        id: 'bb-1',
        name: 'Truffle Bacon & Melted Cheddar Burger',
        price: 249,
        rating: 4.8,
        description: 'Double smashed Angus beef patties, aged cheddar cheese, crispy bacon & black truffle mayo on toasted brioche.',
        image: localImages.heroBurger,
        isVeg: false,
        category: 'Burgers'
      },
      {
        id: 'bb-2',
        name: 'Crispy Peri-Peri Loaded Fries',
        price: 129,
        rating: 4.7,
        description: 'Golden skin-on french fries tossed in spicy peri-peri seasoning with garlic dipping aioli.',
        image: localImages.heroFries,
        isVeg: true,
        category: 'Sides'
      },
      {
        id: 'bb-3',
        name: 'Smoked BBQ Chicken Wings (6 pcs)',
        price: 219,
        rating: 4.5,
        description: 'Flame-glazed tender chicken wings in hickory smoked chipotle glaze with cool ranch.',
        image: localImages.dishWings,
        isVeg: false,
        category: 'Starters'
      }
    ]
  },
  {
    id: 2,
    name: 'La Bella Trattoria Italiana',
    cuisine: ['Italian', 'Pasta', 'Wood-Fired Pizza'],
    rating: 4.8,
    reviews: '3.1k+',
    time: '25-30 mins',
    distance: '2.5 km',
    priceForTwo: '₹650 for two',
    discount: 'FLAT ₹150 OFF',
    isVeg: false,
    featured: true,
    type: 'food',
    image: localImages.resTrattoria,
    badge: 'Chef Special',
    contactNumber: '+91 80 2234 8899',
    address: 'Ground Floor, Prestige Meridian, Lavelle Road, Shanthala Nagar, Bengaluru, Karnataka - 560001',
    fssaiLicenseNumber: '11222332000412',
    fssaiStatus: 'Verified',
    isVerified: true,
    operatingHours: '12:00 PM - 11:00 PM',
    fssaiValidUntil: '15-Sep-2027',
    menu: [
      {
        id: 'it-1',
        name: 'Classic Spaghetti Bolognese',
        price: 349,
        rating: 4.9,
        description: 'Slow-simmered rich beef ragù over al dente spaghetti with fresh basil & aged Parmigiano-Reggiano.',
        image: localImages.heroPasta,
        isVeg: false,
        category: 'Pasta'
      },
      {
        id: 'it-2',
        name: 'Artisan Margherita Burrata Pizza',
        price: 429,
        rating: 4.8,
        description: 'San Marzano tomato sauce, fresh creamy burrata globe, sweet basil & extra virgin olive oil.',
        image: localImages.dishPizza,
        isVeg: true,
        category: 'Pizza'
      },
      {
        id: 'it-3',
        name: 'Traditional Tiramisu Al Caffè',
        price: 199,
        rating: 4.9,
        description: 'Espresso-soaked ladyfingers layered with velvety mascarpone cream and dusted with Valrhona cocoa.',
        image: localImages.dishTiramisu,
        isVeg: true,
        category: 'Desserts'
      }
    ]
  },
  {
    id: 3,
    name: 'Royal Dum Biryani House',
    cuisine: ['Hyderabadi', 'Biryani', 'Mughlai'],
    rating: 4.7,
    reviews: '5.6k+',
    time: '15-20 mins',
    distance: '1.2 km',
    priceForTwo: '₹450 for two',
    discount: '40% OFF UP TO ₹120',
    isVeg: false,
    featured: true,
    type: 'food',
    image: localImages.resBiryani,
    badge: 'Popular',
    contactNumber: '+91 80 4987 6543',
    address: 'No. 18, 5th Block, Jyoti Nivas College Road, Koramangala, Bengaluru, Karnataka - 560095',
    fssaiLicenseNumber: '11221334000845',
    fssaiStatus: 'Verified',
    isVerified: true,
    operatingHours: '11:30 AM - 12:00 AM',
    fssaiValidUntil: '30-Jun-2029',
    menu: [
      {
        id: 'rb-1',
        name: 'Special Chicken Dum Biryani',
        price: 299,
        rating: 4.8,
        description: 'Aromatic long-grain basmati rice layered with spiced marinated succulent chicken cooked on slow charcoal dum.',
        image: localImages.catBiryani,
        isVeg: false,
        category: 'Biryani'
      },
      {
        id: 'rb-2',
        name: 'Paneer Tikka Charcoal Biryani',
        price: 259,
        rating: 4.6,
        description: 'Char-grilled cottage cheese cubes simmered in spiced gravy layered with fragrant saffron rice.',
        image: localImages.dishPaneer,
        isVeg: true,
        category: 'Biryani'
      }
    ]
  },
  {
    id: 4,
    name: 'Green Roots Superbowl & Salads',
    cuisine: ['Healthy', 'Salads', 'Smoothies'],
    rating: 4.5,
    reviews: '1.2k+',
    time: '15-20 mins',
    distance: '2.1 km',
    priceForTwo: '₹400 for two',
    discount: 'FREE DELIVERY',
    isVeg: true,
    featured: false,
    type: 'food',
    image: localImages.resSalads,
    badge: 'Healthy Choice',
    contactNumber: '+91 98450 11223',
    address: 'Building 304, 27th Main Road, Sector 4, HSR Layout, Bengaluru, Karnataka - 560102',
    fssaiLicenseNumber: '11224331000967',
    fssaiStatus: 'Verified',
    isVerified: true,
    operatingHours: '09:00 AM - 10:30 PM',
    fssaiValidUntil: '31-Mar-2028',
    menu: [
      {
        id: 'gr-1',
        name: 'Avocado Quinoa Power Salad',
        price: 229,
        rating: 4.7,
        description: 'Hass avocado slices, organic tri-color quinoa, baby spinach, cherry tomatoes, and lemon-tahini dressing.',
        image: localImages.catSalads,
        isVeg: true,
        category: 'Salads'
      }
    ]
  },
  {
    id: 5,
    name: 'Wok Master Asian Kitchen',
    cuisine: ['Pan-Asian', 'Noodles', 'Dimsums'],
    rating: 4.6,
    reviews: '2.9k+',
    time: '25-35 mins',
    distance: '3.0 km',
    priceForTwo: '₹500 for two',
    discount: '30% OFF',
    isVeg: false,
    featured: false,
    type: 'food',
    image: localImages.resAsian,
    badge: 'Trending',
    contactNumber: '+91 80 4390 1200',
    address: '80 Feet Road, 4th Block, Koramangala, Bengaluru, Karnataka - 560034',
    fssaiLicenseNumber: '11223334000552',
    fssaiStatus: 'Verified',
    isVerified: true,
    operatingHours: '11:30 AM - 11:00 PM',
    fssaiValidUntil: '14-Oct-2028',
    menu: [
      {
        id: 'wm-1',
        name: 'Chili Garlic Hakka Noodles',
        price: 219,
        rating: 4.6,
        description: 'Wok-tossed noodles with bell peppers, spring onions, crunchy cabbage, and spicy chili garlic paste.',
        image: localImages.dishNoodles,
        isVeg: true,
        category: 'Noodles'
      }
    ]
  },
  {
    id: 6,
    name: 'Sweet Tooth Bakery & Patisserie',
    cuisine: ['Bakery', 'Cakes', 'Desserts'],
    rating: 4.9,
    reviews: '4.2k+',
    time: '15-20 mins',
    distance: '1.5 km',
    priceForTwo: '₹350 for two',
    discount: 'BUY 1 GET 1 FREE',
    isVeg: true,
    featured: false,
    type: 'food',
    image: localImages.resBakery,
    badge: 'Top Rated',
    contactNumber: '+91 80 4155 7766',
    address: 'No. 89, 12th Main Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka - 560008',
    fssaiLicenseNumber: '11222334000673',
    fssaiStatus: 'Verified',
    isVerified: true,
    operatingHours: '09:00 AM - 11:00 PM',
    fssaiValidUntil: '18-May-2028',
    lat: 12.9730,
    lng: 77.6415,
    deliveryRadiusKm: 8.0,
    serviceableZones: ['indiranagar', 'domlur', 'koramangala', 'hal', 'bengaluru', 'bangalore'],
    menu: [
      {
        id: 'st-1',
        name: 'Belgium Dark Chocolate Truffle Cake',
        price: 299,
        rating: 4.9,
        description: 'Decadent moist chocolate sponge filled and frosted with 70% dark Belgian chocolate ganache.',
        image: localImages.catDessert,
        isVeg: true,
        category: 'Cakes'
      }
    ]
  },
  {
    id: 7,
    name: 'Salem Saravana Bhavan',
    cuisine: ['South Indian', 'Tiffin', 'Pure Veg'],
    rating: 4.8,
    reviews: '6.4k+',
    time: '15-20 mins',
    distance: '1.4 km',
    priceForTwo: '₹250 for two',
    discount: 'FLAT ₹50 OFF',
    isVeg: true,
    featured: true,
    type: 'food',
    image: localImages.dishPaneer,
    badge: 'Salem Legend',
    contactNumber: '+91 427 244 5678',
    address: 'No. 54/2, Junction Main Road, State Bank Colony, Salem, Tamil Nadu - 636005',
    fssaiLicenseNumber: '12419018000341',
    fssaiStatus: 'Verified',
    isVerified: true,
    operatingHours: '06:30 AM - 10:30 PM',
    fssaiValidUntil: '10-Jan-2029',
    lat: 11.6643,
    lng: 78.1460,
    deliveryRadiusKm: 12.0,
    serviceableZones: ['salem', 'junction', 'fairlands', 'meyyanur', 'hasthampatti', 'tamil nadu'],
    menu: [
      {
        id: 'sb-1',
        name: 'Crispy Ghee Podi Masala Dosa',
        price: 110,
        rating: 4.9,
        description: 'Golden crispy dosa roasted in pure desi ghee topped with spicy gun powder and potato masala.',
        image: localImages.dishPaneer,
        isVeg: true,
        category: 'South Indian'
      }
    ]
  },
  {
    id: 8,
    name: 'Selvi Mess Traditional Non-Veg',
    cuisine: ['Chettinad', 'Biryani', 'South Indian'],
    rating: 4.7,
    reviews: '4.8k+',
    time: '20-25 mins',
    distance: '2.1 km',
    priceForTwo: '₹400 for two',
    discount: '20% OFF ON BIRYANI',
    isVeg: false,
    featured: true,
    type: 'food',
    image: localImages.resBiryani,
    badge: 'Authentic Taste',
    contactNumber: '+91 427 233 4455',
    address: 'Door 12-A, Meyyanur Bypass Road, Near New Bus Stand, Salem, Tamil Nadu - 636004',
    fssaiLicenseNumber: '12421018000592',
    fssaiStatus: 'Verified',
    isVerified: true,
    operatingHours: '11:30 AM - 11:00 PM',
    fssaiValidUntil: '20-Nov-2028',
    lat: 11.6702,
    lng: 78.1362,
    deliveryRadiusKm: 14.0,
    serviceableZones: ['salem', 'meyyanur', 'fairlands', 'junction', 'hasthampatti', 'tamil nadu'],
    menu: [
      {
        id: 'sm-1',
        name: 'Salem Seeraga Samba Mutton Biryani',
        price: 320,
        rating: 4.9,
        description: 'Authentic Tamil Nadu fragrant short-grain seeraga samba rice cooked with tender hill-country mutton.',
        image: localImages.catBiryani,
        isVeg: false,
        category: 'Biryani'
      },
      {
        id: 'sm-2',
        name: 'Chettinad Pepper Chicken Fry',
        price: 220,
        rating: 4.7,
        description: 'Tender chicken morsels sauteed in fresh crushed black Tellicherry peppercorns and curry leaves.',
        image: localImages.dishWings || 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80',
        isVeg: false,
        category: 'Starters'
      }
    ]
  }
];

export const DINEOUT_RESTAURANTS = [
  {
    id: 'dine-1',
    name: 'Skyline Terrace & Rooftop Lounge',
    location: 'Indiranagar 100ft Road',
    cuisine: 'Continental, Craft Cocktails, Mediterranean',
    rating: 4.8,
    offer: 'Flat 25% OFF on Food & Drinks Bill',
    timing: '12:00 PM - 11:30 PM',
    priceForTwo: '₹1,500 for two',
    image: localImages.dineSkyline,
    images: [
      { url: localImages.dineSkyline, title: 'Main Dining Lounge' },
      { url: localImages.dineSkylineRooftop, title: 'Open Rooftop Terrace' },
      { url: localImages.dineSkylineBar, title: 'Amber Cocktail Bar' },
      { url: localImages.dineSkylineFood, title: 'Chef Gourmet Dining' }
    ],
    tags: ['Rooftop View', 'Live Music', 'Valet Parking']
  },
  {
    id: 'dine-2',
    name: 'Oceanic Seafood & Grill Room',
    location: 'Lavelle Road, Central CBD',
    cuisine: 'Grilled Salmon, Lobsters, Coastal',
    rating: 4.9,
    offer: 'Flat 30% OFF with oxro Gold',
    timing: '1:00 PM - 12:00 AM',
    priceForTwo: '₹2,200 for two',
    image: localImages.dineSeafood,
    images: [
      { url: localImages.dineSeafood, title: 'Oceanic Dining' },
      { url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=1200&auto=format&fit=crop&q=80', title: 'Fresh Grilled Seafood' },
      { url: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=1200&auto=format&fit=crop&q=80', title: 'Wine Cellar & Bar' },
      { url: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=1200&auto=format&fit=crop&q=80', title: 'Chef Special Platter' }
    ],
    tags: ['Fine Dining', 'Chef Curated', 'Wine Cellar']
  },
  {
    id: 'dine-3',
    name: 'The Heritage Courtyard',
    location: 'Koramangala 4th Block',
    cuisine: 'North Indian, Mughlai, Kebabs',
    rating: 4.7,
    offer: 'Buy 1 Buffet Get 1 Free',
    timing: '12:30 PM - 10:30 PM',
    priceForTwo: '₹1,200 for two',
    image: localImages.dineCourtyard,
    images: [
      { url: localImages.dineCourtyard, title: 'Heritage Courtyard' },
      { url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&auto=format&fit=crop&q=80', title: 'Al Fresco Garden' },
      { url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80', title: 'Royal Mughlai Kebabs' },
      { url: 'https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=1200&auto=format&fit=crop&q=80', title: 'Courtyard Craft Bar' }
    ],
    tags: ['Open Courtyard', 'Family Friendly', 'Craft Beers']
  },
  {
    id: 'dine-4',
    name: 'The Glasshouse & Sky Lounge',
    location: 'Lavelle Road, Central Bengaluru',
    cuisine: 'Modern European, Cocktails, Italian',
    rating: 4.8,
    offer: 'Flat 50% Off Total Bill via Dineout Club',
    timing: '12:00 PM - 12:00 AM',
    priceForTwo: '₹2,200 for two',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80',
    tags: ['Rooftop View', 'Live Acoustic', 'Valet Parking']
  },
  {
    id: 'dine-5',
    name: 'Bawarchi Royal Courtyard',
    location: 'Indiranagar 100ft Road',
    cuisine: 'Awadhi, Mughlai, Hyderabadi Dum',
    rating: 4.9,
    offer: 'Flat 30% Off Food & Complimentary Dessert',
    timing: '12:30 PM - 11:00 PM',
    priceForTwo: '₹1,400 for two',
    image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&auto=format&fit=crop&q=80',
    tags: ['Royal Dining', 'Kebab Platters', 'Family Friendly']
  },
  {
    id: 'dine-6',
    name: 'Coastal Bay & Seafood Shack',
    location: 'Church Street, Bengaluru',
    cuisine: 'Mangalorean, Goan, Coastal Seafood',
    rating: 4.7,
    offer: '1+1 on Coastal Cocktails + 25% Off Dining',
    timing: '1:00 PM - 11:30 PM',
    priceForTwo: '₹1,600 for two',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80',
    tags: ['Fresh Catch', 'Cocktails', 'Sea Breeze Decor']
  }
];

export const POPULAR_LOCATIONS = [
  { name: 'Koramangala, Bengaluru', tag: 'Popular', area: '5th Block & 100ft Rd' },
  { name: 'Indiranagar, Bengaluru', tag: 'High demand', area: '12th Main & CMH Rd' },
  { name: 'HSR Layout, Bengaluru', tag: 'Quick 10m', area: 'Sector 1 to 7' },
  { name: 'Connaught Place, New Delhi', tag: 'Central', area: 'Inner & Outer Circle' },
  { name: 'Bandra West, Mumbai', tag: 'Trending', area: 'Pali Hill & Carter Rd' },
  { name: 'Banjara Hills, Hyderabad', tag: 'Popular', area: 'Road No. 1 to 12' }
];
