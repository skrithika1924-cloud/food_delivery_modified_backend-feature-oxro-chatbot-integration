import { localImages } from './localImages.js';

export const ALL_30_CATEGORIES = [
  {
    id: 'biryani',
    name: 'Biryani',
    image: localImages.catBiryani,
    tagline: 'Royal aromatic basmati rice slow-cooked with signature spices & dum',
    items: [
      { id: 'bir-1', name: 'Chicken Biryani', price: 289, rating: 4.8, isVeg: false, restaurant: 'Paradise Dum Biryani', description: 'Tender chicken marinated in yogurt and spices layered with fragrant basmati rice.', image: localImages.catBiryani },
      { id: 'bir-2', name: 'Mutton Biryani', price: 389, rating: 4.9, isVeg: false, restaurant: 'Nawab Royal Kitchen', description: 'Succulent baby goat cuts cooked on slow charcoal dum with saffron basmati rice.', image: localImages.resBiryani },
      { id: 'bir-3', name: 'Beef Biryani', price: 299, rating: 4.7, isVeg: false, restaurant: 'Malabar Heritage', description: 'Kalyana biryani style slow cooked tender cuts with ghee-roasted cashews.', image: localImages.catBiryani },
      { id: 'bir-4', name: 'Egg Biryani', price: 199, rating: 4.6, isVeg: false, restaurant: 'Biryani Blues', description: 'Crispy fried boiled eggs in aromatic biryani masala served with onion raita.', image: localImages.catBiryani },
      { id: 'bir-5', name: 'Veg Biryani', price: 189, rating: 4.5, isVeg: true, restaurant: 'Saffron Greens', description: 'Garden-fresh veggies, paneer cubes and whole spices steamed in dum pot.', image: localImages.catBiryani },
      { id: 'bir-6', name: 'Prawn Biryani', price: 379, rating: 4.8, isVeg: false, restaurant: 'Coastline Delicacies', description: 'Plump tiger prawns cooked in Malabar spiced rice with caramelized onions.', image: localImages.dineSeafood },
      { id: 'bir-7', name: 'Fish Biryani', price: 349, rating: 4.7, isVeg: false, restaurant: 'Fisherman Wharf', description: 'King seer fish steaks simmered in coastal spices and layered with fragrant rice.', image: localImages.dineSeafood },
      { id: 'bir-8', name: 'Hyderabadi Biryani', price: 299, rating: 4.9, isVeg: false, restaurant: 'Bawarchi Grand', description: 'Authentic kacchi dum style with spicy salan and cooling cucumber raita.', image: localImages.catBiryani },
      { id: 'bir-9', name: 'Ambur Biryani', price: 269, rating: 4.8, isVeg: false, restaurant: 'Star Ambur Express', description: 'Seeraga samba rice cooked with curd-based spicy mutton gravy.', image: localImages.resBiryani },
      { id: 'bir-10', name: 'Dindigul Biryani', price: 279, rating: 4.8, isVeg: false, restaurant: 'Venu Biryani House', description: 'Tangy, peppery seeraga samba rice cooked with country chicken.', image: localImages.catBiryani },
      { id: 'bir-11', name: 'Thalappakatti Biryani', price: 319, rating: 4.9, isVeg: false, restaurant: 'Thalappakatti Express', description: 'Famous heritage recipe using top quality spices and seeraga samba grains.', image: localImages.resBiryani },
      { id: 'bir-12', name: 'Dum Biryani', price: 259, rating: 4.7, isVeg: false, restaurant: 'Dum Pukht Kitchen', description: 'Sealed dough pot cooking for pure locked-in aroma and rich juicy cuts.', image: localImages.catBiryani },
      { id: 'bir-13', name: 'Bucket Biryani', price: 999, rating: 4.9, isVeg: false, restaurant: 'Feast Mega Buckets', description: 'Grand family bucket serves 4-5 people with boiled eggs, chicken 65 and brinjal salan.', image: localImages.catBiryani }
    ]
  },
  {
    id: 'south_indian',
    name: 'South Indian',
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
    tagline: 'Crispy dosas, steaming soft idlis & soul-satisfying traditional filter brews',
    items: [
      { id: 'si-1', name: 'Idli', price: 59, rating: 4.8, isVeg: true, restaurant: 'Murugan Idli Shop', description: 'Pair of pillowy steamed rice & lentil cakes served with 4 signature chutneys and sambar.', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80' },
      { id: 'si-2', name: 'Dosa', price: 89, rating: 4.7, isVeg: true, restaurant: 'A2B Grand', description: 'Golden crispy fermented crepe roasted on cast iron griddle with coconut chutney.', image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80' },
      { id: 'si-3', name: 'Masala Dosa', price: 119, rating: 4.9, isVeg: true, restaurant: 'MTR 1924', description: 'Crispy crepe stuffed with spiced mashed potato filling with fresh coriander.', image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80' },
      { id: 'si-4', name: 'Ghee Roast Dosa', price: 139, rating: 4.9, isVeg: true, restaurant: 'Vidyarthi Bhavan', description: 'Roasted with generous pure desi cow ghee for unmatched rich aroma.', image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80' },
      { id: 'si-5', name: 'Plain Dosa', price: 79, rating: 4.6, isVeg: true, restaurant: 'Udupi Upahar', description: 'Thin, crispy crepe served with drumstick sambar and tomato chutney.', image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80' },
      { id: 'si-6', name: 'Onion Dosa', price: 109, rating: 4.7, isVeg: true, restaurant: 'Saravana Bhavan', description: 'Sprinkled with finely chopped shallots, green chillies and curry leaves.', image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80' },
      { id: 'si-7', name: 'Pongal', price: 99, rating: 4.8, isVeg: true, restaurant: 'Sangeetha Veg', description: 'Comforting rice and moong dal tempered with ghee, black pepper, ginger and cashews.', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80' },
      { id: 'si-8', name: 'Vada', price: 59, rating: 4.8, isVeg: true, restaurant: 'A2B Grand', description: 'Two crunchy deep-fried medu vadas with fluffy soft center and spicy sambar dip.', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80' },
      { id: 'si-9', name: 'Uttapam', price: 119, rating: 4.7, isVeg: true, restaurant: 'Udupi Park', description: 'Thick savory pancake topped with juicy tomatoes, onions and spicy podi.', image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80' },
      { id: 'si-10', name: 'Appam', price: 89, rating: 4.8, isVeg: true, restaurant: 'Ente Keralam', description: 'Bowl-shaped fermented rice pancakes with soft spongy center and crispy lace edges.', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80' },
      { id: 'si-11', name: 'Puttu', price: 99, rating: 4.6, isVeg: true, restaurant: 'Malabar Kitchen', description: 'Steamed rice flour cylinders layered with grated fresh coconut, served with kadala curry.', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80' },
      { id: 'si-12', name: 'Idiyappam', price: 89, rating: 4.7, isVeg: true, restaurant: 'Chettinad Mess', description: 'Delicate steamed string hoppers served with sweet coconut milk or vegetable stew.', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80' },
      { id: 'si-13', name: 'Upma', price: 69, rating: 4.5, isVeg: true, restaurant: 'Kamath Tiffin', description: 'Roasted semolina cooked with mustard seeds, ginger, curry leaves and roasted nuts.', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80' }
    ]
  },
  {
    id: 'north_indian',
    name: 'North Indian',
    image: localImages.dishPaneer,
    tagline: 'Rich buttery gravies, tandoori clay oven breads & royal Mughlai flavors',
    items: [
      { id: 'ni-1', name: 'Roti', price: 25, rating: 4.6, isVeg: true, restaurant: 'Punjab Grill', description: 'Whole wheat flatbread baked on traditional iron tawa or clay tandoor.', image: localImages.dishPaneer },
      { id: 'ni-2', name: 'Chapati', price: 20, rating: 4.5, isVeg: true, restaurant: 'Dhabha Express', description: 'Soft puffed home-style phulkas brushed with a touch of fresh butter.', image: localImages.dishPaneer },
      { id: 'ni-3', name: 'Naan', price: 45, rating: 4.7, isVeg: true, restaurant: 'Pind Balluchi', description: 'Classic leavened flatbread baked against the piping hot clay walls of the tandoor.', image: localImages.dishPaneer },
      { id: 'ni-4', name: 'Butter Naan', price: 55, rating: 4.9, isVeg: true, restaurant: 'Punjab Grill', description: 'Fluffy tandoori naan brushed generously with melted Amul butter.', image: localImages.dishPaneer },
      { id: 'ni-5', name: 'Kulcha', price: 65, rating: 4.8, isVeg: true, restaurant: 'Amritsari Kulcha Corner', description: 'Stuffed Punjabi flatbread with spiced onions, herbs and pomegranate seeds.', image: localImages.dishPaneer },
      { id: 'ni-6', name: 'Paratha', price: 75, rating: 4.8, isVeg: true, restaurant: 'Paratha Junction', description: 'Flaky layered whole wheat flatbread served with fresh curd and mixed pickle.', image: localImages.dishPaneer },
      { id: 'ni-7', name: 'Paneer Butter Masala', price: 239, rating: 4.9, isVeg: true, restaurant: 'Punjab Grill', description: 'Soft cottage cheese cubes simmered in a creamy, velvety tomato cashew makhani gravy.', image: localImages.dishPaneer },
      { id: 'ni-8', name: 'Dal Makhani', price: 199, rating: 4.9, isVeg: true, restaurant: 'Bukhara Express', description: 'Whole black lentils slow simmered overnight with tomatoes, butter and cream.', image: localImages.dishPaneer },
      { id: 'ni-9', name: 'Chole Bhature', price: 169, rating: 4.9, isVeg: true, restaurant: 'Sita Ram Diwan Chand', description: 'Two giant puffed golden bhaturas served with spicy dark Punjabi chickpea curry.', image: localImages.dishPaneer },
      { id: 'ni-10', name: 'Rajma', price: 179, rating: 4.7, isVeg: true, restaurant: 'Kashmir Kitchen', description: 'Red kidney beans cooked in aromatic onion-tomato masala with steamed jeera rice.', image: localImages.dishPaneer },
      { id: 'ni-11', name: 'North Indian Curry', price: 219, rating: 4.7, isVeg: true, restaurant: 'Royal Curry Point', description: 'Assorted seasonal vegetables simmered in spiced onion gravy with kasuri methi.', image: localImages.dishPaneer }
    ]
  },
  {
    id: 'chinese',
    name: 'Chinese',
    image: localImages.dishNoodles,
    tagline: 'Sizzling wok tossed noodles, fiery schezwan fried rice & steamed dim sums',
    items: [
      { id: 'ch-1', name: 'Fried Rice', price: 169, rating: 4.6, isVeg: true, restaurant: 'Mainland China', description: 'Wok-tossed basmati rice with spring onions, carrots and light soy seasoning.', image: localImages.dishNoodles },
      { id: 'ch-2', name: 'Chicken Fried Rice', price: 219, rating: 4.8, isVeg: false, restaurant: 'Wok Republic', description: 'Diced chicken, scrambled egg and fresh greens tossed with aromatic wok hei.', image: localImages.dishNoodles },
      { id: 'ch-3', name: 'Veg Fried Rice', price: 159, rating: 4.5, isVeg: true, restaurant: 'Chung Wah', description: 'Crisp bell peppers, baby corn, beans and scallions in garlic scented rice.', image: localImages.dishNoodles },
      { id: 'ch-4', name: 'Schezwan Fried Rice', price: 189, rating: 4.8, isVeg: true, restaurant: 'Dragon Wok', description: 'Spicy wok tossed rice infused with fiery red chilli schezwan sauce and garlic.', image: localImages.dishNoodles },
      { id: 'ch-5', name: 'Noodles', price: 169, rating: 4.6, isVeg: true, restaurant: 'Noodle Bar', description: 'Classic street style soft egg noodles tossed with shredded cabbage and capsicum.', image: localImages.dishNoodles },
      { id: 'ch-6', name: 'Hakka Noodles', price: 179, rating: 4.8, isVeg: true, restaurant: 'Mainland China', description: 'Authentic thin noodles stir-fried on high heat with oriental sauces and herbs.', image: localImages.dishNoodles },
      { id: 'ch-7', name: 'Schezwan Noodles', price: 199, rating: 4.8, isVeg: false, restaurant: 'Wok Republic', description: 'Fiery red noodles loaded with chilli garlic paste, chicken and crunchy vegetables.', image: localImages.dishNoodles },
      { id: 'ch-8', name: 'Manchurian', price: 179, rating: 4.7, isVeg: true, restaurant: 'Golden Dragon', description: 'Golden vegetable dumplings tossed in tangy and spicy dark soya garlic gravy.', image: localImages.dishNoodles },
      { id: 'ch-9', name: 'Gobi Manchurian', price: 169, rating: 4.8, isVeg: true, restaurant: 'Beijing Bites', description: 'Crispy fried cauliflower florets tossed with spring onions and chilli sauce.', image: localImages.dishNoodles },
      { id: 'ch-10', name: 'Chicken Manchurian', price: 229, rating: 4.9, isVeg: false, restaurant: 'Dragon Wok', description: 'Juicy chicken bites coated in batter, fried and glazed in rich savory sauce.', image: localImages.dishNoodles },
      { id: 'ch-11', name: 'Spring Rolls', price: 159, rating: 4.7, isVeg: true, restaurant: 'Wok On Fire', description: 'Crisp flaky pastry wraps stuffed with seasoned noodles and vegetables with sweet dip.', image: localImages.dishNoodles },
      { id: 'ch-12', name: 'Momos', price: 149, rating: 4.9, isVeg: false, restaurant: 'Momo I Am', description: 'Steamed Tibetan dumplings stuffed with juicy minced chicken and fiery red chilli chutney.', image: localImages.dishNoodles }
    ]
  },
  {
    id: 'burgers',
    name: 'Burgers',
    image: localImages.catBurger,
    tagline: 'Smash patties, gooey cheese blankets, toasted brioche & loaded combos',
    items: [
      { id: 'bg-1', name: 'Veg Burger', price: 129, rating: 4.5, isVeg: true, restaurant: 'Burger Barn & Grill', description: 'Crisp vegetable patty with iceberg lettuce, sliced tomatoes and tangy herb mayo.', image: localImages.catBurger },
      { id: 'bg-2', name: 'Chicken Burger', price: 179, rating: 4.8, isVeg: false, restaurant: 'The Smash Club', description: 'Juicy grilled chicken patty topped with caramelized onions and signature secret sauce.', image: localImages.heroBurger },
      { id: 'bg-3', name: 'Cheese Burger', price: 199, rating: 4.8, isVeg: false, restaurant: 'Burger Barn & Grill', description: 'Classic seared beef/chicken patty draped in double melted cheddar cheese slices.', image: localImages.catBurger },
      { id: 'bg-4', name: 'Double Cheese Burger', price: 249, rating: 4.9, isVeg: false, restaurant: 'The Smash Club', description: 'Two stacked prime patties, double melted cheese, dill pickles and smoky mayo.', image: localImages.heroBurger },
      { id: 'bg-5', name: 'Crispy Chicken Burger', price: 199, rating: 4.9, isVeg: false, restaurant: 'Crunchy Shack', description: 'Extra crispy buttermilk fried chicken breast fillet with creamy slaw.', image: localImages.catBurger },
      { id: 'bg-6', name: 'Zinger Burger', price: 219, rating: 4.9, isVeg: false, restaurant: 'Fried Chicken Co', description: 'Spicy marinated crunchy chicken thigh with lettuce and spicy dynamite sauce.', image: localImages.heroBurger },
      { id: 'bg-7', name: 'Paneer Burger', price: 169, rating: 4.7, isVeg: true, restaurant: 'Veggie Bites', description: 'Cajun spiced grilled paneer steak with mint mayo and pickled red onions.', image: localImages.catBurger },
      { id: 'bg-8', name: 'BBQ Burger', price: 229, rating: 4.8, isVeg: false, restaurant: 'Smokehouse Grill', description: 'Flame-broiled patty smothered in hickory smoked BBQ glaze and crispy onion rings.', image: localImages.heroBurger }
    ]
  },
  {
    id: 'pizza',
    name: 'Pizza',
    image: localImages.catPizza,
    tagline: 'Woodfired sourdough crusts, melted mozzarella pulls & artisan Italian toppings',
    items: [
      { id: 'pz-1', name: 'Margherita Pizza', price: 249, rating: 4.8, isVeg: true, restaurant: 'Trattoria Bella', description: 'San Marzano tomato sauce, fresh mozzarella di bufala and fragrant sweet basil leaves.', image: localImages.catPizza },
      { id: 'pz-2', name: 'Veg Pizza', price: 299, rating: 4.6, isVeg: true, restaurant: 'Pizza Milano', description: 'Loaded with crunchy bell peppers, red onions, mushrooms and golden sweet corn.', image: localImages.dishPizza },
      { id: 'pz-3', name: 'Cheese Pizza', price: 279, rating: 4.8, isVeg: true, restaurant: 'Cheesy Crust', description: 'Four cheese blend with mozzarella, cheddar, gorgonzola and grated parmesan.', image: localImages.catPizza },
      { id: 'pz-4', name: 'Paneer Pizza', price: 329, rating: 4.7, isVeg: true, restaurant: 'Pizza Milano', description: 'Desi spiced tandoori paneer tikka cubes, capsicum and red paprika.', image: localImages.dishPizza },
      { id: 'pz-5', name: 'Chicken Pizza', price: 349, rating: 4.9, isVeg: false, restaurant: 'Trattoria Bella', description: 'Herb roasted chicken breast, spicy jalapeÃ±os, red onions and melted mozzarella.', image: localImages.catPizza },
      { id: 'pz-6', name: 'BBQ Chicken Pizza', price: 369, rating: 4.9, isVeg: false, restaurant: 'Smoky Oven', description: 'Barbecue glazed pulled chicken with caramelized onions and smoked cheddar.', image: localImages.dishPizza },
      { id: 'pz-7', name: 'Pepperoni Pizza', price: 399, rating: 4.9, isVeg: false, restaurant: 'New York Slice', description: 'Authentic imported pepperoni slices curling crispy on top of rich melted cheese.', image: localImages.catPizza },
      { id: 'pz-8', name: 'Mushroom Pizza', price: 319, rating: 4.7, isVeg: true, restaurant: 'Trattoria Bella', description: 'Wild button and shiitake mushrooms with truffle oil drizzle and roasted garlic.', image: localImages.dishPizza },
      { id: 'pz-9', name: 'Farmhouse Pizza', price: 339, rating: 4.8, isVeg: true, restaurant: 'Pizza Milano', description: 'Country style fresh harvest of capsicum, sweet corn, black olives, onions and herbs.', image: localImages.catPizza }
    ]
  },
  {
    id: 'fast_food',
    name: 'Fast Food',
    image: localImages.heroFries,
    tagline: 'Crispy golden fries, loaded sandwiches, cheesy nachos & quick hot bites',
    items: [
      { id: 'ff-1', name: 'French Fries', price: 99, rating: 4.6, isVeg: true, restaurant: 'Fry Factory', description: 'Classic salted golden crispy potato fries served with tomato ketchup.', image: localImages.heroFries },
      { id: 'ff-2', name: 'Peri Peri Fries', price: 129, rating: 4.8, isVeg: true, restaurant: 'Fry Factory', description: 'Crisp fries tossed in spicy African bird eye peri-peri seasoning.', image: localImages.heroFries },
      { id: 'ff-3', name: 'Sandwich', price: 89, rating: 4.5, isVeg: true, restaurant: 'Toast & Brew', description: 'Classic vegetable sandwich with cucumber, tomato and fresh mint chutney.', image: localImages.heroFries },
      { id: 'ff-4', name: 'Grilled Sandwich', price: 139, rating: 4.8, isVeg: true, restaurant: 'Toast & Brew', description: 'Buttery grilled bread stuffed with spiced potato masala and melted cheese.', image: localImages.heroFries },
      { id: 'ff-5', name: 'Club Sandwich', price: 189, rating: 4.8, isVeg: false, restaurant: 'Metro Diner', description: 'Triple decker toast with roasted chicken, boiled egg, lettuce and cheese.', image: localImages.heroFries },
      { id: 'ff-6', name: 'Hot Dog', price: 149, rating: 4.6, isVeg: false, restaurant: 'American Diner', description: 'Juicy sausage in soft toasted bun topped with mustard and caramelized onions.', image: localImages.heroFries },
      { id: 'ff-7', name: 'Garlic Bread', price: 119, rating: 4.8, isVeg: true, restaurant: 'Oven Story', description: 'Crispy baguette slices toasted with herb garlic butter and melted mozzarella.', image: localImages.grocBaguette },
      { id: 'ff-8', name: 'Nachos', price: 159, rating: 4.7, isVeg: true, restaurant: 'Taco Hub', description: 'Crispy corn tortilla chips topped with warm cheese sauce and jalapeÃ±o salsa.', image: localImages.heroFries },
      { id: 'ff-9', name: 'Loaded Fries', price: 179, rating: 4.9, isVeg: false, restaurant: 'Fry Factory', description: 'Crispy fries smothered in cheese sauce, bacon bits and sour cream.', image: localImages.heroFries }
    ]
  },
  {
    id: 'rolls_wraps',
    name: 'Rolls & Wraps',
    image: localImages.catRolls,
    tagline: 'Flame-kissed kathi rolls, grilled shawarmas & flaky whole-wheat frankies',
    items: [
      { id: 'rw-1', name: 'Chicken Roll', price: 139, rating: 4.8, isVeg: false, restaurant: 'Kolkata Kathi Roll', description: 'Spiced chicken chunks rolled in flaky laccha paratha with onion and lemon.', image: localImages.catRolls },
      { id: 'rw-2', name: 'Egg Roll', price: 99, rating: 4.7, isVeg: false, restaurant: 'Kolkata Kathi Roll', description: 'Double egg coated paratha with crispy shredded onions and green chillies.', image: localImages.catRolls },
      { id: 'rw-3', name: 'Veg Roll', price: 89, rating: 4.5, isVeg: true, restaurant: 'Rolls Mania', description: 'Seasoned mixed vegetables and potato croquette with tangy mint sauce.', image: localImages.catRolls },
      { id: 'rw-4', name: 'Paneer Roll', price: 129, rating: 4.8, isVeg: true, restaurant: 'Rolls Mania', description: 'Tandoori marinated paneer cubes with grilled bell peppers and chaat masala.', image: localImages.catRolls },
      { id: 'rw-5', name: 'Shawarma Roll', price: 149, rating: 4.9, isVeg: false, restaurant: 'Arabian Knights', description: 'Slow-roasted spit chicken with pickled cucumbers, fries and creamy garlic toum.', image: localImages.catRolls },
      { id: 'rw-6', name: 'Chicken Wrap', price: 169, rating: 4.8, isVeg: false, restaurant: 'Wrap House', description: 'Tender chicken breast, crunchy lettuce and ranch dressing in a soft tortilla.', image: localImages.catRolls },
      { id: 'rw-7', name: 'Paneer Wrap', price: 149, rating: 4.7, isVeg: true, restaurant: 'Wrap House', description: 'Spiced paneer, avocado salsa and sour cream in a toasted flour wrap.', image: localImages.catRolls },
      { id: 'rw-8', name: 'Kathi Roll', price: 159, rating: 4.8, isVeg: false, restaurant: 'Park Street Rolls', description: 'Signature Kolkata style mutton and egg double roll with green chutney.', image: localImages.catRolls },
      { id: 'rw-9', name: 'Frankie', price: 119, rating: 4.7, isVeg: true, restaurant: 'Tibbs Frankie', description: 'Mumbai style street wrap with special secret spice powder and vinegar onions.', image: localImages.catRolls }
    ]
  },
  {
    id: 'street_food',
    name: 'Street Food',
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80',
    tagline: 'Crunchy puris, tangy chaat chutneys, buttery pav bhaji & Mumbai street snacks',
    items: [
      { id: 'sf-1', name: 'Pani Puri', price: 69, rating: 4.9, isVeg: true, restaurant: 'Chaat Bazaar', description: 'Eight crispy puris stuffed with ragda and filled with chilled spicy mint and sweet tamarind water.', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80' },
      { id: 'sf-2', name: 'Bhel Puri', price: 69, rating: 4.7, isVeg: true, restaurant: 'Chaat Bazaar', description: 'Puffed rice, sev, onions, tomatoes and papdi tossed in sweet and tangy chutneys.', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80' },
      { id: 'sf-3', name: 'Sev Puri', price: 79, rating: 4.8, isVeg: true, restaurant: 'Bombay Chaat', description: 'Flat crispy puris topped with spiced potatoes, three chutneys and a mountain of nylon sev.', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80' },
      { id: 'sf-4', name: 'Samosa Chaat', price: 99, rating: 4.8, isVeg: true, restaurant: 'Delhi Chaat Bhandar', description: 'Crushed crispy samosas topped with spiced chole, sweetened yogurt and sev.', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80' },
      { id: 'sf-5', name: 'Pav Bhaji', price: 129, rating: 4.9, isVeg: true, restaurant: 'Sardar Pav Bhaji', description: 'Spicy mashed vegetable curry swimming in Amul butter with two toasted soft pavs.', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80' },
      { id: 'sf-6', name: 'Vada Pav', price: 49, rating: 4.9, isVeg: true, restaurant: 'Mumbai Vada Pav', description: 'Deep fried spiced potato ball in soft bun with fiery dry red garlic chutney.', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80' },
      { id: 'sf-7', name: 'Dahi Puri', price: 89, rating: 4.8, isVeg: true, restaurant: 'Chaat Bazaar', description: 'Puris filled with potato and covered in velvety sweet curd, mint chutney and pomegranate.', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80' },
      { id: 'sf-8', name: 'Aloo Tikki', price: 79, rating: 4.7, isVeg: true, restaurant: 'Delhi Chaat Bhandar', description: 'Crisp griddled potato patties served with warm chickpea gravy and tamarind dip.', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80' },
      { id: 'sf-9', name: 'Masala Puri', price: 79, rating: 4.8, isVeg: true, restaurant: 'Bangalore Chaat', description: 'Crushed puris soaked in piping hot green pea curry with raw onions and fresh coriander.', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80' }
    ]
  },
  {
    id: 'snacks',
    name: 'Snacks',
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80',
    tagline: 'Evening tea-time crunch, golden fried puffs, samosas & South Indian bondas',
    items: [
      { id: 'sn-1', name: 'Samosa', price: 35, rating: 4.8, isVeg: true, restaurant: 'Haldirams Sweets', description: 'Crispy triangular pastry stuffed with spicy potato and green pea filling.', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80' },
      { id: 'sn-2', name: 'Veg Puff', price: 39, rating: 4.6, isVeg: true, restaurant: 'Iyengar Bakery', description: 'Flaky baked golden pastry filled with seasoned carrot, potato and pea curry.', image: localImages.resBakery },
      { id: 'sn-3', name: 'Egg Puff', price: 45, rating: 4.7, isVeg: false, restaurant: 'Iyengar Bakery', description: 'Flaky puff pastry stuffed with hard-boiled egg half and spicy onion masala.', image: localImages.resBakery },
      { id: 'sn-4', name: 'Chicken Puff', price: 55, rating: 4.8, isVeg: false, restaurant: 'The French Loaf', description: 'Golden butter puff pastry with minced chicken and black pepper filling.', image: localImages.resBakery },
      { id: 'sn-5', name: 'Cutlet', price: 49, rating: 4.6, isVeg: true, restaurant: 'Indian Coffee House', description: 'Breaded and crisp deep-fried potato and beetroot croquette.', image: localImages.resBakery },
      { id: 'sn-6', name: 'Spring Roll', price: 89, rating: 4.7, isVeg: true, restaurant: 'Snack Point', description: 'Crispy oriental roll with shredded vegetables and sweet chilli sauce.', image: localImages.dishNoodles },
      { id: 'sn-7', name: 'Pakoda', price: 69, rating: 4.8, isVeg: true, restaurant: 'Chai Point', description: 'Crispy golden onion and gram flour fritters spiced with carom seeds and green chillies.', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80' },
      { id: 'sn-8', name: 'Bajji', price: 59, rating: 4.7, isVeg: true, restaurant: 'Beach Snack Stall', description: 'Batter fried banana, potato or chilli fritters served piping hot with coconut chutney.', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80' },
      { id: 'sn-9', name: 'Bonda', price: 49, rating: 4.8, isVeg: true, restaurant: 'Udupi Upahar', description: 'Aloo bonda with tempered mashed potatoes in a crispy gram flour batter.', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80' },
      { id: 'sn-10', name: 'Murukku', price: 59, rating: 4.7, isVeg: true, restaurant: 'Grand Sweets', description: 'Crunchy spiral savoury snack made from rice and urad dal flour with sesame seeds.', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80' }
    ]
  },
  {
    id: 'seafood',
    name: 'Seafood',
    image: localImages.dineSeafood,
    tagline: 'Fresh coastal catch, tawa rava fish fry, butter garlic prawns & crab curry',
    items: [
      { id: 'sea-1', name: 'Fish Fry', price: 279, rating: 4.8, isVeg: false, restaurant: 'Coastal Bay', description: 'Anjal king fish steak coated in spicy red chilli masala and pan fried crisp.', image: localImages.dineSeafood },
      { id: 'sea-2', name: 'Fish Curry', price: 299, rating: 4.9, isVeg: false, restaurant: 'Kerala Seafood Corner', description: 'Traditional clay pot fish curry in tangy kudampuli and coconut gravy.', image: localImages.dineSeafood },
      { id: 'sea-3', name: 'Fish Tikka', price: 329, rating: 4.8, isVeg: false, restaurant: 'Tandoori Marina', description: 'Boneless fish fillets marinated in ajwain and mustard oil, charred in tandoor.', image: localImages.dineSeafood },
      { id: 'sea-4', name: 'Prawn Fry', price: 349, rating: 4.9, isVeg: false, restaurant: 'Coastline Delicacies', description: 'Crispy rava crusted butterflied prawns with fresh lime and tartar dip.', image: localImages.dineSeafood },
      { id: 'sea-5', name: 'Prawn Masala', price: 369, rating: 4.8, isVeg: false, restaurant: 'Mangalore Pearl', description: 'Juicy tiger prawns simmered in fiery Chettinad black pepper masala.', image: localImages.dineSeafood },
      { id: 'sea-6', name: 'Prawn Curry', price: 359, rating: 4.8, isVeg: false, restaurant: 'Goan Fish Curry', description: 'Creamy coconut milk curry infused with fresh turmeric and green chillies.', image: localImages.dineSeafood },
      { id: 'sea-7', name: 'Crab Masala', price: 429, rating: 4.9, isVeg: false, restaurant: 'Sea Rock Kitchen', description: 'Whole sea mud crab cooked in roasted coconut and aromatic spices.', image: localImages.dineSeafood },
      { id: 'sea-8', name: 'Squid Fry', price: 299, rating: 4.7, isVeg: false, restaurant: 'Coastline Delicacies', description: 'Tender squid rings stir-fried with shallots, crushed pepper and curry leaves.', image: localImages.dineSeafood },
      { id: 'sea-9', name: 'Fish Meals', price: 319, rating: 4.9, isVeg: false, restaurant: 'Giri Manjas Coastal', description: 'Complete coastal thali with fish curry, fried fish, crab broth, rice and solkadhi.', image: localImages.dineSeafood }
    ]
  },
  {
    id: 'chicken',
    name: 'Chicken',
    image: localImages.dishWings,
    tagline: 'Smoky tandoori chicken, crispy 65, butter chicken & spicy Chettinad roasts',
    items: [
      { id: 'ck-1', name: 'Fried Chicken', price: 249, rating: 4.9, isVeg: false, restaurant: 'Crunchy Shack', description: 'Golden batter fried chicken with crispy skin and juicy tender meat.', image: localImages.dishWings },
      { id: 'ck-2', name: 'Grilled Chicken', price: 279, rating: 4.8, isVeg: false, restaurant: 'Smoky Grill', description: 'Herb marinated chicken breast charred over lava stones with pepper sauce.', image: localImages.dishWings },
      { id: 'ck-3', name: 'Tandoori Chicken', price: 299, rating: 4.9, isVeg: false, restaurant: 'Punjab Grill', description: 'Whole chicken leg quarter soaked in spiced yogurt and roasted in clay oven.', image: localImages.dishWings },
      { id: 'ck-4', name: 'Chicken 65', price: 199, rating: 4.9, isVeg: false, restaurant: 'Buhari 1965', description: 'Legendary Chennai deep fried chicken chunks tossed with curry leaves and green chillies.', image: localImages.dishWings },
      { id: 'ck-5', name: 'Chicken Lollipop', price: 229, rating: 4.8, isVeg: false, restaurant: 'Wok On Fire', description: 'Crisp chicken winglets shaped into lollipops served with hot Szechuan dip.', image: localImages.dishWings },
      { id: 'ck-6', name: 'Chilli Chicken', price: 219, rating: 4.8, isVeg: false, restaurant: 'Golden Dragon', description: 'Indo-Chinese boneless chicken tossed with diced capsicum, onions and dark soy.', image: localImages.dishWings },
      { id: 'ck-7', name: 'Chicken Curry', price: 239, rating: 4.7, isVeg: false, restaurant: 'Dhabha Express', description: 'Home-style spiced chicken curry with rich onion-tomato gravy.', image: localImages.dishWings },
      { id: 'ck-8', name: 'Chicken Tikka', price: 269, rating: 4.9, isVeg: false, restaurant: 'Punjab Grill', description: 'Boneless chicken cubes grilled on skewers with capsicum and mint dip.', image: localImages.dishWings },
      { id: 'ck-9', name: 'BBQ Chicken', price: 289, rating: 4.8, isVeg: false, restaurant: 'Smokehouse Grill', description: 'Slow smoked chicken glazed in sticky honey barbecue sauce.', image: localImages.dishWings },
      { id: 'ck-10', name: 'Pepper Chicken', price: 229, rating: 4.8, isVeg: false, restaurant: 'Anjappar Chettinad', description: 'Dry chicken roast loaded with freshly pounded Tellicherry black pepper.', image: localImages.dishWings },
      { id: 'ck-11', name: 'Chicken Chettinad', price: 259, rating: 4.9, isVeg: false, restaurant: 'Anjappar Chettinad', description: 'Authentic Tamil Nadu specialty made with 18 roasted spices and coconut paste.', image: localImages.dishWings }
    ]
  },
  {
    id: 'mutton',
    name: 'Mutton',
    image: localImages.resBiryani,
    tagline: 'Melt-in-mouth mutton rogan josh, spicy chukka, kebabs & rich gravies',
    items: [
      { id: 'mt-1', name: 'Mutton Curry', price: 349, rating: 4.9, isVeg: false, restaurant: 'Nawab Royal Kitchen', description: 'Slow cooked tender mutton chunks in spicy aromatic Kashmiri style gravy.', image: localImages.resBiryani },
      { id: 'mt-2', name: 'Mutton Fry', price: 369, rating: 4.8, isVeg: false, restaurant: 'Dindigul Thalappakatti', description: 'Pan fried mutton boneless with caramelized onions and roasted coriander.', image: localImages.resBiryani },
      { id: 'mt-3', name: 'Mutton Chukka', price: 379, rating: 4.9, isVeg: false, restaurant: 'Madurai Mess', description: 'Dry pan-roasted goat meat with crushed black pepper, garlic and curry leaves.', image: localImages.resBiryani },
      { id: 'mt-4', name: 'Mutton Biryani', price: 389, rating: 4.9, isVeg: false, restaurant: 'Bawarchi Grand', description: 'Fragrant basmati dum biryani with juicy bone-in mutton pieces.', image: localImages.resBiryani },
      { id: 'mt-5', name: 'Mutton Kebab', price: 359, rating: 4.8, isVeg: false, restaurant: 'Kakori Kebabs', description: 'Silky smooth galouti and seekh kebabs that melt effortlessly in your mouth.', image: localImages.resBiryani },
      { id: 'mt-6', name: 'Mutton Sukka', price: 369, rating: 4.8, isVeg: false, restaurant: 'Mangalore Pearl', description: 'Coastal Karnataka dry mutton roasted with fresh grated coconut and byadgi chillies.', image: localImages.resBiryani },
      { id: 'mt-7', name: 'Mutton Masala', price: 349, rating: 4.7, isVeg: false, restaurant: 'Punjab Grill', description: 'Rich spicy gravy with bone marrow and braised mutton shanks.', image: localImages.resBiryani }
    ]
  },
  {
    id: 'vegetarian',
    name: 'Vegetarian',
    image: localImages.dishPaneer,
    tagline: 'Pure vegetarian wonders, velvety paneer, creamy dal & garden-fresh curries',
    items: [
      { id: 'vg-1', name: 'Paneer Dishes', price: 229, rating: 4.8, isVeg: true, restaurant: 'Shanti Sagar', description: 'Selection of Kadai Paneer, Shahi Paneer and Paneer Tikka Masala.', image: localImages.dishPaneer },
      { id: 'vg-2', name: 'Mushroom Dishes', price: 219, rating: 4.7, isVeg: true, restaurant: 'Saffron Greens', description: 'Button mushroom masala simmered with bell peppers and roasted spices.', image: localImages.dishPaneer },
      { id: 'vg-3', name: 'Veg Curry', price: 169, rating: 4.6, isVeg: true, restaurant: 'Udupi Krishna', description: 'Homestyle mixed vegetable curry with carrots, beans, peas and potatoes.', image: localImages.grocBroccoli },
      { id: 'vg-4', name: 'Mixed Veg', price: 189, rating: 4.7, isVeg: true, restaurant: 'Punjab Grill', description: 'Crunchy seasonal garden vegetables tossed in tangy tomato-onion gravy.', image: localImages.grocBroccoli },
      { id: 'vg-5', name: 'Aloo Gobi', price: 159, rating: 4.7, isVeg: true, restaurant: 'Dhabha Express', description: 'Classic North Indian stir-fry of potatoes and cauliflower with ginger and cumin.', image: localImages.dishPaneer },
      { id: 'vg-6', name: 'Palak Paneer', price: 219, rating: 4.8, isVeg: true, restaurant: 'Punjab Grill', description: 'Fresh spinach puree gently cooked with garlic, cream and soft paneer cubes.', image: localImages.grocBasil },
      { id: 'vg-7', name: 'Veg Kurma', price: 169, rating: 4.7, isVeg: true, restaurant: 'Saravana Bhavan', description: 'Coconut and poppy seed based fragrant South Indian gravy with parotta.', image: localImages.dishPaneer },
      { id: 'vg-8', name: 'Chana Masala', price: 179, rating: 4.8, isVeg: true, restaurant: 'Haldirams Kitchen', description: 'Tender chickpeas cooked in tangy amchur and roasted spice gravy.', image: localImages.dishPaneer },
      { id: 'vg-9', name: 'Dal Fry', price: 149, rating: 4.7, isVeg: true, restaurant: 'Dhabha Express', description: 'Yellow arhar dal tempered with cumin, garlic, dry red chillies and ghee.', image: localImages.dishPaneer },
      { id: 'vg-10', name: 'Veg Kebab', price: 189, rating: 4.7, isVeg: true, restaurant: 'Saffron Greens', description: 'Hara bhara kebab made with spinach, green peas and roasted gram flour.', image: localImages.dishPaneer }
    ]
  },
  {
    id: 'healthy_food',
    name: 'Healthy Food',
    image: localImages.catSalads,
    tagline: 'Nutrient-packed salad bowls, protein meals, fresh sprouts & clean eating',
    items: [
      { id: 'hl-1', name: 'Fresh Salads', price: 179, rating: 4.8, isVeg: true, restaurant: 'The Green Bowl', description: 'Crisp romaine lettuce, cherry tomatoes, cucumbers and extra virgin olive oil.', image: localImages.catSalads },
      { id: 'hl-2', name: 'Fruit Salads', price: 149, rating: 4.9, isVeg: true, restaurant: 'Fruit Couture', description: 'Kiwi, pomegranate, apples, oranges and dragon fruit with honey lime dressing.', image: localImages.catFruits },
      { id: 'hl-3', name: 'Protein Bowls', price: 249, rating: 4.9, isVeg: true, restaurant: 'Fit Food Co', description: 'Quinoa, edamame, tofu, roasted chickpeas and tahini dressing with 25g protein.', image: localImages.catSalads },
      { id: 'hl-4', name: 'Healthy Rice Bowls', price: 219, rating: 4.7, isVeg: true, restaurant: 'The Green Bowl', description: 'Brown rice, steamed broccoli, grilled paneer and balsamic vinaigrette.', image: localImages.grocBroccoli },
      { id: 'hl-5', name: 'Grilled Chicken Salad', price: 239, rating: 4.9, isVeg: false, restaurant: 'Fit Food Co', description: 'Herb roasted chicken breast, mixed greens, avocado and lemon herb dressing.', image: localImages.resSalads },
      { id: 'hl-6', name: 'Oats', price: 129, rating: 4.6, isVeg: true, restaurant: 'Nutri Cafe', description: 'Steel cut warm oats topped with chia seeds, blueberries and almond milk.', image: localImages.catSalads },
      { id: 'hl-7', name: 'Sprouts', price: 99, rating: 4.7, isVeg: true, restaurant: 'Organic Greens', description: 'Sprouted moong beans, pomegranate, chaat masala and lemon juice.', image: localImages.catSalads },
      { id: 'hl-8', name: 'Low-Calorie Meals', price: 229, rating: 4.8, isVeg: true, restaurant: 'Calorie Count Kitchen', description: 'Under 400 kcal balanced meal with grilled veggies, multigrain roti and dal.', image: localImages.resSalads },
      { id: 'hl-9', name: 'Healthy Sandwiches', price: 169, rating: 4.8, isVeg: true, restaurant: 'The Green Bowl', description: 'Multigrain bread, smashed avocado, cucumber, lettuce and hummus spread.', image: localImages.grocAvocados }
    ]
  },
  {
    id: 'breakfast',
    name: 'Breakfast',
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
    tagline: 'Morning fuel: fresh idlis, hot crispy pooris, flaky parottas & fluffy omelettes',
    items: [
      { id: 'bf-1', name: 'Idli', price: 59, rating: 4.8, isVeg: true, restaurant: 'Brahmin Coffee Bar', description: 'Steaming hot mini idlis soaked in ghee and sambar with coconut chutney.', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80' },
      { id: 'bf-2', name: 'Dosa', price: 89, rating: 4.8, isVeg: true, restaurant: 'MTR 1924', description: 'Golden crispy butter dosa served with hot potato palya and coconut dip.', image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80' },
      { id: 'bf-3', name: 'Pongal', price: 99, rating: 4.9, isVeg: true, restaurant: 'A2B Grand', description: 'Hot ven pongal with crunchy cashews, ghee and spicy vada on the side.', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80' },
      { id: 'bf-4', name: 'Poori', price: 99, rating: 4.8, isVeg: true, restaurant: 'Sangeetha Veg', description: 'Three puffed golden pooris served with spiced potato sagu and coconut chutney.', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80' },
      { id: 'bf-5', name: 'Chapati', price: 69, rating: 4.6, isVeg: true, restaurant: 'Udupi Krishna', description: 'Two soft whole wheat chapatis served with mixed veg kurma.', image: localImages.dishPaneer },
      { id: 'bf-6', name: 'Parotta', price: 89, rating: 4.9, isVeg: true, restaurant: 'Madurai Mess', description: 'Two flaky, layered Kerala/Tamil parottas with rich vegetable or chicken salna.', image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80' },
      { id: 'bf-7', name: 'Upma', price: 69, rating: 4.5, isVeg: true, restaurant: 'Kamath Tiffin', description: 'Rava khara bath cooked in ghee with veggies and coconut garnish.', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80' },
      { id: 'bf-8', name: 'Vada', price: 59, rating: 4.8, isVeg: true, restaurant: 'Brahmin Coffee Bar', description: 'Deep fried crispy urad dal vada with a golden crust and soft aromatic center.', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80' },
      { id: 'bf-9', name: 'Puttu', price: 99, rating: 4.6, isVeg: true, restaurant: 'Malabar Kitchen', description: 'Steamed rice puttu with ripe bananas and spicy black chickpea curry.', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80' },
      { id: 'bf-10', name: 'Appam', price: 89, rating: 4.8, isVeg: true, restaurant: 'Ente Keralam', description: 'Soft fermented lace hoppers with vegetable stew and coconut milk.', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80' },
      { id: 'bf-11', name: 'Bread Omelette', price: 79, rating: 4.8, isVeg: false, restaurant: 'Street Tiffin Corner', description: 'Masala double egg omelette grilled inside two buttered white bread slices.', image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600&auto=format&fit=crop&q=80' },
      { id: 'bf-12', name: 'Omelette', price: 59, rating: 4.7, isVeg: false, restaurant: 'Egg Zone', description: 'Two farm fresh eggs whisked with green chillies, onions and black pepper.', image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600&auto=format&fit=crop&q=80' }
    ]
  },
  {
    id: 'meals_thalis',
    name: 'Meals & Thalis',
    image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80',
    tagline: 'Wholesome royal thalis with variety rice, curries, papad, curd & desserts',
    items: [
      { id: 'ml-1', name: 'South Indian Meals', price: 169, rating: 4.9, isVeg: true, restaurant: 'Saravana Bhavan', description: 'Unlimited steamed rice, sambar, rasam, kootu, poriyal, appalam, curd and payasam.', image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80' },
      { id: 'ml-2', name: 'North Indian Thali', price: 219, rating: 4.8, isVeg: true, restaurant: 'Punjab Grill', description: 'Paneer butter masala, dal makhani, mix veg, 2 butter rotis, jeera rice, raita and gulab jamun.', image: localImages.dishPaneer },
      { id: 'ml-3', name: 'Veg Meals', price: 149, rating: 4.7, isVeg: true, restaurant: 'Udupi Krishna', description: 'Traditional plantain leaf meal with 3 types of vegetable curries and payasam.', image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80' },
      { id: 'ml-4', name: 'Non-Veg Meals', price: 239, rating: 4.9, isVeg: false, restaurant: 'Chettinad Mess', description: 'Rice served with chicken gravy, mutton gravy, fish gravy, boiled egg and rasam.', image: localImages.resBiryani },
      { id: 'ml-5', name: 'Mini Meals', price: 119, rating: 4.6, isVeg: true, restaurant: 'Sangeetha Veg', description: 'Sambar rice, curd rice, small poori with potato sagu and sweet kesari.', image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80' },
      { id: 'ml-6', name: 'Chicken Meals', price: 229, rating: 4.8, isVeg: false, restaurant: 'Anjappar Chettinad', description: 'Rice with chicken sukka, chicken curry, pepper chicken gravy and rasam.', image: localImages.dishWings },
      { id: 'ml-7', name: 'Fish Meals', price: 259, rating: 4.9, isVeg: false, restaurant: 'Fisherman Wharf', description: 'Rice served with seer fish curry, tawa fish fry and spicy crab rasam.', image: localImages.dineSeafood },
      { id: 'ml-8', name: 'Mutton Meals', price: 319, rating: 4.9, isVeg: false, restaurant: 'Madurai Mess', description: 'Full non-veg spread with mutton chukka, mutton gravy and nalli bone broth.', image: localImages.resBiryani },
      { id: 'ml-9', name: 'Variety Rice', price: 139, rating: 4.7, isVeg: true, restaurant: 'MTR 1924', description: 'Combo of lemon rice, bisibelebath and curd rice with pickle and papad.', image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80' },
      { id: 'ml-10', name: 'Curd Rice', price: 79, rating: 4.8, isVeg: true, restaurant: 'Saravana Bhavan', description: 'Cooling tempered curd rice with mustard, ginger, green chillies and pomegranate.', image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80' },
      { id: 'ml-11', name: 'Lemon Rice', price: 79, rating: 4.7, isVeg: true, restaurant: 'A2B Grand', description: 'Tangy lemon infused rice tempered with roasted peanuts and curry leaves.', image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80' },
      { id: 'ml-12', name: 'Tomato Rice', price: 89, rating: 4.6, isVeg: true, restaurant: 'Udupi Krishna', description: 'Spiced tomato rice cooked with whole spices and ghee.', image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80' },
      { id: 'ml-13', name: 'Sambar Rice', price: 99, rating: 4.8, isVeg: true, restaurant: 'Brahmin Coffee Bar', description: 'Piping hot bisibelebath cooked with shallots, drumsticks and pure ghee.', image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80' }
    ]
  },
  {
    id: 'desserts',
    name: 'Desserts',
    image: localImages.catDessert,
    tagline: 'Warm chocolate brownies, soft gulab jamuns, creamy cheesecakes & waffles',
    items: [
      { id: 'ds-1', name: 'Brownie', price: 119, rating: 4.8, isVeg: true, restaurant: 'Theobroma Patisserie', description: 'Classic dense and fudgy chocolate brownie with cracked glossy top.', image: localImages.catDessert },
      { id: 'ds-2', name: 'Chocolate Brownie', price: 149, rating: 4.9, isVeg: true, restaurant: 'Theobroma Patisserie', description: 'Served sizzling warm with hot chocolate fudge drizzle.', image: localImages.catDessert },
      { id: 'ds-3', name: 'Gulab Jamun', price: 69, rating: 4.8, isVeg: true, restaurant: 'Haldirams Sweets', description: 'Two warm milk-solid dumplings soaked in rose and cardamom sugar syrup.', image: localImages.catDessert },
      { id: 'ds-4', name: 'Rasmalai', price: 89, rating: 4.9, isVeg: true, restaurant: 'K.C. Das Sweets', description: 'Soft flattened cottage cheese cakes soaked in saffron and pistachio clotted milk.', image: localImages.catDessert },
      { id: 'ds-5', name: 'Pudding', price: 129, rating: 4.7, isVeg: true, restaurant: 'French Bakery', description: 'Classic caramel bread and butter custard pudding with vanilla pod infusion.', image: localImages.catDessert },
      { id: 'ds-6', name: 'Cheesecake', price: 199, rating: 4.9, isVeg: true, restaurant: 'Cheesecake Co', description: 'New York style baked cream cheese cake on buttered graham cracker crust.', image: localImages.dishTiramisu },
      { id: 'ds-7', name: 'Waffles', price: 179, rating: 4.8, isVeg: true, restaurant: 'Belgian Waffle Co', description: 'Crisp golden Belgian waffle with melted Belgian dark chocolate and honey.', image: localImages.catDessert },
      { id: 'ds-8', name: 'Pancakes', price: 159, rating: 4.7, isVeg: true, restaurant: 'Cafe Mocha', description: 'Three fluffy buttermilk pancakes stacked with maple syrup and butter.', image: localImages.catDessert },
      { id: 'ds-9', name: 'Chocolate Desserts', price: 189, rating: 4.9, isVeg: true, restaurant: 'Theobroma Patisserie', description: 'Chocolate lava cake with gooey molten center.', image: localImages.catDessert },
      { id: 'ds-10', name: 'Fruit Desserts', price: 149, rating: 4.7, isVeg: true, restaurant: 'Fruit Couture', description: 'Mixed berry parfait with Greek yogurt and crunchy granola.', image: localImages.catFruits }
    ]
  },
  {
    id: 'bakery',
    name: 'Bakery',
    image: localImages.resBakery,
    tagline: 'Artisan sourdough loaves, red velvet cakes, buttery croissants & fresh cookies',
    items: [
      { id: 'bk-1', name: 'Birthday Cakes', price: 549, rating: 4.9, isVeg: true, restaurant: 'Sweet Chariot', description: 'Customizable rich celebration cake with butter icing and custom lettering.', image: localImages.resBakery },
      { id: 'bk-2', name: 'Chocolate Cake', price: 449, rating: 4.8, isVeg: true, restaurant: 'Theobroma Patisserie', description: 'Multi-layer Belgian dark chocolate truffle cake with smooth ganache.', image: localImages.resBakery },
      { id: 'bk-3', name: 'Black Forest Cake', price: 429, rating: 4.8, isVeg: true, restaurant: 'Sweet Chariot', description: 'Chocolate sponge with whipped cream, sour cherries and dark chocolate curls.', image: localImages.resBakery },
      { id: 'bk-4', name: 'White Forest Cake', price: 439, rating: 4.7, isVeg: true, restaurant: 'Baker Street', description: 'Vanilla sponge layered with white chocolate shavings and fresh cherries.', image: localImages.resBakery },
      { id: 'bk-5', name: 'Red Velvet Cake', price: 499, rating: 4.9, isVeg: true, restaurant: 'Theobroma Patisserie', description: 'Vibrant crimson sponge paired with tangy cream cheese frosting.', image: localImages.resBakery },
      { id: 'bk-6', name: 'Pastries', price: 89, rating: 4.7, isVeg: true, restaurant: 'Iyengar Bakery', description: 'Individual slice of chocolate truffle or pineapple butter pastry.', image: localImages.resBakery },
      { id: 'bk-7', name: 'Donuts', price: 79, rating: 4.8, isVeg: true, restaurant: 'Mad Over Donuts', description: 'Fluffy glazed ring donut with dark chocolate ganache and rainbow sprinkles.', image: localImages.resBakery },
      { id: 'bk-8', name: 'Croissants', price: 119, rating: 4.9, isVeg: true, restaurant: 'The French Loaf', description: 'All-butter flaky French croissant with honeycomb crumb texture.', image: localImages.resBakery },
      { id: 'bk-9', name: 'Bread', price: 49, rating: 4.6, isVeg: true, restaurant: 'Artisan Bakers', description: 'Freshly baked artisanal milk loaf or whole wheat multi-cereal bread.', image: localImages.grocBaguette },
      { id: 'bk-10', name: 'Puffs', price: 39, rating: 4.7, isVeg: true, restaurant: 'Iyengar Bakery', description: 'Crisp vegetable or spiced potato puff fresh from the oven.', image: localImages.resBakery },
      { id: 'bk-11', name: 'Cookies', price: 99, rating: 4.8, isVeg: true, restaurant: 'Subway Cookies', description: 'Warm chewy cookies with gooey chocolate chips and salted butter.', image: localImages.resBakery },
      { id: 'bk-12', name: 'Muffins', price: 79, rating: 4.7, isVeg: true, restaurant: 'Cafe Coffee Day', description: 'Moist blueberry or double chocolate chip breakfast muffin.', image: localImages.resBakery }
    ]
  },
  {
    id: 'ice_cream',
    name: 'Ice Cream',
    image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=600&auto=format&fit=crop&q=80',
    tagline: 'Chilled scoops, loaded sundaes, malai kulfi sticks & royal faloodas',
    items: [
      { id: 'ic-1', name: 'Vanilla Ice Cream', price: 79, rating: 4.7, isVeg: true, restaurant: 'Corner House', description: 'Classic Madagascar vanilla bean ice cream with velvety smooth texture.', image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=600&auto=format&fit=crop&q=80' },
      { id: 'ic-2', name: 'Chocolate Ice Cream', price: 99, rating: 4.9, isVeg: true, restaurant: 'Naturals Ice Cream', description: 'Rich dark Dutch cocoa churned with whole cream and chocolate flakes.', image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=600&auto=format&fit=crop&q=80' },
      { id: 'ic-3', name: 'Strawberry Ice Cream', price: 89, rating: 4.7, isVeg: true, restaurant: 'Naturals Ice Cream', description: 'Real Mahabaleshwar strawberry pulp churned with fresh milk.', image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=600&auto=format&fit=crop&q=80' },
      { id: 'ic-4', name: 'Butterscotch Ice Cream', price: 99, rating: 4.8, isVeg: true, restaurant: 'Corner House', description: 'Creamy caramel base studded with crunchy golden butter praline crumbles.', image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=600&auto=format&fit=crop&q=80' },
      { id: 'ic-5', name: 'Mango Ice Cream', price: 109, rating: 4.9, isVeg: true, restaurant: 'Naturals Ice Cream', description: 'Seasonal Ratnagiri Alphonso mango chunks in pure cream.', image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=600&auto=format&fit=crop&q=80' },
      { id: 'ic-6', name: 'Kulfi', price: 79, rating: 4.8, isVeg: true, restaurant: 'Parsi Dairy Farm', description: 'Traditional slow-reduced malai kulfi on a wooden stick with pistachios.', image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=600&auto=format&fit=crop&q=80' },
      { id: 'ic-7', name: 'Ice Cream Sundae', price: 169, rating: 4.9, isVeg: true, restaurant: 'Corner House', description: 'Death by Chocolate sundae with cake, two scoops, hot fudge and nuts.', image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=600&auto=format&fit=crop&q=80' },
      { id: 'ic-8', name: 'Ice Cream Cone', price: 89, rating: 4.7, isVeg: true, restaurant: 'Baskin Robbins', description: 'Crispy waffle cone filled with your favorite double scoop choice.', image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=600&auto=format&fit=crop&q=80' },
      { id: 'ic-9', name: 'Ice Cream Tub', price: 299, rating: 4.8, isVeg: true, restaurant: 'Naturals Ice Cream', description: '500ml family party tub of pure handcrafted natural fruit ice cream.', image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=600&auto=format&fit=crop&q=80' },
      { id: 'ic-10', name: 'Falooda', price: 149, rating: 4.9, isVeg: true, restaurant: 'Shiv Sagar Falooda', description: 'Rose syrup, vermicelli, sabja seeds, chilled milk and two scoops of ice cream.', image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=600&auto=format&fit=crop&q=80' }
    ]
  },
  {
    id: 'beverages',
    name: 'Beverages',
    image: localImages.catCoffee,
    tagline: 'Frothy filter coffee, steaming masala chai, iced teas & fresh fruit coolers',
    items: [
      { id: 'bev-1', name: 'Tea', price: 30, rating: 4.8, isVeg: true, restaurant: 'Chai Point', description: 'Authentic Indian milk tea brewed with crushed ginger and cardamom.', image: localImages.catCoffee },
      { id: 'bev-2', name: 'Coffee', price: 40, rating: 4.8, isVeg: true, restaurant: 'Cafe Coffee Day', description: 'Freshly brewed aromatic coffee with steamed foamed milk.', image: localImages.catCoffee },
      { id: 'bev-3', name: 'Black Tea', price: 25, rating: 4.6, isVeg: true, restaurant: 'Chai Point', description: 'Clear Darjeeling first flush black tea with delicate muscatel flavor.', image: localImages.catCoffee },
      { id: 'bev-4', name: 'Green Tea', price: 35, rating: 4.7, isVeg: true, restaurant: 'Chai Point', description: 'Antioxidant rich steamed green tea leaves with a hint of honey.', image: localImages.catCoffee },
      { id: 'bev-5', name: 'Filter Coffee', price: 35, rating: 4.9, isVeg: true, restaurant: 'MTR 1924', description: 'South Indian brass dabara tumbler filter coffee with thick frothy foam.', image: localImages.catCoffee },
      { id: 'bev-6', name: 'Fresh Lime Juice', price: 45, rating: 4.8, isVeg: true, restaurant: 'Juice Junction', description: 'Freshly squeezed lime with chilled mint water and rock salt.', image: localImages.catCoffee },
      { id: 'bev-7', name: 'Lemon Tea', price: 30, rating: 4.7, isVeg: true, restaurant: 'Chai Point', description: 'Hot brewed tea infused with fresh lemon juice and ginger syrup.', image: localImages.catCoffee },
      { id: 'bev-8', name: 'Hot Chocolate', price: 99, rating: 4.9, isVeg: true, restaurant: 'Theobroma Patisserie', description: 'Thick, molten chocolate drink topped with mini marshmallows.', image: localImages.catCoffee },
      { id: 'bev-9', name: 'Soft Drinks', price: 40, rating: 4.5, isVeg: true, restaurant: 'Quick Mart', description: 'Chilled can of Coke, Thums Up, Sprite or Fanta.', image: localImages.catCoffee },
      { id: 'bev-10', name: 'Bottled Water', price: 20, rating: 4.8, isVeg: true, restaurant: 'Quick Mart', description: 'Packaged 1L purified mineral drinking water.', image: localImages.catCoffee }
    ]
  },
  {
    id: 'shakes_smoothies',
    name: 'Shakes & Smoothies',
    image: 'https://images.unsplash.com/photo-1577805947697-89e18249d767?w=600&auto=format&fit=crop&q=80',
    tagline: 'Thick creamy milkshakes, Oreo blends, fruit smoothies & whey protein power',
    items: [
      { id: 'sh-1', name: 'Chocolate Milkshake', price: 129, rating: 4.8, isVeg: true, restaurant: 'Keventers', description: 'Classic thick shake blended with Belgian chocolate syrup and vanilla ice cream.', image: 'https://images.unsplash.com/photo-1577805947697-89e18249d767?w=600&auto=format&fit=crop&q=80' },
      { id: 'sh-2', name: 'Vanilla Milkshake', price: 119, rating: 4.7, isVeg: true, restaurant: 'Keventers', description: 'Classic malted vanilla shake served in vintage glass bottle.', image: 'https://images.unsplash.com/photo-1577805947697-89e18249d767?w=600&auto=format&fit=crop&q=80' },
      { id: 'sh-3', name: 'Strawberry Milkshake', price: 129, rating: 4.8, isVeg: true, restaurant: 'Makers of Milkshakes', description: 'Creamy shake blended with real strawberry chunks and ice cream.', image: 'https://images.unsplash.com/photo-1577805947697-89e18249d767?w=600&auto=format&fit=crop&q=80' },
      { id: 'sh-4', name: 'Oreo Milkshake', price: 149, rating: 4.9, isVeg: true, restaurant: 'The ThickShake Factory', description: 'Crushed Oreo cookies blended with chocolate fudge and vanilla scoop.', image: 'https://images.unsplash.com/photo-1577805947697-89e18249d767?w=600&auto=format&fit=crop&q=80' },
      { id: 'sh-5', name: 'Mango Milkshake', price: 139, rating: 4.9, isVeg: true, restaurant: 'Makers of Milkshakes', description: 'Alphonso mango pulp pureed with chilled milk and a scoop of mango ice cream.', image: 'https://images.unsplash.com/photo-1577805947697-89e18249d767?w=600&auto=format&fit=crop&q=80' },
      { id: 'sh-6', name: 'Banana Smoothie', price: 129, rating: 4.7, isVeg: true, restaurant: 'Juice Junction', description: 'Ripe bananas blended with Greek yogurt, honey and cinnamon powder.', image: 'https://images.unsplash.com/photo-1577805947697-89e18249d767?w=600&auto=format&fit=crop&q=80' },
      { id: 'sh-7', name: 'Strawberry Smoothie', price: 139, rating: 4.8, isVeg: true, restaurant: 'Fit Food Co', description: 'Fresh strawberries, almond milk and chia seeds blended smooth.', image: 'https://images.unsplash.com/photo-1577805947697-89e18249d767?w=600&auto=format&fit=crop&q=80' },
      { id: 'sh-8', name: 'Mango Smoothie', price: 139, rating: 4.8, isVeg: true, restaurant: 'The Green Bowl', description: 'Tropical mango smoothie with coconut water, yogurt and flaxseed.', image: 'https://images.unsplash.com/photo-1577805947697-89e18249d767?w=600&auto=format&fit=crop&q=80' },
      { id: 'sh-9', name: 'Fruit Smoothie', price: 149, rating: 4.8, isVeg: true, restaurant: 'Fit Food Co', description: 'Antioxidant mix of berries, bananas, orange juice and honey.', image: 'https://images.unsplash.com/photo-1577805947697-89e18249d767?w=600&auto=format&fit=crop&q=80' },
      { id: 'sh-10', name: 'Thick Shake', price: 169, rating: 4.9, isVeg: true, restaurant: 'The ThickShake Factory', description: 'Ultra-dense spoonable shake loaded with brownie crumbles and caramel.', image: 'https://images.unsplash.com/photo-1577805947697-89e18249d767?w=600&auto=format&fit=crop&q=80' }
    ]
  },
  {
    id: 'sweets',
    name: 'Sweets',
    image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600&auto=format&fit=crop&q=80',
    tagline: 'Desi ghee Mysore pak, silver leaf kaju katlis, hot jalebis & royal laddus',
    items: [
      { id: 'sw-1', name: 'Laddu', price: 99, rating: 4.8, isVeg: true, restaurant: 'Tirupati Sweets', description: 'Boondi laddu made in pure cow ghee with cashews, raisins and cardamom.', image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600&auto=format&fit=crop&q=80' },
      { id: 'sw-2', name: 'Jangiri', price: 89, rating: 4.7, isVeg: true, restaurant: 'Grand Sweets', description: 'Intricately swirled urad dal dessert soaked in saffron infused sugar syrup.', image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600&auto=format&fit=crop&q=80' },
      { id: 'sw-3', name: 'Mysore Pak', price: 129, rating: 4.9, isVeg: true, restaurant: 'Sri Krishna Sweets', description: 'Melt-in-your-mouth Mysore pak made with roasted gram flour and pure desi ghee.', image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600&auto=format&fit=crop&q=80' },
      { id: 'sw-4', name: 'Gulab Jamun', price: 79, rating: 4.9, isVeg: true, restaurant: 'Haldirams Sweets', description: 'Four large hot gulab jamuns steeped in fragrant rose petal syrup.', image: localImages.catDessert },
      { id: 'sw-5', name: 'Jalebi', price: 69, rating: 4.8, isVeg: true, restaurant: 'Old Famous Jalebi Wala', description: 'Crispy spiral pretzel sweets fried in desi ghee and dipped in hot saffron syrup.', image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600&auto=format&fit=crop&q=80' },
      { id: 'sw-6', name: 'Kaju Katli', price: 199, rating: 4.9, isVeg: true, restaurant: 'Haldirams Sweets', description: 'Diamond cut premium cashew fudge decorated with pure edible silver vark.', image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600&auto=format&fit=crop&q=80' },
      { id: 'sw-7', name: 'Rasgulla', price: 79, rating: 4.8, isVeg: true, restaurant: 'K.C. Das Sweets', description: 'Spongy snow-white chenna balls floating in light cardamom sugar syrup.', image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600&auto=format&fit=crop&q=80' },
      { id: 'sw-8', name: 'Halwa', price: 119, rating: 4.8, isVeg: true, restaurant: 'Tirunelveli Halwa Mess', description: 'Famous dark wheat halwa simmering with clarified butter and crunchy cashews.', image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600&auto=format&fit=crop&q=80' },
      { id: 'sw-9', name: 'Peda', price: 89, rating: 4.7, isVeg: true, restaurant: 'Mathura Peda Store', description: 'Caramelized reduced milk mawa discs with pistachios and nutmeg aroma.', image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600&auto=format&fit=crop&q=80' },
      { id: 'sw-10', name: 'Soan Papdi', price: 89, rating: 4.6, isVeg: true, restaurant: 'Haldirams Sweets', description: 'Crisp, flaky and fibrous dessert that melts like cotton in the mouth.', image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600&auto=format&fit=crop&q=80' }
    ]
  },
  {
    id: 'continental',
    name: 'Continental',
    image: localImages.heroPasta,
    tagline: 'Gourmet steaks, butter herb grilled chicken, mashed potatoes & baked casseroles',
    items: [
      { id: 'cnt-1', name: 'Grilled Chicken', price: 299, rating: 4.8, isVeg: false, restaurant: 'The Grill House', description: 'Tender chicken breast with rosemary jus, buttered green beans and mash.', image: localImages.heroPasta },
      { id: 'cnt-2', name: 'Grilled Fish', price: 349, rating: 4.9, isVeg: false, restaurant: 'The Grill House', description: 'Pan-seared Basa fillet with lemon caper butter sauce and roasted veggies.', image: localImages.dineSeafood },
      { id: 'cnt-3', name: 'Steak', price: 429, rating: 4.9, isVeg: false, restaurant: 'Smoky Bar & Bistro', description: 'Prime tenderloin steak cooked medium rare with creamy black peppercorn sauce.', image: localImages.heroBurger },
      { id: 'cnt-4', name: 'Mashed Potato', price: 129, rating: 4.7, isVeg: true, restaurant: 'The Bistro', description: 'Silky smooth whipped Idaho potatoes with garlic herb butter and cream.', image: localImages.heroPasta },
      { id: 'cnt-5', name: 'Roasted Vegetables', price: 149, rating: 4.6, isVeg: true, restaurant: 'The Green Bowl', description: 'Oven roasted zucchini, baby carrots, bell peppers and asparagus with thyme.', image: localImages.grocBroccoli },
      { id: 'cnt-6', name: 'Continental Meals', price: 349, rating: 4.8, isVeg: false, restaurant: 'The Bistro', description: 'Platter of roast chicken, herb garlic rice, sautÃ©ed greens and mushroom jus.', image: localImages.heroPasta },
      { id: 'cnt-7', name: 'Baked Dishes', price: 249, rating: 4.8, isVeg: true, restaurant: 'Trattoria Bella', description: 'Creamy au gratin with corn, broccoli, penne pasta and melted parmesan crust.', image: localImages.heroPasta },
      { id: 'cnt-8', name: 'Creamy Soups', price: 139, rating: 4.7, isVeg: true, restaurant: 'The Soup Spoon', description: 'Velvety roasted cream of wild mushroom soup served with warm garlic croutons.', image: localImages.heroPasta }
    ]
  },
  {
    id: 'italian',
    name: 'Italian',
    image: localImages.heroPasta,
    tagline: 'Handmade pastas, slow-simmered bolognese, creamy alfredo & artisan risotto',
    items: [
      { id: 'it-1', name: 'Pasta', price: 249, rating: 4.8, isVeg: true, restaurant: 'Trattoria Bella', description: 'Al dente penne pasta tossed in fiery arrabbiata tomato sauce with parmesan.', image: localImages.heroPasta },
      { id: 'it-2', name: 'White Sauce Pasta', price: 269, rating: 4.9, isVeg: true, restaurant: 'Little Italy', description: 'Penne in rich creamy bechamel sauce with sautÃ©ed mushrooms and sweet corn.', image: localImages.catPasta },
      { id: 'it-3', name: 'Red Sauce Pasta', price: 249, rating: 4.7, isVeg: true, restaurant: 'Trattoria Bella', description: 'Spaghetti in San Marzano plum tomato sauce with fresh basil and olive oil.', image: localImages.heroPasta },
      { id: 'it-4', name: 'Alfredo Pasta', price: 289, rating: 4.9, isVeg: false, restaurant: 'Little Italy', description: 'Fettuccine pasta in decadent heavy cream, butter and parmesan with grilled chicken.', image: localImages.catPasta },
      { id: 'it-5', name: 'Lasagna', price: 319, rating: 4.9, isVeg: false, restaurant: 'Trattoria Bella', description: 'Layered sheet pasta with minced chicken ragÃ¹, bÃ©chamel and bubbling mozzarella.', image: localImages.heroPasta },
      { id: 'it-6', name: 'Ravioli', price: 299, rating: 4.8, isVeg: true, restaurant: 'Tuscany Garden', description: 'Handmade pasta pillows stuffed with ricotta and spinach in sage butter sauce.', image: localImages.catPasta },
      { id: 'it-7', name: 'Garlic Bread', price: 129, rating: 4.8, isVeg: true, restaurant: 'Trattoria Bella', description: 'Crunchy artisan loaf with roasted garlic herb butter and cheese pull.', image: localImages.grocBaguette },
      { id: 'it-8', name: 'Risotto', price: 329, rating: 4.8, isVeg: true, restaurant: 'Tuscany Garden', description: 'Creamy arborio rice slow cooked with porcini broth, white wine and parmesan.', image: localImages.heroPasta }
    ]
  },
  {
    id: 'mexican',
    name: 'Mexican',
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&auto=format&fit=crop&q=80',
    tagline: 'Crunchy tacos, stuffed burritos, melted quesadillas & zesty guacamole',
    items: [
      { id: 'mx-1', name: 'Tacos', price: 169, rating: 4.8, isVeg: false, restaurant: 'Taco Bell Express', description: 'Trio of crispy corn taco shells filled with seasoned beef/chicken, lettuce and cheese.', image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&auto=format&fit=crop&q=80' },
      { id: 'mx-2', name: 'Burritos', price: 219, rating: 4.9, isVeg: false, restaurant: 'California Burrito', description: 'Giant flour tortilla stuffed with cilantro lime rice, pinto beans, salsa and meat.', image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&auto=format&fit=crop&q=80' },
      { id: 'mx-3', name: 'Quesadillas', price: 189, rating: 4.8, isVeg: true, restaurant: 'Taco Hub', description: 'Toasted flour tortilla folded over melted Monterey Jack cheese and fajita peppers.', image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&auto=format&fit=crop&q=80' },
      { id: 'mx-4', name: 'Nachos', price: 159, rating: 4.8, isVeg: true, restaurant: 'California Burrito', description: 'Loaded corn tortilla chips with warm queso, black beans, pico de gallo and sour cream.', image: localImages.heroFries },
      { id: 'mx-5', name: 'Mexican Rice', price: 169, rating: 4.7, isVeg: true, restaurant: 'Taco Hub', description: 'Fragrant long grain rice cooked with tomatoes, jalapeÃ±os, cumin and corn.', image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&auto=format&fit=crop&q=80' },
      { id: 'mx-6', name: 'Enchiladas', price: 249, rating: 4.8, isVeg: false, restaurant: 'Cantina Mexicana', description: 'Corn tortillas rolled around shredded chicken, baked in red enchilada sauce.', image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&auto=format&fit=crop&q=80' },
      { id: 'mx-7', name: 'Fajitas', price: 279, rating: 4.9, isVeg: false, restaurant: 'Cantina Mexicana', description: 'Sizzling skillet of sliced chicken/steak with grilled onions, peppers and warm tortillas.', image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&auto=format&fit=crop&q=80' }
    ]
  },
  {
    id: 'japanese',
    name: 'Japanese',
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&auto=format&fit=crop&q=80',
    tagline: 'Artisan sushi rolls, rich ramen broth bowls, crispy tempura & bento boxes',
    items: [
      { id: 'jp-1', name: 'Sushi', price: 349, rating: 4.9, isVeg: false, restaurant: 'Tokyo Izakaya', description: 'Eight pieces of salmon and avocado maki rolls with pickled ginger and wasabi.', image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&auto=format&fit=crop&q=80' },
      { id: 'jp-2', name: 'Ramen', price: 329, rating: 4.9, isVeg: false, restaurant: 'Ramen Ya', description: 'Rich 12-hour tonkotsu or miso broth with ramen noodles, soft boiled egg and nori.', image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&auto=format&fit=crop&q=80' },
      { id: 'jp-3', name: 'Tempura', price: 289, rating: 4.8, isVeg: false, restaurant: 'Tokyo Izakaya', description: 'Light and airy batter fried prawns and seasonal vegetables with tentsuyu dip.', image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&auto=format&fit=crop&q=80' },
      { id: 'jp-4', name: 'Udon Noodles', price: 299, rating: 4.7, isVeg: false, restaurant: 'Ramen Ya', description: 'Thick chewy wheat udon noodles in dashi broth with tempura flakes and scallions.', image: localImages.dishNoodles },
      { id: 'jp-5', name: 'Bento Box', price: 399, rating: 4.9, isVeg: false, restaurant: 'Tokyo Izakaya', description: 'Complete lunch box with chicken teriyaki, steamed rice, gyoza, salad and miso soup.', image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&auto=format&fit=crop&q=80' },
      { id: 'jp-6', name: 'Teriyaki Chicken', price: 279, rating: 4.8, isVeg: false, restaurant: 'Bento Express', description: 'Grilled chicken glazed with sweet savory mirin teriyaki glaze with sesame seeds.', image: localImages.dishWings }
    ]
  },
  {
    id: 'korean',
    name: 'Korean',
    image: 'https://images.unsplash.com/photo-1553163147-622ab57be1c7?w=600&auto=format&fit=crop&q=80',
    tagline: 'Crispy double-fried Korean chicken, sizzling bibimbap, spicy tteokbokki & BBQ',
    items: [
      { id: 'kr-1', name: 'Korean Fried Chicken', price: 299, rating: 4.9, isVeg: false, restaurant: 'K-Town Chicken', description: 'Ultra-crunchy double fried chicken tossed in sweet spicy gochujang glaze.', image: 'https://images.unsplash.com/photo-1553163147-622ab57be1c7?w=600&auto=format&fit=crop&q=80' },
      { id: 'kr-2', name: 'Korean Noodles', price: 249, rating: 4.8, isVeg: false, restaurant: 'Seoul Street Food', description: 'Spicy Shin Ramyun style noodles with egg, kimchi and spring onions.', image: localImages.dishNoodles },
      { id: 'kr-3', name: 'Kimchi Rice', price: 219, rating: 4.8, isVeg: true, restaurant: 'K-Town Chicken', description: 'Wok tossed rice with aged spicy kimchi, sesame oil and topped with fried egg.', image: 'https://images.unsplash.com/photo-1553163147-622ab57be1c7?w=600&auto=format&fit=crop&q=80' },
      { id: 'kr-4', name: 'Bibimbap', price: 289, rating: 4.9, isVeg: false, restaurant: 'Seoul Kitchen', description: 'Warm rice bowl topped with seasoned vegetables, beef/tofu and fried egg with gochujang.', image: 'https://images.unsplash.com/photo-1553163147-622ab57be1c7?w=600&auto=format&fit=crop&q=80' },
      { id: 'kr-5', name: 'Korean BBQ', price: 399, rating: 4.9, isVeg: false, restaurant: 'Seoul BBQ House', description: 'Marinated beef bulgogi or pork belly strips with lettuce wraps and ssamjang.', image: 'https://images.unsplash.com/photo-1553163147-622ab57be1c7?w=600&auto=format&fit=crop&q=80' },
      { id: 'kr-6', name: 'Tteokbokki', price: 229, rating: 4.7, isVeg: true, restaurant: 'Seoul Street Food', description: 'Chewy cylinder rice cakes and fish cakes simmered in sweet spicy red chilli sauce.', image: 'https://images.unsplash.com/photo-1553163147-622ab57be1c7?w=600&auto=format&fit=crop&q=80' }
    ]
  },
  {
    id: 'arabian',
    name: 'Arabian',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80',
    tagline: 'Smoky charcoal mandi, juicy rotisserie shawarma, tender kabsa & creamy hummus',
    items: [
      { id: 'ar-1', name: 'Chicken Shawarma', price: 149, rating: 4.9, isVeg: false, restaurant: 'Al Taza Shawarma', description: 'Thinly sliced spit-roasted chicken rolled in rumali roti with garlic toum and pickles.', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80' },
      { id: 'ar-2', name: 'Beef Shawarma', price: 169, rating: 4.8, isVeg: false, restaurant: 'Al Taza Shawarma', description: 'Juicy spiced beef strips with tahini sauce and sumac onions in pita bread.', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80' },
      { id: 'ar-3', name: 'Chicken Mandi', price: 319, rating: 4.9, isVeg: false, restaurant: 'Bait Al Mandi', description: 'Traditional Yemeni smoked rice cooked over pit with tender fall-off-the-bone chicken.', image: localImages.catBiryani },
      { id: 'ar-4', name: 'Mutton Mandi', price: 429, rating: 4.9, isVeg: false, restaurant: 'Bait Al Mandi', description: 'Slow cooked tender lamb shank over aromatic long grain spiced mandi rice.', image: localImages.resBiryani },
      { id: 'ar-5', name: 'Chicken Kabsa', price: 299, rating: 4.8, isVeg: false, restaurant: 'Arabian Nights', description: 'Saudi national dish of fragrant tomato-spiced rice with roasted half chicken.', image: localImages.catBiryani },
      { id: 'ar-6', name: 'Mutton Kabsa', price: 399, rating: 4.8, isVeg: false, restaurant: 'Arabian Nights', description: 'Braised mutton simmered in black lime and cardamom scented rice.', image: localImages.resBiryani },
      { id: 'ar-7', name: 'Grilled Chicken', price: 279, rating: 4.8, isVeg: false, restaurant: 'Al-Bek Arabian', description: 'Alfaham charcoal grilled chicken with Arabian spice crust and garlic sauce.', image: localImages.dishWings },
      { id: 'ar-8', name: 'Arabian Rice', price: 199, rating: 4.7, isVeg: true, restaurant: 'Bait Al Mandi', description: 'Platter of saffron spiced fragrant rice garnished with fried onions and almonds.', image: localImages.catBiryani },
      { id: 'ar-9', name: 'Kebabs', price: 289, rating: 4.8, isVeg: false, restaurant: 'Sultanate Grill', description: 'Shish tawook skewers and minced seekh kebabs served with kuboos bread.', image: localImages.resBiryani },
      { id: 'ar-10', name: 'Hummus', price: 139, rating: 4.9, isVeg: true, restaurant: 'Arabian Nights', description: 'Silky smooth chickpea and tahini dip with extra virgin olive oil and warm pita.', image: localImages.catSalads }
    ]
  },
  {
    id: 'combos',
    name: 'Combos',
    image: localImages.heroBurger,
    tagline: 'Value feast combos for families, couples, students & budget-friendly parties',
    items: [
      { id: 'cb-1', name: 'Biryani Combo', price: 349, rating: 4.9, isVeg: false, restaurant: 'Paradise Dum Biryani', description: 'Chicken Dum Biryani + Chicken 65 (2 pcs) + Mirchi Salan + Gulab Jamun + Thums Up.', image: localImages.catBiryani },
      { id: 'cb-2', name: 'Burger Combo', price: 249, rating: 4.8, isVeg: false, restaurant: 'Burger Barn & Grill', description: 'Crispy Chicken Burger + Medium Peri Peri Fries + 300ml Cold Drink.', image: localImages.heroBurger },
      { id: 'cb-3', name: 'Pizza Combo', price: 429, rating: 4.9, isVeg: true, restaurant: 'Trattoria Bella', description: 'Medium Farmhouse Pizza + Cheesy Garlic Bread (4 pcs) + Coke Can.', image: localImages.catPizza },
      { id: 'cb-4', name: 'Fried Chicken Combo', price: 379, rating: 4.9, isVeg: false, restaurant: 'Crunchy Shack', description: '4 Pcs Crispy Fried Chicken + Fries + Coleslaw + 2 Dips + 2 Drinks.', image: localImages.dishWings },
      { id: 'cb-5', name: 'Meals Combo', price: 229, rating: 4.8, isVeg: true, restaurant: 'Saravana Bhavan', description: 'Mini Thali + Medu Vada + Gulab Jamun + Filter Coffee.', image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80' },
      { id: 'cb-6', name: 'Breakfast Combo', price: 149, rating: 4.8, isVeg: true, restaurant: 'MTR 1924', description: 'Masala Dosa + 1 Idli + 1 Medu Vada + Filter Coffee.', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80' },
      { id: 'cb-7', name: 'Family Combo', price: 899, rating: 4.9, isVeg: false, restaurant: 'Feast Mega Buckets', description: '2 Large Biryanis + 1 Tandoori Chicken + 4 Rotis + 4 Soft Drinks + 4 Gulab Jamuns.', image: localImages.catBiryani },
      { id: 'cb-8', name: 'Couple Combo', price: 499, rating: 4.9, isVeg: false, restaurant: 'The Smash Club', description: '2 Gourmet Burgers + Loaded Cheese Fries + 2 Milkshakes of choice.', image: localImages.heroBurger },
      { id: 'cb-9', name: 'Student Combo', price: 149, rating: 4.7, isVeg: true, restaurant: 'Rolls Mania', description: '1 Paneer Roll + French Fries + Soft Drink with student savings.', image: localImages.catRolls },
      { id: 'cb-10', name: 'Budget Combo', price: 99, rating: 4.6, isVeg: true, restaurant: 'Chaat Bazaar', description: 'Vada Pav + Samosa + Hot Masala Chai.', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80' }
    ]
  }
];

export default ALL_30_CATEGORIES;

