// Local Image Imports from src/assets/images
// Hero section
import heroBurger from './hero-burger.jpg';
import heroGroceries from './hero-groceries.jpg';
import heroDineout from './hero-dineout.jpg';
import heroPasta from './hero-pasta.jpg';
import heroFries from './hero-fries.jpg';
import heroGroceryBag from './hero-grocery-bag.jpg';

// Categories
import catBiryani from './cat-biryani.jpg';
import catBurger from './cat-burger.jpg';
import catPizza from './cat-pizza.jpg';
import catPasta from './cat-pasta.jpg';
import catRolls from './cat-rolls.jpg';
import catDessert from './cat-dessert.jpg';
import catSalads from './cat-salads.jpg';
import catFruits from './cat-fruits.jpg';
import catCoffee from './cat-coffee.jpg';

// Restaurants
import resBurgerBarn from './res-burger-barn.jpg';
import resTrattoria from './res-trattoria.jpg';
import resBiryani from './res-biryani.jpg';
import resSalads from './res-salads.jpg';
import resAsian from './res-asian.jpg';
import resBakery from './res-bakery.jpg';

// Dishes
import dishWings from './dish-wings.jpg';
import dishPizza from './dish-pizza.jpg';
import dishTiramisu from './dish-tiramisu.jpg';
import dishPaneer from './dish-paneer.jpg';
import dishNoodles from './dish-noodles.jpg';

// Groceries
import grocTomatoes from './groc-tomatoes.jpg';
import grocBroccoli from './groc-broccoli.jpg';
import grocBaguette from './groc-baguette.jpg';
import grocApples from './groc-apples.jpg';
import grocAvocados from './groc-avocados.jpg';
import grocBasil from './groc-basil.jpg';

// Dineout
import dineSkyline from './dine-skyline.jpg';
import dineSkylineRooftop from './dine-skyline-rooftop.jpg';
import dineSkylineBar from './dine-skyline-bar.jpg';
import dineSkylineFood from './dine-skyline-food.jpg';
import dineSeafood from './dine-seafood.jpg';
import dineCourtyard from './dine-courtyard.jpg';

// Outlet Modal
import outletBurgerBanner from './outlet-burger-banner.jpg';
import outletMapPin from './outlet-map-pin.jpg';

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
  appPromoOrange: '/app-promo-orange.jpg',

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

