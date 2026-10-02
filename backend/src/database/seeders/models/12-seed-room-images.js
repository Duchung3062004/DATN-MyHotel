import RoomImage from '../../../modules/room-images/room-image.model.js';
import { RoomUUID } from './06-seed-rooms.js';

// Image URLs from Cloudinary
const imageURLs = [
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358372/images_ss1zob.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358370/images_b0ed6b.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358366/images_mnntpm.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358364/images_nupfhb.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358362/images_gvjvm7.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358360/images_ob0okv.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358356/images_pv2tbf.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358354/images_x0fkn0.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358350/images_adgfkf.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358345/images_byhvop.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358337/images_tyca1v.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358335/images_pbrhmh.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358331/download_joq3ai.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358327/download_cy9yoq.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358325/download_ywsmzi.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358322/download_lkjhyi.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358317/download_eiddww.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358316/download_af2jof.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358314/download_myfn56.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358311/download_qfradj.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358310/download_vrba7m.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358306/download_hyhkz3.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358304/download_telvw2.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358301/download_bhsjdg.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358299/download_uy5vyj.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358296/download_oea2ua.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358294/download_ltofmc.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358292/download_woatkl.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358290/download_fqtxrp.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358288/download_nozdxu.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358287/download_eywni7.jpg',
  'https://res.cloudinary.com/oceanmind/image/upload/v1770358283/download_ftqoce.jpg'
];

// Helper function to generate UUID for room images
const generateImageUUID = (roomIndex, imageIndex) => {
  const hex = (roomIndex * 10 + imageIndex).toString(16).padStart(4, '0');
  return `dd0e8400-e29b-41d4-a716-4466554${hex}`;
};

// Helper function to get image URL (cycles through available images)
const getImageURL = (index) => imageURLs[index % imageURLs.length];

const allRoomIds = Object.values(RoomUUID);

// Generate room images data
const generateRoomImages = () => {
  const roomImages = [];
  let imageCounter = 0;

  allRoomIds.forEach((roomId, roomIndex) => {
    // Keep seeding lean: 2 images per room is enough for testing.
    const imageCount = 2;

    for (let i = 0; i < imageCount; i++) {
      roomImages.push({
        id: generateImageUUID(roomIndex, i),
        roomId: roomId,
        imageURL: getImageURL(imageCounter),
        displayOrder: i,
        isMain: i === 0 // First image is the main image
      });
      imageCounter++;
    }
  });

  return roomImages;
};

const sampleRoomImages = generateRoomImages();

export const seedRoomImages = async () => {
  try {
    console.log('Starting room image seeding...');

    const existingImages = await RoomImage.count();
    if (existingImages > 0) {
      console.log(`Room images table already contains ${existingImages} records. Skipping room image seeding.`);
      return;
    }

    await RoomImage.bulkCreate(sampleRoomImages);
    console.log(`Successfully seeded ${sampleRoomImages.length} room images`);
  } catch (error) {
    console.error('Error seeding room images:', error);
    throw error;
  }
};
