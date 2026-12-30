-- ============================================================================
-- IRAA RESTAURANT - INITIAL PUBLIC LISTING SEED DATA
-- ============================================================================
-- Run AFTER schema.sql in Supabase SQL Editor.
-- Note: Prices marked price_verified = false reflect initial public listing
-- references and should be verified by the restaurant owner in Admin Dashboard.
-- ============================================================================

insert into public.restaurant_settings (id)
values (1)
on conflict (id) do nothing;

-- 12 Categories matching the complete IRAA Menu
insert into public.food_categories (name, slug, description, display_order, is_active) values
  ('Starters', 'starters', 'Crispy Hyderabadi, Andhra, and Indo-Chinese appetizers.', 1, true),
  ('Soups', 'soups', 'Comforting hot broths and classic restaurant soups.', 2, true),
  ('Veg', 'veg', 'Signature vegetarian starters, dry preparations, and mains.', 3, true),
  ('Non-Veg', 'non-veg', 'Specialty chicken, mutton, fish, and prawn delicacies.', 4, true),
  ('Biryani', 'biryani', 'Slow-cooked Hyderabadi Dum and Fry Piece Biryanis.', 5, true),
  ('Pulao', 'pulao', 'Aromatic regional pulaos including Chitti Muthyala Kodi Pulao.', 6, true),
  ('Arabian Mandi', 'arabian-mandi', 'Traditional smoked Arabian rice platters with tender meats.', 7, true),
  ('Indian Cuisine', 'indian-cuisine', 'Rich North & South Indian curries, dals, and breads.', 8, true),
  ('Chinese', 'chinese', 'Wok-tossed fried rice, noodles, and Manchurian classics.', 9, true),
  ('Tandoori', 'tandoori', 'Charcoal-grilled kebabs and tikkas from the clay oven.', 10, true),
  ('Desserts', 'desserts', 'Traditional Hyderabadi and Indian sweet indulgences.', 11, true),
  ('Beverages', 'beverages', 'Refreshing mocktails, lassis, and chilled coolers.', 12, true)
on conflict (slug) do nothing;

-- Initial coupons
insert into public.coupons (code, title, description, discount_type, discount_value, min_order_amount, max_discount_amount, is_active)
values
  ('IRAA10', 'Welcome 10% Off', '10% off on orders above ₹499 (Max ₹150)', 'percentage', 10, 499, 150, true),
  ('MANDIFEAST', 'Mandi Special ₹100 Off', 'Flat ₹100 off on Mandi & Family orders above ₹899', 'flat', 100, 899, null, true)
on conflict (code) do nothing;

-- Seed menu items mapped to category slugs
with cat as (
  select id, slug from public.food_categories
)
insert into public.menu_items (
  category_id, name, description, price, dietary_type, image_url, is_placeholder_image, is_available, is_popular, is_todays_special, spice_level, price_verified
)
select
  c.id, v.name, v.description, v.price, v.dietary_type, v.image_url, true, true, v.is_popular, v.is_todays_special, v.spice_level, false
from (
  values
    -- BIRYANI
    ('biryani', 'Chicken Dum Biryani', 'Aromatic basmati rice layered with marinated chicken, saffron, fried onions, and Hyderabadi spices.', 269, 'non_veg', '/images/menu/chicken-dum-biryani.jpg', true, true, 'medium'),
    ('biryani', 'Mutton Fry Piece Biryani', 'Fragrant biryani rice topped with spicy pan-fried tender mutton pieces.', 419, 'non_veg', '/images/menu/mutton-fry-biryani.jpg', true, false, 'spicy'),
    ('biryani', 'Veg Biryani', 'Seasonal vegetables and fragrant basmati rice cooked on dum with whole spices.', 319, 'veg', '/images/menu/veg-biryani.jpg', false, false, 'mild'),
    ('biryani', 'IRAA Special Chicken Biryani', 'House signature boneless chicken biryani finished with rich cashews and special spice blend.', 399, 'non_veg', '/images/menu/chicken-dum-biryani.jpg', true, true, 'medium'),
    ('biryani', 'Paneer Biryani', 'Soft paneer cubes cooked in spiced masala and layered with long-grain basmati rice.', 310, 'veg', '/images/menu/veg-biryani.jpg', false, false, 'medium'),
    ('biryani', 'Mushroom Biryani', 'Button mushrooms tossed in Hyderabadi dum masala with aromatic rice.', 320, 'veg', '/images/menu/mushroom-biryani.jpg', false, false, 'medium'),

    -- PULAO
    ('pulao', 'Chitti Muthyala Kodi Pulao', 'Traditional Telugu-style short-grain rice pulao cooked with spiced country-style chicken.', 350, 'non_veg', '/images/menu/pulao.jpg', true, false, 'spicy'),
    ('pulao', 'Raju Gari Kodi Pulao', 'Spicy coastal-inspired chicken pulao infused with green chillies and fresh coriander.', 369, 'non_veg', '/images/menu/pulao.jpg', false, false, 'spicy'),
    ('pulao', 'Jeera Rice', 'Fragrant basmati rice tempered with roasted cumin seeds and ghee.', 180, 'veg', '/images/menu/jeera-rice.jpg', false, false, 'mild'),

    -- ARABIAN MANDI
    ('arabian-mandi', 'Chicken Fry Mandi', 'Spiced golden-fried chicken served over fragrant smoked Arabian Mandi rice with tomato salsa.', 389, 'non_veg', '/images/menu/chicken-mandi.jpg', true, false, 'medium'),
    ('arabian-mandi', 'Chicken Juicy Mandi', 'Slow-roasted succulent chicken steeped in Arabian spices over smoked mandi rice.', 429, 'non_veg', '/images/menu/chicken-mandi.jpg', true, true, 'mild'),
    ('arabian-mandi', 'Fish Fry Mandi', 'Crisp spiced fish fillets plated over aromatic Arabian mandi rice.', 489, 'non_veg', '/images/menu/apollo-fish.jpg', false, false, 'medium'),
    ('arabian-mandi', 'IRAA Special Mix Mandi', 'Grand sharing platter combining chicken, mutton, and signature meats over fragrant mandi rice.', 1259, 'non_veg', '/images/menu/chicken-mandi.jpg', true, true, 'medium'),
    ('arabian-mandi', 'Chicken 65 Mandi', 'Hyderabadi Chicken 65 paired with mildly spiced Arabian mandi rice.', 389, 'non_veg', '/images/menu/chicken-65.jpg', false, false, 'spicy'),
    ('arabian-mandi', 'Tandoori Chicken Mandi', 'Charcoal-roasted tandoori chicken served atop smoky mandi rice.', 449, 'non_veg', '/images/menu/tandoori-chicken.jpg', false, false, 'medium'),
    ('arabian-mandi', 'Paneer Kurkure Mandi', 'Crunchy spiced paneer served over aromatic vegetarian mandi rice.', 379, 'veg', '/images/menu/paneer-tikka.jpg', false, false, 'medium'),

    -- STARTERS
    ('starters', 'Chicken 65', 'Classic crispy deep-fried chicken tossed with curry leaves, garlic, and red chillies.', 389, 'non_veg', '/images/menu/chicken-65.jpg', true, false, 'spicy'),
    ('starters', 'Apollo Fish', 'Boneless fish strips tempered with garlic, curry leaves, and tangy Hyderabadi spices.', 409, 'non_veg', '/images/menu/apollo-fish.jpg', true, true, 'spicy'),
    ('starters', 'Chicken Majestic', 'Thin chicken strips coated in a creamy spiced buttermilk and curry-leaf reduction.', 389, 'non_veg', '/images/menu/chicken-65.jpg', true, false, 'medium'),
    ('starters', 'Crispy Corn', 'Golden fried sweet corn kernels tossed with bell peppers, spring onions, and cracked pepper.', 329, 'veg', '/images/menu/crispy-corn.jpg', true, false, 'mild'),
    ('starters', 'Paneer Majestic', 'Crispy paneer strips tossed in spiced Hyderabadi yogurt-garlic glaze.', 330, 'veg', '/images/menu/crispy-corn.jpg', true, false, 'medium'),
    ('starters', 'Mushroom 65', 'Crisp fried mushrooms tempered with South Indian spices and curry leaves.', 320, 'veg', '/images/menu/crispy-corn.jpg', false, false, 'medium'),

    -- SOUPS
    ('soups', 'Lemon Coriander Soup', 'Light, zesty vegetable broth infused with fresh coriander and lemon.', 190, 'veg', '/images/menu/sweet-corn-soup.jpg', false, false, 'mild'),
    ('soups', 'Cream of Tomato Soup', 'Velvety roasted tomato soup served with crisp croutons.', 190, 'veg', '/images/menu/tomato-soup.jpg', false, false, 'mild'),
    ('soups', 'Sweet Corn Soup', 'Comforting creamy sweet corn soup.', 190, 'veg', '/images/menu/sweet-corn-soup.jpg', false, false, 'mild'),
    ('soups', 'Manchow Soup', 'Hot and savory Indo-Chinese soup topped with crispy noodles.', 190, 'veg', '/images/menu/manchow-soup.jpg', true, false, 'medium'),
    ('soups', 'Cream of Chicken Soup', 'Rich slow-simmered chicken cream soup finished with herbs.', 200, 'non_veg', '/images/menu/chicken-soup.jpg', false, false, 'mild'),

    -- VEG
    ('veg', 'Paneer Butter Masala', 'Soft cottage cheese cubes simmered in rich tomato-cashew butter gravy.', 330, 'veg', '/images/menu/paneer-butter-masala.jpg', true, false, 'mild'),
    ('veg', 'Veg Shanghai Rolls', 'Crisp golden rolls stuffed with seasoned shredded vegetables.', 280, 'veg', '/images/menu/spring-rolls.jpg', false, false, 'mild'),
    ('veg', 'French Fries', 'Classic crisp salted potato fries.', 180, 'veg', '/images/menu/french-fries.jpg', false, false, 'mild'),

    -- NON-VEG
    ('non-veg', 'Velluli Mamsam Vepudu', 'Authentic Telugu garlic-roasted mutton fry cooked with crushed black pepper and curry leaves.', 420, 'non_veg', '/images/menu/mutton-rogan-josh.jpg', true, true, 'spicy'),
    ('non-veg', 'Royyala Vepudu', 'Spicy pan-roasted prawns tossed with onions, curry leaves, and coastal masala.', 430, 'non_veg', '/images/menu/royyala-vepudu.jpg', false, false, 'spicy'),
    ('non-veg', 'Jeedipappu Kodi Vepudu', 'Chicken stir-fried with roasted cashew nuts and aromatic spices.', 350, 'non_veg', '/images/menu/chicken-65.jpg', false, false, 'medium'),
    ('non-veg', 'IRAA Special Chicken Curry', 'Signature slow-simmered chef special chicken gravy.', 420, 'non_veg', '/images/menu/chicken-curry.jpg', true, true, 'medium'),

    -- TANDOORI
    ('tandoori', 'Paneer Tikka', 'Charcoal-grilled cottage cheese marinated in spiced yogurt and hung curd.', 389, 'veg', '/images/menu/paneer-tikka.jpg', true, false, 'medium'),
    ('tandoori', 'Chicken Tikka', 'Boneless chicken morsels marinated in saffron-spiced yogurt and roasted in the tandoor.', 419, 'non_veg', '/images/menu/chicken-tikka.jpg', true, false, 'medium'),
    ('tandoori', 'Tandoori Chicken', 'Classic bone-in chicken marinated in traditional red masala and clay-oven roasted.', 399, 'non_veg', '/images/menu/tandoori-chicken.jpg', true, true, 'medium'),
    ('tandoori', 'Mutton Seekh Kebab', 'Skewered minced mutton seasoned with fresh herbs and warm Mughlai spices.', 499, 'non_veg', '/images/menu/seekh-kebab.jpg', false, false, 'spicy'),
    ('tandoori', 'Ajwani Fish Tikka', 'Delicate fish chunks marinated with carom seeds and charred in the tandoor.', 380, 'non_veg', '/images/menu/apollo-fish.jpg', false, false, 'medium'),

    -- INDIAN CUISINE
    ('indian-cuisine', 'Butter Chicken', 'Tandoor-roasted chicken simmered in velvety spiced tomato makhani gravy.', 389, 'non_veg', '/images/menu/butter-chicken.jpg', true, false, 'mild'),
    ('indian-cuisine', 'Kadai Chicken', 'Chicken cooked with crushed coriander, bell peppers, and onion-tomato masala.', 389, 'non_veg', '/images/menu/kadai-chicken.jpg', true, false, 'medium'),
    ('indian-cuisine', 'Palak Paneer', 'Fresh spinach puree tempered with garlic and paired with soft paneer cubes.', 379, 'veg', '/images/menu/palak-paneer.jpg', false, false, 'mild'),
    ('indian-cuisine', 'Dal Fry', 'Yellow lentils slow-cooked and tempered with cumin, garlic, and ghee.', 299, 'veg', '/images/menu/dal-fry.jpg', false, false, 'mild'),
    ('indian-cuisine', 'Mutton Rogan Josh', 'Slow-braised Kashmiri-style mutton curry rich with aromatic whole spices.', 469, 'non_veg', '/images/menu/mutton-rogan-josh.jpg', false, false, 'medium'),
    ('indian-cuisine', 'Butter Naan', 'Soft leavened clay-oven flatbread brushed with melted butter.', 60, 'veg', '/images/menu/butter-naan.jpg', true, false, 'mild'),
    ('indian-cuisine', 'Tandoori Roti', 'Crisp whole-wheat flatbread baked in the clay tandoor.', 50, 'veg', '/images/menu/tandoori-roti.jpg', false, false, 'mild'),

    -- CHINESE
    ('chinese', 'Schezwan Fried Rice', 'Wok-tossed rice with crunchy vegetables and fiery house Schezwan sauce.', 250, 'veg', '/images/menu/fried-rice.jpg', false, false, 'spicy'),
    ('chinese', 'Veg Hakka Noodles', 'Classic stir-fried noodles with julienned cabbage, carrots, and peppers.', 250, 'veg', '/images/menu/hakka-noodles.jpg', false, false, 'mild'),
    ('chinese', 'Chicken Fried Rice', 'Aromatic wok-tossed rice with shredded chicken, egg, and spring onions.', 289, 'non_veg', '/images/menu/chinese.jpg', true, false, 'mild'),

    -- DESSERTS
    ('desserts', 'Gulab Jamun', 'Warm golden khoya dumplings steeped in cardamom-rose sugar syrup.', 169, 'veg', '/images/menu/gulab-jamun-only.jpg', true, false, 'mild'),
    ('desserts', 'Malai Rabdi', 'Slow-reduced thickened sweetened milk garnished with pistachios and saffron.', 159, 'veg', '/images/menu/malai-rabdi.jpg', false, false, 'mild'),
    ('desserts', 'Gulab Jamun with Vanilla Ice Cream', 'Warm syrup-soaked gulab jamun paired with chilled vanilla ice cream.', 179, 'veg', '/images/menu/gulab-jamun.jpg', true, true, 'mild'),
    ('desserts', 'Apricot Delight', 'Signature Hyderabadi stewed apricot dessert layered with rich cream.', 200, 'veg', '/images/menu/apricot-delight.jpg', true, true, 'mild'),

    -- BEVERAGES
    ('beverages', 'Virgin Mojito', 'Chilled lime, fresh mint, and sparkling soda refresher.', 160, 'veg', '/images/menu/virgin-mojito.jpg', true, false, 'mild'),
    ('beverages', 'Mango Lassi', 'Thick churned yogurt blended with ripe mango pulp.', 150, 'veg', '/images/menu/mango-lassi.jpg', false, false, 'mild'),
    ('beverages', 'Rose Lassi', 'Cooling yogurt lassi delicately perfumed with rose syrup.', 150, 'veg', '/images/menu/rose-lassi.jpg', false, false, 'mild'),
    ('beverages', 'Kiwi Delight', 'Refreshing chilled kiwi cooler.', 170, 'veg', '/images/menu/beverages.jpg', false, false, 'mild')
) as v(slug, name, description, price, dietary_type, image_url, is_popular, is_todays_special, spice_level)
join cat c on c.slug = v.slug;

-- Gallery placeholders (clearly marked is_placeholder = true for admin replacement)
insert into public.gallery_images (title, category, image_url, caption, is_placeholder, display_order, is_featured)
values
  ('Contemporary Dining Archways (Illustrative Preview)', 'Interior', '/images/placeholders/dining-area.jpg', 'Illustrative dining preview with warm pendant lighting and booth seating. Owner can upload real IRAA interior photos in Admin Dashboard.', true, 1, true),
  ('Main Restaurant Ambience & Evening Lounge (Illustrative Preview)', 'Exterior', '/images/placeholders/exterior.jpg', 'Illustrative evening ambience preview. Replace with verified IRAA Restaurant facade photo via Admin Dashboard.', true, 2, true),
  ('Family Dining Seating Area (Illustrative Preview)', 'Dining Area', '/images/placeholders/seating.jpg', 'Warm ambient dining seating layout preview. Replace with real IRAA dining room photography.', true, 3, true),
  ('Signature Arabian Mandi & Biryani Spread (Illustrative Preview)', 'Food Presentation', '/images/menu/chicken-mandi.jpg', 'Illustrative culinary presentation of Arabian Mandi and Hyderabadi Dum Biryani.', true, 4, true),
  ('Hyderabadi Chicken Dum Biryani (Illustrative Preview)', 'Food Presentation', '/images/menu/chicken-dum-biryani.jpg', 'Illustrative presentation of slow-cooked saffron dum biryani.', true, 5, true),
  ('Clay-Oven Tandoori & Kebabs (Illustrative Preview)', 'Special Arrangements', '/images/menu/tandoori-chicken.jpg', 'Illustrative presentation of charcoal-grilled kebabs and Hyderabadi starters.', true, 6, true);
