// Local Image Imports from src/assets/images
// Hero section
import heroBurger from './hero-burger.webp';
import heroGroceries from './hero-groceries.webp';
import heroDineout from './hero-dineout.webp';
import heroPasta from './hero-pasta.webp';
import heroFries from './hero-fries.webp';
import heroGroceryBag from './hero-grocery-bag.webp';

// Categories
import catBiryani from './cat-biryani.webp';
import catBurger from './cat-burger.webp';
import catPizza from './cat-pizza.webp';
import catPasta from './cat-pasta.webp';
import catRolls from './cat-rolls.webp';
import catDessert from './cat-dessert.webp';
import catSalads from './cat-salads.webp';
import catFruits from './cat-fruits.webp';
import catCoffee from './cat-coffee.webp';

// Restaurants
import resBurgerBarn from './res-burger-barn.webp';
import resTrattoria from './res-trattoria.webp';
import resBiryani from './res-biryani.webp';
import resSalads from './res-salads.webp';
import resAsian from './res-asian.webp';
import resBakery from './res-bakery.webp';

// Dishes
import dishWings from './dish-wings.webp';
import dishPizza from './dish-pizza.webp';
import dishTiramisu from './dish-tiramisu.webp';
import dishPaneer from './dish-paneer.webp';
import dishNoodles from './dish-noodles.webp';

// Groceries
import grocTomatoes from './groc-tomatoes.webp';
import grocBroccoli from './groc-broccoli.webp';
import grocBaguette from './groc-baguette.webp';
import grocApples from './groc-apples.webp';
import grocAvocados from './groc-avocados.webp';
import grocBasil from './groc-basil.webp';

// Dineout
import dineSkyline from './dine-skyline.webp';
import dineSkylineRooftop from './dine-skyline-rooftop.webp';
import dineSkylineBar from './dine-skyline-bar.webp';
import dineSkylineFood from './dine-skyline-food.webp';
import dineSeafood from './dine-seafood.webp';
import dineCourtyard from './dine-courtyard.webp';

// Outlet Modal
import outletBurgerBanner from './outlet-burger-banner.webp';
import outletMapPin from './outlet-map-pin.webp';

const rawImages = {
  // Hero
  heroBurger,
  heroGroceries,
  heroDineout,
  heroPasta,
  heroFries,
  heroGroceryBag,

  // Categories
  catBiryani,
  catBurger,
  catPizza,
  catPasta,
  catRolls,
  catDessert,
  catSalads,
  catFruits,
  catCoffee,

  // Restaurants
  resBurgerBarn,
  resTrattoria,
  resBiryani,
  resSalads,
  resAsian,
  resBakery,

  // Dishes
  dishWings,
  dishPizza,
  dishTiramisu,
  dishPaneer,
  dishNoodles,

  // Groceries
  grocTomatoes,
  grocBroccoli,
  grocBaguette,
  grocApples,
  grocAvocados,
  grocBasil,

  // Dineout
  dineSkyline,
  dineSkylineRooftop,
  dineSkylineBar,
  dineSkylineFood,
  dineSeafood,
  dineCourtyard,

  // App Promo
  appPromoOrange: '/app-promo-orange.webp',

  // Outlet Modal
  outletBurgerBanner,
  outletMapPin,
};

export const defaultFoodImage = catBiryani;

export const localImages = new Proxy(rawImages, {
  get(target, prop) {
    if (typeof prop === 'string' && prop in target) {
      return target[prop];
    }
    return defaultFoodImage;
  }
});

export default localImages;

