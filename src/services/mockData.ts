import { faker } from '@faker-js/faker';
import { Profile } from '../types';

const GIRL_IMAGES = [
  "/girl1.jpg",
  "/girl2.jpg",
  "/girl3.jpg",
  "/girl4.jpg",
  "/girl5.jpg",
];

export const generateProfiles = (count: number = 10, preference: string = 'everyone'): Profile[] => {
  return Array.from({ length: count }).map(() => {
    let sex: 'male' | 'female';

    // Normalize preference to select gender
    const pref = preference.toLowerCase();
    if (pref === 'men' || pref === 'male') {
      sex = 'male';
    } else if (pref === 'women' || pref === 'female') {
      sex = 'female';
    } else {
      sex = faker.person.sexType();
    }

    const firstName = faker.person.firstName(sex);
    const job = faker.person.jobTitle();
    const bio = faker.person.bio();
    
    let imageUrl: string;

    if (sex === 'female') {
        // Use the specific provided images for girls
        imageUrl = faker.helpers.arrayElement(GIRL_IMAGES);
    } else {
        // Use RandomUser.me for men
        const randomId = faker.number.int({ min: 1, max: 99 });
        imageUrl = `https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://randomuser.me/api/portraits/men/${randomId}.jpg`;
    }

    return {
      id: faker.string.uuid(),
      name: firstName,
      age: faker.number.int({ min: 18, max: 35 }),
      bio: bio,
      job: job,
      imageUrl: imageUrl,
      interests: [faker.word.noun(), faker.word.noun(), faker.word.noun()],
      personalityPrompt: `You are ${firstName}, a ${faker.number.int({ min: 18, max: 35 })} year old ${job}. Your bio says: "${bio}". You are flirting on a dating app. Keep responses short, engaging, and casual.`,
    };
  });
};
