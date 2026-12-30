export const INITIAL_SETTINGS = {
  id: 1,
  restaurant_name: 'IRAA Restaurant',
  tagline: 'Experience Great Food, Wonderful Moments and Unforgettable Flavours.',
  address: 'Survey 63/A, Plot 5, Srinivasa Colony, Himayatnagar, Hyderabad, Telangana',
  phones: ['+91 81218 34111', '+91 63000 10094'],
  whatsapp_number: '+918121834111',
  email: 'contact@iraarestaurant.in',
  opening_hours: {
    monday: '12:00 PM – 11:30 PM',
    tuesday: '12:00 PM – 11:30 PM',
    wednesday: '12:00 PM – 11:30 PM',
    thursday: '12:00 PM – 11:30 PM',
    friday: '12:00 PM – 12:30 AM',
    saturday: '12:00 PM – 12:30 AM',
    sunday: '12:00 PM – 12:30 AM',
  },
  cost_for_two: 1000,
  cuisines: ['North Indian', 'South Indian', 'Continental', 'Mughlai', 'Arabian'],
  logo_url: '',
  hero_image_url: '/images/placeholders/exterior.jpg',
  hero_is_placeholder: true,
  instagram_url: 'https://www.instagram.com/',
  google_maps_link: 'https://maps.google.com/?q=Survey+63/A+Plot+5+Srinivasa+Colony+Himayatnagar+Hyderabad',
  cod_enabled: true,
  upi_id: '',
  upi_merchant_name: 'IRAA Restaurant',
  upi_qr_image_url: '',
  tax_percent: 5,
  delivery_fee: 40,
  free_delivery_above: 599,
  reservation_slots: [
    { slot: '12:30 PM', max_tables: 8, enabled: true },
    { slot: '01:30 PM', max_tables: 8, enabled: true },
    { slot: '02:30 PM', max_tables: 8, enabled: true },
    { slot: '07:00 PM', max_tables: 10, enabled: true },
    { slot: '08:00 PM', max_tables: 10, enabled: true },
    { slot: '09:00 PM', max_tables: 10, enabled: true },
    { slot: '10:00 PM', max_tables: 8, enabled: true },
    { slot: '11:00 PM', max_tables: 6, enabled: true },
  ],
};

export const INITIAL_CATEGORIES = [
  { id: 'cat-starters', name: 'Starters', slug: 'starters', description: 'Crispy Hyderabadi, Andhra, and Indo-Chinese appetizers.', display_order: 1, is_active: true },
  { id: 'cat-soups', name: 'Soups', slug: 'soups', description: 'Comforting hot broths and classic restaurant soups.', display_order: 2, is_active: true },
  { id: 'cat-veg', name: 'Veg', slug: 'veg', description: 'Signature vegetarian starters, dry preparations, and mains.', display_order: 3, is_active: true },
  { id: 'cat-non-veg', name: 'Non-Veg', slug: 'non-veg', description: 'Specialty chicken, mutton, fish, and prawn delicacies.', display_order: 4, is_active: true },
  { id: 'cat-biryani', name: 'Biryani', slug: 'biryani', description: 'Slow-cooked Hyderabadi Dum and Fry Piece Biryanis.', display_order: 5, is_active: true },
  { id: 'cat-pulao', name: 'Pulao', slug: 'pulao', description: 'Aromatic regional pulaos including Chitti Muthyala Kodi Pulao.', display_order: 6, is_active: true },
  { id: 'cat-arabian-mandi', name: 'Arabian Mandi', slug: 'arabian-mandi', description: 'Traditional smoked Arabian rice platters with tender meats.', display_order: 7, is_active: true },
  { id: 'cat-indian-cuisine', name: 'Indian Cuisine', slug: 'indian-cuisine', description: 'Rich North & South Indian curries, dals, and breads.', display_order: 8, is_active: true },
  { id: 'cat-chinese', name: 'Chinese', slug: 'chinese', description: 'Wok-tossed fried rice, noodles, and Manchurian classics.', display_order: 9, is_active: true },
  { id: 'cat-tandoori', name: 'Tandoori', slug: 'tandoori', description: 'Charcoal-grilled kebabs and tikkas from the clay oven.', display_order: 10, is_active: true },
  { id: 'cat-desserts', name: 'Desserts', slug: 'desserts', description: 'Traditional Hyderabadi and Indian sweet indulgences.', display_order: 11, is_active: true },
  { id: 'cat-beverages', name: 'Beverages', slug: 'beverages', description: 'Refreshing mocktails, lassis, and chilled coolers.', display_order: 12, is_active: true },
];

export const INITIAL_MENU_ITEMS = [
  // BIRYANI
  { id: 'item-1', category_id: 'cat-biryani', name: 'Chicken Dum Biryani', description: 'Aromatic basmati rice layered with marinated chicken, saffron, fried onions, and Hyderabadi spices.', price: 269, dietary_type: 'non_veg', image_url: '/images/menu/chicken-dum-biryani.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: true, spice_level: 'medium', price_verified: false },
  { id: 'item-2', category_id: 'cat-biryani', name: 'Mutton Fry Piece Biryani', description: 'Fragrant biryani rice topped with spicy pan-fried tender mutton pieces.', price: 419, dietary_type: 'non_veg', image_url: '/images/menu/mutton-fry-biryani.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: false, spice_level: 'spicy', price_verified: false },
  { id: 'item-3', category_id: 'cat-biryani', name: 'Veg Biryani', description: 'Seasonal vegetables and fragrant basmati rice cooked on dum with whole spices.', price: 319, dietary_type: 'veg', image_url: '/images/menu/veg-biryani.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'mild', price_verified: false },
  { id: 'item-4', category_id: 'cat-biryani', name: 'IRAA Special Chicken Biryani', description: 'House signature boneless chicken biryani finished with roasted cashews and special spice blend.', price: 399, dietary_type: 'non_veg', image_url: '/images/menu/chicken-dum-biryani.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: true, spice_level: 'medium', price_verified: false },
  { id: 'item-5', category_id: 'cat-biryani', name: 'Paneer Biryani', description: 'Soft paneer cubes cooked in spiced masala and layered with long-grain basmati rice.', price: 310, dietary_type: 'veg', image_url: '/images/menu/veg-biryani.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'medium', price_verified: false },
  { id: 'item-6', category_id: 'cat-biryani', name: 'Mushroom Biryani', description: 'Button mushrooms tossed in Hyderabadi dum masala with aromatic rice.', price: 320, dietary_type: 'veg', image_url: '/images/menu/mushroom-biryani.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'medium', price_verified: false },

  // PULAO
  { id: 'item-7', category_id: 'cat-pulao', name: 'Chitti Muthyala Kodi Pulao', description: 'Traditional Telugu-style short-grain rice pulao cooked with spiced chicken.', price: 350, dietary_type: 'non_veg', image_url: '/images/menu/pulao.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: false, spice_level: 'spicy', price_verified: false },
  { id: 'item-8', category_id: 'cat-pulao', name: 'Raju Gari Kodi Pulao', description: 'Spicy coastal-inspired chicken pulao infused with green chillies and fresh coriander.', price: 369, dietary_type: 'non_veg', image_url: '/images/menu/pulao.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'spicy', price_verified: false },
  { id: 'item-9', category_id: 'cat-pulao', name: 'Jeera Rice', description: 'Fragrant basmati rice tempered with roasted cumin seeds and ghee.', price: 180, dietary_type: 'veg', image_url: '/images/menu/jeera-rice.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'mild', price_verified: false },

  // ARABIAN MANDI
  { id: 'item-10', category_id: 'cat-arabian-mandi', name: 'Chicken Fry Mandi', description: 'Spiced golden-fried chicken served over fragrant smoked Arabian Mandi rice.', price: 389, dietary_type: 'non_veg', image_url: '/images/menu/chicken-mandi.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: false, spice_level: 'medium', price_verified: false },
  { id: 'item-11', category_id: 'cat-arabian-mandi', name: 'Chicken Juicy Mandi', description: 'Slow-roasted succulent chicken steeped in Arabian spices over smoked mandi rice.', price: 429, dietary_type: 'non_veg', image_url: '/images/menu/chicken-mandi.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: true, spice_level: 'mild', price_verified: false },
  { id: 'item-12', category_id: 'cat-arabian-mandi', name: 'Fish Fry Mandi', description: 'Crisp spiced fish fillets plated over aromatic Arabian mandi rice.', price: 489, dietary_type: 'non_veg', image_url: '/images/menu/apollo-fish.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'medium', price_verified: false },
  { id: 'item-13', category_id: 'cat-arabian-mandi', name: 'IRAA Special Mix Mandi', description: 'Grand sharing platter combining chicken, mutton, and signature meats over fragrant mandi rice.', price: 1259, dietary_type: 'non_veg', image_url: '/images/menu/chicken-mandi.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: true, spice_level: 'medium', price_verified: false },
  { id: 'item-14', category_id: 'cat-arabian-mandi', name: 'Chicken 65 Mandi', description: 'Hyderabadi Chicken 65 paired with mildly spiced Arabian mandi rice.', price: 389, dietary_type: 'non_veg', image_url: '/images/menu/chicken-65.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'spicy', price_verified: false },
  { id: 'item-15', category_id: 'cat-arabian-mandi', name: 'Tandoori Chicken Mandi', description: 'Charcoal-roasted tandoori chicken served atop smoky mandi rice.', price: 449, dietary_type: 'non_veg', image_url: '/images/menu/tandoori-chicken.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'medium', price_verified: false },
  { id: 'item-16', category_id: 'cat-arabian-mandi', name: 'Paneer Kurkure Mandi', description: 'Crunchy spiced paneer served over aromatic vegetarian mandi rice.', price: 379, dietary_type: 'veg', image_url: '/images/menu/paneer-tikka.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'medium', price_verified: false },

  // STARTERS
  { id: 'item-17', category_id: 'cat-starters', name: 'Chicken 65', description: 'Classic crispy deep-fried chicken tossed with curry leaves, garlic, and red chillies.', price: 389, dietary_type: 'non_veg', image_url: '/images/menu/chicken-65.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: false, spice_level: 'spicy', price_verified: false },
  { id: 'item-18', category_id: 'cat-starters', name: 'Apollo Fish', description: 'Boneless fish strips tempered with garlic, curry leaves, and tangy Hyderabadi spices.', price: 409, dietary_type: 'non_veg', image_url: '/images/menu/apollo-fish.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: true, spice_level: 'spicy', price_verified: false },
  { id: 'item-19', category_id: 'cat-starters', name: 'Chicken Majestic', description: 'Thin chicken strips coated in a creamy spiced buttermilk and curry-leaf reduction.', price: 389, dietary_type: 'non_veg', image_url: '/images/menu/chicken-65.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: false, spice_level: 'medium', price_verified: false },
  { id: 'item-20', category_id: 'cat-starters', name: 'Crispy Corn', description: 'Golden fried sweet corn kernels tossed with bell peppers, spring onions, and cracked pepper.', price: 329, dietary_type: 'veg', image_url: '/images/menu/crispy-corn.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: false, spice_level: 'mild', price_verified: false },
  { id: 'item-21', category_id: 'cat-starters', name: 'Paneer Majestic', description: 'Crispy paneer strips tossed in spiced Hyderabadi yogurt-garlic glaze.', price: 330, dietary_type: 'veg', image_url: '/images/menu/crispy-corn.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: false, spice_level: 'medium', price_verified: false },
  { id: 'item-22', category_id: 'cat-starters', name: 'Mushroom 65', description: 'Crisp fried mushrooms tempered with South Indian spices and curry leaves.', price: 320, dietary_type: 'veg', image_url: '/images/menu/crispy-corn.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'medium', price_verified: false },

  // SOUPS
  { id: 'item-23', category_id: 'cat-soups', name: 'Lemon Coriander Soup', description: 'Light, zesty vegetable broth infused with fresh coriander and lemon.', price: 190, dietary_type: 'veg', image_url: '/images/menu/sweet-corn-soup.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'mild', price_verified: false },
  { id: 'item-24', category_id: 'cat-soups', name: 'Cream of Tomato Soup', description: 'Velvety roasted tomato soup served with crisp croutons.', price: 190, dietary_type: 'veg', image_url: '/images/menu/tomato-soup.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'mild', price_verified: false },
  { id: 'item-25', category_id: 'cat-soups', name: 'Sweet Corn Soup', description: 'Comforting creamy sweet corn soup.', price: 190, dietary_type: 'veg', image_url: '/images/menu/sweet-corn-soup.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'mild', price_verified: false },
  { id: 'item-26', category_id: 'cat-soups', name: 'Manchow Soup', description: 'Hot and savory Indo-Chinese soup topped with crispy noodles.', price: 190, dietary_type: 'veg', image_url: '/images/menu/manchow-soup.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: false, spice_level: 'medium', price_verified: false },
  { id: 'item-27', category_id: 'cat-soups', name: 'Cream of Chicken Soup', description: 'Rich slow-simmered chicken cream soup finished with herbs.', price: 200, dietary_type: 'non_veg', image_url: '/images/menu/chicken-soup.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'mild', price_verified: false },

  // VEG
  { id: 'item-28', category_id: 'cat-veg', name: 'Paneer Butter Masala', description: 'Soft cottage cheese cubes simmered in rich tomato-cashew butter gravy.', price: 330, dietary_type: 'veg', image_url: '/images/menu/paneer-butter-masala.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: false, spice_level: 'mild', price_verified: false },
  { id: 'item-29', category_id: 'cat-veg', name: 'Veg Shanghai Rolls', description: 'Crisp golden rolls stuffed with seasoned shredded vegetables.', price: 280, dietary_type: 'veg', image_url: '/images/menu/spring-rolls.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'mild', price_verified: false },
  { id: 'item-30', category_id: 'cat-veg', name: 'French Fries', description: 'Classic crisp salted potato fries.', price: 180, dietary_type: 'veg', image_url: '/images/menu/french-fries.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'mild', price_verified: false },

  // NON-VEG
  { id: 'item-31', category_id: 'cat-non-veg', name: 'Velluli Mamsam Vepudu', description: 'Authentic Telugu garlic-roasted mutton fry cooked with crushed black pepper and curry leaves.', price: 420, dietary_type: 'non_veg', image_url: '/images/menu/mutton-rogan-josh.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: true, spice_level: 'spicy', price_verified: false },
  { id: 'item-32', category_id: 'cat-non-veg', name: 'Royyala Vepudu', description: 'Spicy pan-roasted prawns tossed with onions, curry leaves, and coastal masala.', price: 430, dietary_type: 'non_veg', image_url: '/images/menu/royyala-vepudu.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'spicy', price_verified: false },
  { id: 'item-33', category_id: 'cat-non-veg', name: 'Jeedipappu Kodi Vepudu', description: 'Chicken stir-fried with roasted cashew nuts and aromatic spices.', price: 350, dietary_type: 'non_veg', image_url: '/images/menu/chicken-65.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'medium', price_verified: false },
  { id: 'item-34', category_id: 'cat-non-veg', name: 'IRAA Special Chicken Curry', description: 'Signature slow-simmered chef special chicken gravy.', price: 420, dietary_type: 'non_veg', image_url: '/images/menu/chicken-curry.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: true, spice_level: 'medium', price_verified: false },

  // TANDOORI
  { id: 'item-35', category_id: 'cat-tandoori', name: 'Paneer Tikka', description: 'Charcoal-grilled cottage cheese marinated in spiced yogurt and hung curd.', price: 389, dietary_type: 'veg', image_url: '/images/menu/paneer-tikka.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: false, spice_level: 'medium', price_verified: false },
  { id: 'item-36', category_id: 'cat-tandoori', name: 'Chicken Tikka', description: 'Boneless chicken morsels marinated in saffron-spiced yogurt and roasted in the tandoor.', price: 419, dietary_type: 'non_veg', image_url: '/images/menu/chicken-tikka.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: false, spice_level: 'medium', price_verified: false },
  { id: 'item-37', category_id: 'cat-tandoori', name: 'Tandoori Chicken', description: 'Classic bone-in chicken marinated in traditional red masala and clay-oven roasted.', price: 399, dietary_type: 'non_veg', image_url: '/images/menu/tandoori-chicken.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: true, spice_level: 'medium', price_verified: false },
  { id: 'item-38', category_id: 'cat-tandoori', name: 'Mutton Seekh Kebab', description: 'Skewered minced mutton seasoned with fresh herbs and warm Mughlai spices.', price: 499, dietary_type: 'non_veg', image_url: '/images/menu/seekh-kebab.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'spicy', price_verified: false },
  { id: 'item-39', category_id: 'cat-tandoori', name: 'Ajwani Fish Tikka', description: 'Delicate fish chunks marinated with carom seeds and charred in the tandoor.', price: 380, dietary_type: 'non_veg', image_url: '/images/menu/apollo-fish.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'medium', price_verified: false },

  // INDIAN CUISINE
  { id: 'item-40', category_id: 'cat-indian-cuisine', name: 'Butter Chicken', description: 'Tandoor-roasted chicken simmered in velvety spiced tomato makhani gravy.', price: 389, dietary_type: 'non_veg', image_url: '/images/menu/butter-chicken.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: false, spice_level: 'mild', price_verified: false },
  { id: 'item-41', category_id: 'cat-indian-cuisine', name: 'Kadai Chicken', description: 'Chicken cooked with crushed coriander, bell peppers, and onion-tomato masala.', price: 389, dietary_type: 'non_veg', image_url: '/images/menu/kadai-chicken.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: false, spice_level: 'medium', price_verified: false },
  { id: 'item-42', category_id: 'cat-indian-cuisine', name: 'Palak Paneer', description: 'Fresh spinach puree tempered with garlic and paired with soft paneer cubes.', price: 379, dietary_type: 'veg', image_url: '/images/menu/palak-paneer.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'mild', price_verified: false },
  { id: 'item-43', category_id: 'cat-indian-cuisine', name: 'Dal Fry', description: 'Yellow lentils slow-cooked and tempered with cumin, garlic, and ghee.', price: 299, dietary_type: 'veg', image_url: '/images/menu/dal-fry.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'mild', price_verified: false },
  { id: 'item-44', category_id: 'cat-indian-cuisine', name: 'Mutton Rogan Josh', description: 'Slow-braised Kashmiri-style mutton curry rich with aromatic whole spices.', price: 469, dietary_type: 'non_veg', image_url: '/images/menu/mutton-rogan-josh.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'medium', price_verified: false },
  { id: 'item-45', category_id: 'cat-indian-cuisine', name: 'Butter Naan', description: 'Soft leavened clay-oven flatbread brushed with melted butter.', price: 60, dietary_type: 'veg', image_url: '/images/menu/butter-naan.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: false, spice_level: 'mild', price_verified: false },
  { id: 'item-46', category_id: 'cat-indian-cuisine', name: 'Tandoori Roti', description: 'Crisp whole-wheat flatbread baked in the clay tandoor.', price: 50, dietary_type: 'veg', image_url: '/images/menu/tandoori-roti.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'mild', price_verified: false },

  // CHINESE
  { id: 'item-47', category_id: 'cat-chinese', name: 'Schezwan Fried Rice', description: 'Wok-tossed rice with crunchy vegetables and fiery house Schezwan sauce.', price: 250, dietary_type: 'veg', image_url: '/images/menu/fried-rice.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'spicy', price_verified: false },
  { id: 'item-48', category_id: 'cat-chinese', name: 'Veg Hakka Noodles', description: 'Classic stir-fried noodles with julienned cabbage, carrots, and peppers.', price: 250, dietary_type: 'veg', image_url: '/images/menu/hakka-noodles.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'mild', price_verified: false },
  { id: 'item-49', category_id: 'cat-chinese', name: 'Chicken Fried Rice', description: 'Aromatic wok-tossed rice with shredded chicken, egg, and spring onions.', price: 289, dietary_type: 'non_veg', image_url: '/images/menu/chinese.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: false, spice_level: 'mild', price_verified: false },

  // DESSERTS
  { id: 'item-50', category_id: 'cat-desserts', name: 'Gulab Jamun', description: 'Warm golden khoya dumplings steeped in cardamom-rose sugar syrup.', price: 169, dietary_type: 'veg', image_url: '/images/menu/gulab-jamun-only.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: false, spice_level: 'mild', price_verified: false },
  { id: 'item-51', category_id: 'cat-desserts', name: 'Malai Rabdi', description: 'Slow-reduced thickened sweetened milk garnished with pistachios and saffron.', price: 159, dietary_type: 'veg', image_url: '/images/menu/malai-rabdi.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'mild', price_verified: false },
  { id: 'item-52', category_id: 'cat-desserts', name: 'Gulab Jamun with Vanilla Ice Cream', description: 'Warm syrup-soaked gulab jamun paired with chilled vanilla ice cream.', price: 179, dietary_type: 'veg', image_url: '/images/menu/gulab-jamun.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: true, spice_level: 'mild', price_verified: false },
  { id: 'item-53', category_id: 'cat-desserts', name: 'Apricot Delight', description: 'Signature Hyderabadi stewed apricot dessert layered with rich cream.', price: 200, dietary_type: 'veg', image_url: '/images/menu/apricot-delight.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: true, spice_level: 'mild', price_verified: false },

  // BEVERAGES
  { id: 'item-54', category_id: 'cat-beverages', name: 'Virgin Mojito', description: 'Chilled lime, fresh mint, and sparkling soda refresher.', price: 160, dietary_type: 'veg', image_url: '/images/menu/virgin-mojito.jpg', is_placeholder_image: true, is_available: true, is_popular: true, is_todays_special: false, spice_level: 'mild', price_verified: false },
  { id: 'item-55', category_id: 'cat-beverages', name: 'Mango Lassi', description: 'Thick churned yogurt blended with ripe mango pulp.', price: 150, dietary_type: 'veg', image_url: '/images/menu/mango-lassi.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'mild', price_verified: false },
  { id: 'item-56', category_id: 'cat-beverages', name: 'Rose Lassi', description: 'Cooling yogurt lassi delicately perfumed with rose syrup.', price: 150, dietary_type: 'veg', image_url: '/images/menu/rose-lassi.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'mild', price_verified: false },
  { id: 'item-57', category_id: 'cat-beverages', name: 'Kiwi Delight', description: 'Refreshing chilled kiwi cooler.', price: 170, dietary_type: 'veg', image_url: '/images/menu/beverages.jpg', is_placeholder_image: true, is_available: true, is_popular: false, is_todays_special: false, spice_level: 'mild', price_verified: false },
];

export const INITIAL_COUPONS = [
  {
    id: 'cpn-1',
    code: 'IRAA10',
    title: 'Welcome 10% Off',
    description: '10% off on orders above ₹499 (Max ₹150)',
    discount_type: 'percentage',
    discount_value: 10,
    min_order_amount: 499,
    max_discount_amount: 150,
    is_active: true,
  },
  {
    id: 'cpn-2',
    code: 'MANDIFEAST',
    title: 'Mandi Special ₹100 Off',
    description: 'Flat ₹100 off on Mandi & Family orders above ₹899',
    discount_type: 'flat',
    discount_value: 100,
    min_order_amount: 899,
    max_discount_amount: null,
    is_active: true,
  },
];

export const INITIAL_GALLERY = [
  {
    id: 'gal-1',
    title: 'Contemporary Dining Room & Lighting',
    category: 'Interior',
    image_url: '/images/placeholders/dining-area.jpg',
    caption: 'Illustrative preview reflecting warm pendant lighting and booth seating. Replace with verified IRAA photos in Admin.',
    is_placeholder: true,
    display_order: 1,
    is_featured: true,
  },
  {
    id: 'gal-2',
    title: 'Evening Ambience & Lounge',
    category: 'Exterior',
    image_url: '/images/placeholders/exterior.jpg',
    caption: 'Illustrative evening ambience preview. Owner can upload actual exterior photography via Admin Dashboard.',
    is_placeholder: true,
    display_order: 2,
    is_featured: true,
  },
  {
    id: 'gal-3',
    title: 'Family Dining Table Seating',
    category: 'Dining Area',
    image_url: '/images/placeholders/seating.jpg',
    caption: 'Spacious family & group dining atmosphere preview. Replace with verified IRAA dining room photo.',
    is_placeholder: true,
    display_order: 3,
    is_featured: true,
  },
  {
    id: 'gal-4',
    title: 'Signature Arabian Mandi Platter',
    category: 'Food Presentation',
    image_url: '/images/menu/chicken-mandi.jpg',
    caption: 'Smoked basmati rice topped with succulent spiced meats and traditional chutneys.',
    is_placeholder: true,
    display_order: 4,
    is_featured: true,
  },
  {
    id: 'gal-5',
    title: 'Hyderabadi Chicken Dum Biryani',
    category: 'Food Presentation',
    image_url: '/images/menu/chicken-dum-biryani.jpg',
    caption: 'Slow-cooked saffron dum biryani served in copper handi.',
    is_placeholder: true,
    display_order: 5,
    is_featured: true,
  },
  {
    id: 'gal-6',
    title: 'Charcoal Tandoori & Kebabs',
    category: 'Special Arrangements',
    image_url: '/images/menu/tandoori-chicken.jpg',
    caption: 'Freshly grilled tandoori starters prepared for evening dining and celebrations.',
    is_placeholder: true,
    display_order: 6,
    is_featured: true,
  },
  {
    id: 'gal-7',
    title: 'Warm Table Hospitality',
    category: 'Interior',
    image_url: '/images/placeholders/interior.jpg',
    caption: 'Illustrative table setting preview with warm wood tones.',
    is_placeholder: true,
    display_order: 7,
    is_featured: false,
  },
  {
    id: 'gal-8',
    title: 'Outdoor & Group Table Setup',
    category: 'Special Arrangements',
    image_url: '/images/placeholders/patio.jpg',
    caption: 'Illustrative group gathering seating setup.',
    is_placeholder: true,
    display_order: 8,
    is_featured: false,
  },
];

export const GUEST_HIGHLIGHTS = [
  {
    id: 'rev-1',
    guest: 'Srinivas R.',
    source: 'Dining Guest • Himayatnagar',
    rating: 5,
    dish: 'Mutton Fry Piece Biryani & Chicken Juicy Mandi',
    comment: 'Warm family atmosphere with generous portions. The Arabian Mandi and Mutton Fry Piece Biryani are consistently flavorful.',
  },
  {
    id: 'rev-2',
    guest: 'Ananya K.',
    source: 'Weekend Family Dinner',
    rating: 5,
    dish: 'Paneer Majestic & Butter Chicken',
    comment: 'Comfortable seating and attentive service. Both vegetarian starters and North Indian gravies tasted fresh and well-balanced.',
  },
  {
    id: 'rev-3',
    guest: 'Faizan M.',
    source: 'Group Celebration',
    rating: 4,
    dish: 'IRAA Special Mix Mandi & Apricot Delight',
    comment: 'Great spot for group gatherings — the Mix Mandi platter easily serves a table and the Apricot Delight ends the meal well.',
  },
];
