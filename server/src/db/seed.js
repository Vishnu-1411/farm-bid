const bcrypt = require('bcryptjs');
const { query } = require('../config/db');

async function seedData() {
  console.log('Seeding initial FarmBid database with Tamil Nadu & Indian agricultural catalog...');

  // 1. Categories
  const categories = [
    {
      name: 'Native Cattle & Buffaloes',
      slug: 'cows-buffaloes',
      type: 'livestock',
      icon: 'Beef',
      image: 'https://www.tanuvas.ac.in/img/kcrs/kcrs_pic_02.jpg',
      description: 'Heritage Kangayam bulls, Pulikulam Jallikattu breeds, Umblachery cows, Bargur hill cattle, and high-yield Murrah dairy buffaloes.'
    },
    {
      name: 'Goats (ஆடுகள்)',
      slug: 'goats',
      type: 'livestock',
      icon: 'ShieldCheck',
      image: 'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=800&q=80',
      description: 'Native Tamil Nadu Kanni Aadu, Kodi Aadu, Salem Black goats, and Tellicherry high-prolific breeding stock.'
    },
    {
      name: 'Sheep (செம்மறி ஆடு)',
      slug: 'sheep',
      type: 'livestock',
      icon: 'Layers',
      image: 'https://kjtamil.b-cdn.net/media/3126/sheep-mecheri.jpg',
      description: 'Renowned Mecheri meat sheep, Ramnad White, Vembur, and Kilakarsal hardy native breeding flocks.'
    },
    {
      name: 'Poultry & Country Chicken (நாட்டுக்கோழி)',
      slug: 'poultry',
      type: 'livestock',
      icon: 'Feather',
      image: 'https://www.nspannai.in/asset/g14.jpg',
      description: 'Pure Tamil Nadu Aseel roosters, free-range Naatu Kozhi country chickens, and medicinal Kadaknath black fowl.'
    },
    {
      name: 'Orchard Fruits (பழங்கள்)',
      slug: 'fruits',
      type: 'produce',
      icon: 'Apple',
      image: 'https://salemmangoes.com/public/img/products/1493653640.jpg',
      description: 'GI Tagged Salem Malgoa mangoes, Dindigul Sirumalai hill bananas, Panruti honey jackfruit, and Pollachi tender coconuts.'
    },
    {
      name: 'Farm Produce & Crops (விளைபொருட்கள்)',
      slug: 'vegetables',
      type: 'produce',
      icon: 'Carrot',
      image: 'https://www.chennaifirst.in/wp-content/uploads/2019/03/TurmericCF07mar2019.jpg',
      description: 'Thanjavur Seeraga Samba aromatic rice, Erode GI turmeric, Ramnad Mundu chillies, and fresh Nilgiris Ooty organic vegetables.'
    }
  ];

  for (const cat of categories) {
    await query(
      `INSERT INTO categories (name, slug, type, icon, image, description)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (slug) DO UPDATE SET image = EXCLUDED.image, description = EXCLUDED.description`,
      [cat.name, cat.slug, cat.type, cat.icon, cat.image, cat.description]
    );
  }

  // 2. Users (Tamil Nadu & Indian Farmers, Buyers, and Admin)
  const sellerPassHash = await bcrypt.hash('seller123', 10);
  const buyerPassHash = await bcrypt.hash('buyer123', 10);
  const driverPassHash = await bcrypt.hash('driver123', 10);

  const users = [
    {
      name: 'FarmBid Demo Delivery Partner',
      email: 'driver@farmbid.com',
      password: driverPassHash,
      role: 'delivery_partner',
      phone: '+91 90000 00003',
      location: 'Annur, Coimbatore, Tamil Nadu',
      farm_name: null,
      bio: 'Demo delivery partner account for testing assignment and tracking. Not a real driver.',
      avatar: null,
      is_verified: true,
      rating: 5.0,
      review_count: 0,
      vehicle_type: 'Demo mini truck',
      vehicle_registration: 'DEMO TN 00 XX 0000'
    },
    {
      name: 'FarmBid Demo Buyer',
      email: 'admin@farmbid.com',
      password: buyerPassHash,
      role: 'buyer',
      phone: '+91 94431 01299',
      location: 'Chennai / Coimbatore, Tamil Nadu',
      farm_name: null,
      bio: 'Tamil Nadu wholesale buyer demo account.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
      is_verified: true,
      rating: 5.0,
      review_count: 0
    },
    {
      name: 'Muthusamy Gounder',
      email: 'john@greenpastures.com',
      password: sellerPassHash,
      role: 'seller',
      phone: '+91 98422 55104',
      location: 'Kangeyam, Tiruppur, Tamil Nadu',
      farm_name: 'Kongu Heritage Kangayam Cattle Farm',
      bio: 'Four generations preserving purebred native Kangayam bulls and cows. Registered with the Kangayam Cattle Research Foundation and TNAU.',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
      is_verified: true,
      verification_doc: '/docs/tnau-kangayam-cert.pdf',
      rating: 4.96,
      review_count: 62
    },
    {
      name: 'Murugan Natarajan',
      email: 'elena@sunvalleypoultry.com',
      password: sellerPassHash,
      role: 'seller',
      phone: '+91 97890 33411',
      location: 'Mecheri, Salem District, Tamil Nadu',
      farm_name: 'Salem Mecheri Sheep & Kanni Goat Ranch',
      bio: 'Breeding certified Mecheri meat sheep and southern Tamil Nadu Kanni goats. Superior disease resistance and native pasture grazing.',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
      is_verified: true,
      verification_doc: '/docs/salem-ahd-mecheri.pdf',
      rating: 4.92,
      review_count: 48
    },
    {
      name: 'Selvi Arumugam',
      email: 'rajesh@organicfarms.com',
      password: sellerPassHash,
      role: 'seller',
      phone: '+91 94861 22890',
      location: 'Thanjavur, Cauvery Delta, Tamil Nadu',
      farm_name: 'Cauvery Delta Organic Paddy & Orchards',
      bio: 'Cultivating heritage GI Seeraga Samba, Mappillai Samba, and Thanjavur Ponni rice alongside organic Salem Malgoa mangoes.',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
      is_verified: true,
      verification_doc: '/docs/tn-organic-cert-thanjavur.pdf',
      rating: 4.95,
      review_count: 57
    },
    {
      name: 'Kavitha Sundaram',
      email: 'clara@cedargrove.com',
      password: sellerPassHash,
      role: 'seller',
      phone: '+91 99440 18872',
      location: 'Pollachi, Coimbatore, Tamil Nadu',
      farm_name: 'Anaimalai Organic Coconut & Spice Estate',
      bio: 'Specializing in tender green coconuts, cold-pressed virgin coconut oil, and native black pepper under agroforestry practices.',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
      is_verified: true,
      verification_doc: '/docs/pollachi-coconut-board.pdf',
      rating: 5.0,
      review_count: 36
    },
    {
      name: 'Perumal Swaminathan',
      email: 'samuel@oakcreek.com',
      password: sellerPassHash,
      role: 'seller',
      phone: '+91 96290 44521',
      location: 'Panruti, Cuddalore, Tamil Nadu',
      farm_name: 'Panruti Cashew & Jackfruit Groves',
      bio: 'Traditional producer of GI tagged honey jackfruit and organic cashews. Pending Uzhavar Sandhai certification audit.',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
      is_verified: false,
      verification_doc: '/docs/panruti-pending.pdf',
      rating: 5.0,
      review_count: 0
    },
    {
      name: 'Karthik Ramanathan',
      email: 'buyer@farmbid.com',
      password: buyerPassHash,
      role: 'buyer',
      phone: '+91 98400 12891',
      location: 'Chennai & Madurai, Tamil Nadu',
      farm_name: null,
      bio: 'Director of Tamil Nadu Farm-to-Table Hospitality & Agro-Wholesale Network.',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
      is_verified: true,
      rating: 5.0,
      review_count: 24
    },
    {
      name: 'Ananya Sundaram',
      email: 'sarah@artisanfoods.com',
      password: buyerPassHash,
      role: 'buyer',
      phone: '+91 94440 99812',
      location: 'Coimbatore, Tamil Nadu',
      farm_name: null,
      bio: 'Procurement head for Organic Retail Stores and Traditional Native Grains Collective.',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      is_verified: true,
      rating: 4.95,
      review_count: 31
    }
  ];

  const userIds = {};
  for (const u of users) {
    const res = await query(
      `INSERT INTO users (name, email, password, role, phone, location, farm_name, bio, avatar, is_verified, verification_doc, rating, review_count, vehicle_type, vehicle_registration)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, avatar = EXCLUDED.avatar
       RETURNING id, email`,
      [u.name, u.email, u.password, u.role, u.phone, u.location, u.farm_name, u.bio, u.avatar, u.is_verified, u.verification_doc || null, u.rating, u.review_count, u.vehicle_type || null, u.vehicle_registration || null]
    );
    userIds[u.email] = res.rows[0].id;
  }

  // Get category IDs
  const catRows = await query('SELECT id, slug FROM categories');
  const catMap = {};
  catRows.rows.forEach(r => { catMap[r.slug] = r.id; });

  // 3. Indian & Tamil Nadu Listings (Prices in ₹ INR)
  const now = new Date();
  const hours = (h) => new Date(now.getTime() + h * 3600 * 1000).toISOString();
  const ago = (h) => new Date(now.getTime() - h * 3600 * 1000).toISOString();

  const sampleListings = [
    {
      seller_email: 'john@greenpastures.com',
      category_slug: 'cows-buffaloes',
      title: 'Majestic Purebred Kangayam Breeding Bull (காங்கேயம் காளை)',
      description: 'Magnificent 3.5-year-old purebred Kangayam stud bull originating from the heart of Kangeyam, Tiruppur district. World-renowned for its prominent hump, strong backward-curving horns, steel-grey coat, and exceptional draft stamina. Raised on native Cenchrus ciliaris (Kollukattai grass) pastures. Complete Tamil Nadu Veterinary and Animal Sciences University (TANUVAS) health record, FMD vaccinated, and certified fertile. Ideal herd sire for native cattle conservation and farm draft.',
      type: 'livestock',
      images: [
        'https://www.tanuvas.ac.in/img/kcrs/kcrs_pic_02.jpg'
      ],
      video_url: null,
      location: 'Kangeyam, Tiruppur, Tamil Nadu',
      status: 'live',
      starting_price: 85000.0,
      current_bid: 115000.0,
      reserve_price: 105000.0,
      bid_increment: 2500.0,
      start_time: ago(24),
      end_time: hours(18), // Ends in 18 hours
      total_bids: 15,
      animal_breed: 'Purebred Kangayam (காங்கேயம் இனம்)',
      animal_age: '3 Years 6 Months',
      animal_gender: 'Stud Bull (ஆண் காளை)',
      animal_weight: '560 kg',
      animal_health_record: 'TANUVAS Certified. Negative for Brucellosis, TB, and Johne’s disease. Scrotal circumference 38 cm.',
      animal_vaccination_status: 'FMD, Anthrax & Blackquarter (BQ) vaccinated September 2026',
      is_featured: true
    },
    {
      seller_email: 'john@greenpastures.com',
      category_slug: 'cows-buffaloes',
      title: 'High-Yield Murrah Dairy Buffalo with Female Calf (முர்ரா எருமை)',
      description: 'Second-lactation prime Murrah dairy buffalo with a 20-day-old female calf at side. Currently giving 18.5 liters of milk per day with exceptional 8.2% butterfat content, making it perfect for traditional Uthukuli butter and pure ghee preparation. Docile temperament, hand and machine milking trained.',
      type: 'livestock',
      images: [
        'https://5.imimg.com/data5/SELLER/Default/2022/7/UP/MG/HD/119685850/first-timer-murrah-buffalo-500x500.jpeg'
      ],
      video_url: null,
      location: 'Uthukuli, Tiruppur, Tamil Nadu',
      status: 'live',
      starting_price: 75000.0,
      current_bid: 92000.0,
      reserve_price: 90000.0,
      bid_increment: 2000.0,
      start_time: ago(12),
      end_time: hours(6), // Ends in 6 hours!
      total_bids: 11,
      animal_breed: 'Pure Murrah Dairy Buffalo',
      animal_age: '4.5 Years',
      animal_gender: 'Female with Female Heifer Calf',
      animal_weight: '620 kg',
      animal_health_record: 'Mastitis clear, somatic cell count certified < 110,000. Dewormed regularly.',
      animal_vaccination_status: 'HS and BQ vaccinated, FMD Phase-II protected',
      is_featured: true
    },
    {
      seller_email: 'elena@sunvalleypoultry.com',
      category_slug: 'cows-buffaloes',
      title: 'Heritage Pulikulam Jallikattu Champion Bull (புலிகுளம் காளை)',
      description: 'Pure Pulikulam native bull from Sivagangai/Madurai heritage bloodline. Renowned for its fiery agility, sharp inward curving horns, and fierce speed. Winner of traditional Jallikattu tokens across Alanganallur and Palamedu. Complete fitness certification.',
      type: 'livestock',
      images: [
        'https://assets.thehansindia.com/h-upload/2020/06/17/977612-indigenous-breed-of-tn-cows.webp'
      ],
      video_url: null,
      location: 'Alanganallur, Madurai, Tamil Nadu',
      status: 'live',
      starting_price: 120000.0,
      current_bid: 165000.0,
      reserve_price: 150000.0,
      bid_increment: 5000.0,
      start_time: ago(36),
      end_time: hours(28),
      total_bids: 19,
      animal_breed: 'Purebred Pulikulam (புலிகுளம்)',
      animal_age: '4 Years',
      animal_gender: 'Bull (காளை)',
      animal_weight: '430 kg',
      animal_health_record: 'Tested peak cardiovascular endurance. Negative for contagious bovine diseases.',
      animal_vaccination_status: 'State Animal Husbandry Department vaccinated',
      is_featured: true
    },
    {
      seller_email: 'elena@sunvalleypoultry.com',
      category_slug: 'sheep',
      title: 'Registered Mecheri Sheep Starter Breeding Flock (1 Ram + 4 Ewes) (மேச்சேரி செம்மறி)',
      description: 'Pure Mecheri hair sheep package: 1 prime breeding ram and 4 unbred 14-month-old ewes. Mecheri is Tamil Nadu’s most celebrated native mutton breed, possessing light brown coat, zero wool shearing requirement, high drought tolerance, and outstanding meat yield conformation.',
      type: 'livestock',
      images: [
        'https://kjtamil.b-cdn.net/media/3126/sheep-mecheri.jpg'
      ],
      video_url: null,
      location: 'Mecheri, Salem District, Tamil Nadu',
      status: 'live',
      starting_price: 45000.0,
      current_bid: 58000.0,
      reserve_price: 55000.0,
      bid_increment: 1500.0,
      start_time: ago(16),
      end_time: hours(14),
      total_bids: 12,
      animal_breed: 'Purebred Mecheri Sheep (மேச்சேரி)',
      animal_age: '14 Months',
      animal_gender: '1 Ram, 4 Ewes (1 கிடா, 4 பெட்டை)',
      animal_weight: 'Avg 38 kg per head',
      animal_health_record: 'PPR and Enterotoxaemia (ET) vaccinated. Dewormed with Albendazole.',
      animal_vaccination_status: 'PPR and Sheep Pox certified clean',
      is_featured: true
    },
    {
      seller_email: 'elena@sunvalleypoultry.com',
      category_slug: 'goats',
      title: 'South Tamil Nadu Kanni Aadu Prolific Meat Goats (Lot of 4) (கன்னி ஆடு)',
      description: 'Selected lot of 4 purebred Kanni Aadu does with the iconic black body and dual golden-tan side stripes (Sevalai / Karum Kanni). Known for frequent twin kiddings, rapid grazing growth on dry shrubs, and superior meat taste across southern Tamil Nadu.',
      type: 'livestock',
      images: [
        'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1533318087102-b3ad366ed041?auto=format&fit=crop&w=1200&q=80'
      ],
      video_url: null,
      location: 'Sattur, Virudhunagar, Tamil Nadu',
      status: 'live',
      starting_price: 35000.0,
      current_bid: 44500.0,
      reserve_price: 42000.0,
      bid_increment: 1000.0,
      start_time: ago(20),
      end_time: hours(8),
      total_bids: 10,
      animal_breed: 'Kanni Aadu (கன்னி ஆடு)',
      animal_age: '12 Months',
      animal_gender: '4 Does (4 பெட்டை ஆடுகள்)',
      animal_weight: 'Approx 28 kg each',
      animal_health_record: 'ET, CCPP and Anthrax vaccinated. FAMACHA score 1.',
      animal_vaccination_status: 'Enterotoxaemia Booster given October 2026',
      is_featured: false
    },
    {
      seller_email: 'elena@sunvalleypoultry.com',
      category_slug: 'poultry',
      title: 'Pure Tamil Nadu Aseel Heritage Roosters (Pair of 2) (அசல் சேவல்)',
      description: 'Magnificent pair of purebred Tamil Nadu Aseel roosters (Kaka / Peela varieties). Sturdy muscular frame, high upright stance, and fierce vigor. Reared exclusively on pearl millet (kambu), finger millet (ragi), and free-range paddock grazing.',
      type: 'livestock',
      images: [
        'https://indiabiodiversity.org/files-api/api/get/raw/observations/d4e6f2b8-36de-44af-b898-477549832063/822.jpg'
      ],
      video_url: null,
      location: 'Dindigul, Tamil Nadu',
      status: 'live',
      starting_price: 12000.0,
      current_bid: 18500.0,
      reserve_price: 16000.0,
      bid_increment: 500.0,
      start_time: ago(10),
      end_time: hours(5), // Ends in 5 hours!
      total_bids: 14,
      animal_breed: 'Pure Tamil Nadu Aseel (அசல் சேவல்)',
      animal_age: '16 Months',
      animal_gender: '2 Intact Roosters (2 சேவல்கள்)',
      animal_weight: '4.2 kg each',
      animal_health_record: 'Ranikhet Disease (RDVK) vaccinated, Dewormed.',
      animal_vaccination_status: 'Lasota & F1 vaccinated',
      is_featured: true
    },
    {
      seller_email: 'elena@sunvalleypoultry.com',
      category_slug: 'poultry',
      title: 'Pasture-Raised Tamil Nadu Country Chickens (Naatu Kozhi Batch of 50) (நாட்டுக்கோழி)',
      description: 'Commercial flock of 50 free-range native Tamil Nadu country chickens (Naatu Kozhi) at 18 weeks of age. 100% natural grazing feed supplemented with azolla and millets. Renowned for rich aromatic meat and nutritious brown country eggs.',
      type: 'livestock',
      images: [
        'https://www.nspannai.in/asset/g14.jpg'
      ],
      video_url: null,
      location: 'Namakkal, Tamil Nadu',
      status: 'live',
      starting_price: 22000.0,
      current_bid: 28500.0,
      reserve_price: 26000.0,
      bid_increment: 1000.0,
      start_time: ago(14),
      end_time: hours(12),
      total_bids: 9,
      animal_breed: 'Native Tamil Nadu Country Chicken (நாட்டுக்கோழி)',
      animal_age: '18 Weeks',
      animal_gender: 'Batch of 50 (35 Pullets, 15 Roosters)',
      animal_weight: 'Approx 1.4 kg each',
      animal_health_record: 'Marek’s and Ranikhet vaccinated. Certified disease-free poultry stock.',
      animal_vaccination_status: 'Complete Poultry Improvement Protocol compliant',
      is_featured: false
    },
    {
      seller_email: 'rajesh@organicfarms.com',
      category_slug: 'fruits',
      title: 'GI Tagged Salem Malgoa Mangoes (500 kg Orchard Crate Lot) (சேலம் மல்கோவா)',
      description: 'Premium harvest of the legendary GI Tagged Salem Malgoa mangoes. Giant, round, fiberless, sweet golden flesh with intoxicating natural aroma. Plucked at physiological maturity from 40-year-old rain-fed orchards and straw-ripened without any carbide or chemicals.',
      type: 'produce',
      images: [
        'https://salemmangoes.com/public/img/products/1493653640.jpg'
      ],
      video_url: null,
      location: 'Salem, Tamil Nadu',
      status: 'live',
      starting_price: 40000.0,
      current_bid: 52500.0,
      reserve_price: 50000.0,
      bid_increment: 1500.0,
      start_time: ago(18),
      end_time: hours(11),
      total_bids: 13,
      produce_variety: 'Salem Malgoa (GI Certified #GI-TN-41)',
      produce_quantity: '500',
      produce_unit: 'kg (25 Wooden Crates)',
      produce_harvest_date: 'Tree-Plucked This Week',
      produce_freshness_duration: '14-18 Days shelf life',
      is_organic_certified: true,
      organic_cert_details: 'Tamil Nadu Organic Certification Department (TNOCD) #TN-ORG-8821',
      is_featured: true
    },
    {
      seller_email: 'rajesh@organicfarms.com',
      category_slug: 'fruits',
      title: 'Dindigul Sirumalai Medicinal Hill Bananas (200 Bunches / Thaar) (சிறுமலை வாழைப்பழம்)',
      description: 'Exclusive GI tagged Sirumalai Hill Bananas grown in the pristine subtropical microclimate of the Sirumalai hills, Dindigul district. Renowned for their distinct honey-like sweetness, unique fragrance, and high medicinal digestion value. Never treated with chemical ripening agents.',
      type: 'produce',
      images: [
        'https://media.newindianexpress.com/newindianexpress%2F2025-05-16%2F5fu9vgaw%2FPOLLWISH-1090553.jpg'
      ],
      video_url: null,
      location: 'Sirumalai Hills, Dindigul, Tamil Nadu',
      status: 'live',
      starting_price: 28000.0,
      current_bid: 36000.0,
      reserve_price: 34000.0,
      bid_increment: 1000.0,
      start_time: ago(28),
      end_time: hours(19),
      total_bids: 11,
      produce_variety: 'Sirumalai Hill Banana (GI Tagged)',
      produce_quantity: '200',
      produce_unit: 'Bunches (சுமார் 2,400 பழங்கள்)',
      produce_harvest_date: 'Harvested Today at Dawn',
      produce_freshness_duration: '10-12 Days naturally',
      is_organic_certified: true,
      organic_cert_details: 'TNAU Organic Hill Farmer Certified #DGL-SIR-102',
      is_featured: true
    },
    {
      seller_email: 'clara@cedargrove.com',
      category_slug: 'fruits',
      title: 'Pollachi Sweet Tender Coconuts (Lot of 1,000 Fresh Nuts) (பொள்ளாச்சி இளநீர்)',
      description: 'Bulk farm consignment of 1,000 freshly harvested green tender coconuts from Pollachi, Coimbatore. World-famous for their large water volume (over 450 ml per nut), high natural electrolytes, and sweet revitalizing taste. Cut and sorted directly from mature palms.',
      type: 'produce',
      images: [
        'https://cpimg.tistatic.com/11727588/b/4/Natural-Coconut..jpg'
      ],
      video_url: null,
      location: 'Pollachi, Coimbatore, Tamil Nadu',
      status: 'live',
      starting_price: 30000.0,
      current_bid: 38500.0,
      reserve_price: 36000.0,
      bid_increment: 1000.0,
      start_time: ago(12),
      end_time: hours(7),
      total_bids: 10,
      produce_variety: 'Pollachi Green Tall Hybrid',
      produce_quantity: '1,000',
      produce_unit: 'Fresh Tender Coconuts (இளநீர்)',
      produce_harvest_date: 'Cut Fresh for Auction',
      produce_freshness_duration: '18 Days retention',
      is_organic_certified: true,
      organic_cert_details: 'Coconut Development Board (CDB) Grade-A Certified',
      is_featured: false
    },
    {
      seller_email: 'rajesh@organicfarms.com',
      category_slug: 'vegetables',
      title: 'Cauvery Delta Thanjavur Seeraga Samba Traditional Aromatic Rice (1 Ton / 1,000 kg) (சீரகச் சம்பா)',
      description: 'Bulk 1,000 kg consignment of authentic GI Tagged Seeraga Samba rice cultivated in the nutrient-dense alluvial soils of Thanjavur and the Cauvery delta. The tiny oval grains cook to sublime, non-sticky perfection, releasing the iconic royal aroma prized for traditional biryanis and festivals.',
      type: 'produce',
      images: [
        'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?auto=format&fit=crop&w=1200&q=80'
      ],
      video_url: null,
      location: 'Thanjavur, Tamil Nadu',
      status: 'live',
      starting_price: 85000.0,
      current_bid: 105000.0,
      reserve_price: 100000.0,
      bid_increment: 2500.0,
      start_time: ago(24),
      end_time: hours(15),
      total_bids: 16,
      produce_variety: 'Thanjavur Seeraga Samba (GI Certified)',
      produce_quantity: '1,000',
      produce_unit: 'kg (40 Jute Bags of 25kg)',
      produce_harvest_date: 'Aged 1 Year for Optimal Cooking',
      produce_freshness_duration: '2 Years moisture protected',
      is_organic_certified: true,
      organic_cert_details: 'Tamil Nadu Organic Certification Department Verified #TN-SAM-441',
      is_featured: true
    },
    {
      seller_email: 'rajesh@organicfarms.com',
      category_slug: 'vegetables',
      title: 'Erode GI Certified High-Curcumin Golden Turmeric (500 kg Lot) (ஈரோடு மஞ்சள்)',
      description: 'Direct consignment from Erode turmeric growers. Certified Erode Manjal with superior 4.2% curcumin content, deep radiant golden-orange hue, and intense therapeutic aroma. Cleaned, finger-sorted, and sun-dried in traditional drying yards.',
      type: 'produce',
      images: [
        'https://www.chennaifirst.in/wp-content/uploads/2019/03/TurmericCF07mar2019.jpg'
      ],
      video_url: null,
      location: 'Erode, Tamil Nadu',
      status: 'live',
      starting_price: 55000.0,
      current_bid: 72000.0,
      reserve_price: 68000.0,
      bid_increment: 2000.0,
      start_time: ago(30),
      end_time: hours(22),
      total_bids: 12,
      produce_variety: 'Erode Manjal (GI Tagged #GI-TN-38)',
      produce_quantity: '500',
      produce_unit: 'kg (Dry Whole Fingers)',
      produce_harvest_date: 'Sun-Dried Summer Harvest',
      produce_freshness_duration: '3 Years moisture protected',
      is_organic_certified: true,
      organic_cert_details: 'Spices Board of India & FSSAI Certified #ERD-TUR-901',
      is_featured: false
    },
    {
      seller_email: 'rajesh@organicfarms.com',
      category_slug: 'vegetables',
      title: 'Nilgiris Ooty Fresh Farm Organic Carrots & Vegetables (500 kg Lot) (நீலகிரி மலைக் காய்கறிகள்)',
      description: 'Fresh morning harvest of crisp, sweet Ooty hill carrots, baby potatoes, and French beans grown in the rich volcanic humus of the Nilgiris (altitude 2,200m). Shipped refrigerated within 12 hours of harvest directly to your market or kitchen.',
      type: 'produce',
      images: [
        'https://dyimg77.exportersindia.com/product_images/bc-full/2026/2/14309423/ooty-carrot-1771737089-8595087.jpeg'
      ],
      video_url: null,
      location: 'Ooty, The Nilgiris, Tamil Nadu',
      status: 'live',
      starting_price: 25000.0,
      current_bid: 33500.0,
      reserve_price: 30000.0,
      bid_increment: 1000.0,
      start_time: ago(8),
      end_time: hours(4), // Ends in 4 hours!
      total_bids: 14,
      produce_variety: 'Nilgiris Hill Produce Assortment',
      produce_quantity: '500',
      produce_unit: 'kg (Vented Crates)',
      produce_harvest_date: 'Harvested Today at Dawn in Ooty',
      produce_freshness_duration: '21 Days refrigerated',
      is_organic_certified: true,
      organic_cert_details: 'Nilgiris Organic Farmers Collective Verified',
      is_featured: true
    },
    {
      seller_email: 'john@greenpastures.com',
      category_slug: 'cows-buffaloes',
      title: 'Umblachery Coastal Delta Milch Cow Pair (உம்பளச்சேரி மாடு)',
      description: 'Pair of registered Umblachery cows with typical white star forehead and sock markings. Bred specifically for marshy delta wetlands and organic A2 milk yield.',
      type: 'livestock',
      images: [
        'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=1200&q=80'
      ],
      video_url: null,
      location: 'Thiruvarur, Tamil Nadu',
      status: 'upcoming',
      starting_price: 60000.0,
      current_bid: 60000.0,
      reserve_price: 70000.0,
      bid_increment: 2000.0,
      start_time: hours(8),
      end_time: hours(56),
      total_bids: 0,
      animal_breed: 'Umblachery Native (உம்பளச்சேரி)',
      animal_age: '3.5 Years',
      animal_gender: '2 Cows (இரண்டு கறவை மாடுகள்)',
      animal_weight: '360 kg each',
      animal_health_record: 'Bangs vaccinated, clean veterinary certificate issued.',
      animal_vaccination_status: 'State Veterinary Hospital vaccinated',
      is_featured: false
    }
  ];

  for (const item of sampleListings) {
    const sellerId = userIds[item.seller_email] || userIds['john@greenpastures.com'];
    const categoryId = catMap[item.category_slug];

    // Keep demo listing photography aligned with its product on existing installs,
    // and avoid duplicating the seeded catalog each time the server restarts.
    const existingListing = await query(
      'UPDATE listings SET images = $1 WHERE title = $2 RETURNING id',
      [JSON.stringify(item.images), item.title]
    );
    if (existingListing.rows.length > 0) continue;

    const listRes = await query(
      `INSERT INTO listings (
        seller_id, category_id, title, description, type, images, video_url, location, status,
        starting_price, current_bid, reserve_price, bid_increment, start_time, end_time, total_bids,
        animal_breed, animal_age, animal_gender, animal_weight, animal_health_record, animal_vaccination_status,
        produce_variety, produce_quantity, produce_unit, produce_harvest_date, produce_freshness_duration,
        is_organic_certified, organic_cert_details, is_featured
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30)
      RETURNING id`,
      [
        sellerId, categoryId, item.title, item.description, item.type, JSON.stringify(item.images), item.video_url, item.location, item.status,
        item.starting_price, item.current_bid, item.reserve_price, item.bid_increment, item.start_time, item.end_time, item.total_bids,
        item.animal_breed || null, item.animal_age || null, item.animal_gender || null, item.animal_weight || null, item.animal_health_record || null, item.animal_vaccination_status || null,
        item.produce_variety || null, item.produce_quantity || null, item.produce_unit || null, item.produce_harvest_date || null, item.produce_freshness_duration || null,
        item.is_organic_certified || false, item.organic_cert_details || null, item.is_featured
      ]
    );

    const listingId = listRes.rows[0].id;

    if (item.total_bids > 0) {
      const buyerIdsList = [userIds['buyer@farmbid.com'], userIds['sarah@artisanfoods.com']];
      let stepAmount = (item.current_bid - item.starting_price) / item.total_bids;
      let runningBid = item.starting_price;

      for (let i = 0; i < item.total_bids; i++) {
        runningBid = Math.round((runningBid + stepAmount) * 100) / 100;
        if (i === item.total_bids - 1) runningBid = item.current_bid;
        const bidderId = buyerIdsList[i % buyerIdsList.length];
        const bidTime = new Date(now.getTime() - (item.total_bids - i) * 70 * 60 * 1000).toISOString();

        await query(
          `INSERT INTO bids (listing_id, bidder_id, amount, created_at)
           VALUES ($1, $2, $3, $4)`,
          [listingId, bidderId, runningBid, bidTime]
        );
      }
    }
  }

  // 4. Tamil Nadu Customer Reviews & Testimonials
  const reviews = [
    {
      seller_id: userIds['john@greenpastures.com'],
      buyer_id: userIds['buyer@farmbid.com'],
      rating: 5,
      comment: 'The purebred Kangayam breeding bull we won at auction arrived in Kangeyam with complete TANUVAS health documentation. Exceptional hump and temperament. Muthusamy Gounder is preserving authentic Tamil heritage cattle.'
    },
    {
      seller_id: userIds['rajesh@organicfarms.com'],
      buyer_id: userIds['sarah@artisanfoods.com'],
      rating: 5,
      comment: 'Top tier GI certified Seeraga Samba rice from Thanjavur. The natural aroma and grain quality were exactly as described. FarmBid eliminates the traditional mandi broker commission.'
    },
    {
      seller_id: userIds['elena@sunvalleypoultry.com'],
      buyer_id: userIds['buyer@farmbid.com'],
      rating: 5,
      comment: 'The Mecheri sheep starter flock arrived healthy in Madurai via climate-controlled livestock freight. Murugan Natarajan provides unmatched sheep genetics in Tamil Nadu.'
    },
    {
      seller_id: userIds['clara@cedargrove.com'],
      buyer_id: userIds['sarah@artisanfoods.com'],
      rating: 5,
      comment: 'The Pollachi tender coconuts were cut fresh on the auction settlement morning and delivered directly to our organic supermarket in Coimbatore within 12 hours.'
    }
  ];

  for (const r of reviews) {
    await query(
      `INSERT INTO reviews (seller_id, buyer_id, rating, comment) VALUES ($1, $2, $3, $4)`,
      [r.seller_id, r.buyer_id, r.rating, r.comment]
    );
  }

  // Initial Notifications
  const buyerId = userIds['buyer@farmbid.com'];
  const sellerId = userIds['john@greenpastures.com'];

  const initialNotifs = [
    {
      user_id: buyerId,
      title: 'Leading Bidder on Kangayam Bull',
      message: 'You are currently the leading bidder on Purebred Kangayam Breeding Bull at ₹1,15,000. Auction ends in 18 hours.',
      type: 'bid_placed',
      link: '/auctions/1'
    },
    {
      user_id: sellerId,
      title: 'New Bid Received on Kangayam Bull',
      message: 'A competitive bid of ₹1,15,000 was placed by Karthik Ramanathan (Chennai).',
      type: 'bid_placed',
      link: '/dashboard/seller?tab=listings'
    },
    {
      user_id: sellerId,
      title: 'Tamil Nadu Farmer Verification Approved',
      message: 'Your Kongu Heritage Farm credentials have been verified by FarmBid Tamil Nadu compliance.',
      type: 'verification',
      link: '/dashboard/seller?tab=profile'
    }
  ];

  for (const n of initialNotifs) {
    await query(
      `INSERT INTO notifications (user_id, title, message, type, link) VALUES ($1, $2, $3, $4, $5)`,
      [n.user_id, n.title, n.message, n.type, n.link]
    );
  }

  console.log('Tamil Nadu & Indian catalog seed data inserted successfully!');
}

module.exports = { seedData };
