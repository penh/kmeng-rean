import type { Speech } from "@/lib/types";

const p = (key: string, text: string): Speech => ({ text, audio: `phrases/${key}` });

/** Every instruction a child hears. Record each as public/audio/phrases/<key>.mp3 */
export const P = {
  hello: p("hello", "សួស្តី! តោះរៀនជាមួយគ្នា!"),
  findLetter: p("find-letter", "រកអក្សរ"),
  findPictureFor: p("find-picture-for", "រករូបភាពសម្រាប់អក្សរ"),
  matchPairs: p("match-pairs", "ភ្ជាប់គូដែលត្រូវគ្នា"),
  learnTap: p("learn-tap", "ចុចលើរូប ដើម្បីស្តាប់"),
  whichColor: p("which-color", "តើមួយណាពណ៌"),
  findThingColor: p("find-thing-color", "រករបស់ដែលមានពណ៌"),
  findAnimal: p("find-animal", "រកសត្វ"),
  animalFood: p("animal-food", "តើសត្វនីមួយៗចូលចិត្តញ៉ាំអ្វី?"),
  findNumber: p("find-number", "រកលេខ"),
  howMany: p("how-many", "តើមានប៉ុន្មាន?"),
  lightIs: p("light-is", "ភ្លើងពណ៌"),
  whatToDo: p("what-to-do", "តើត្រូវធ្វើអ្វី?"),
  whichLightSays: p("which-light-says", "តើភ្លើងមួយណាប្រាប់ថា"),
  findVehicle: p("find-vehicle", "រក"),
  findSign: p("find-sign", "រកផ្លាកសញ្ញា"),
  vehiclePlace: p("vehicle-place", "តើយានមួយណាទៅជាមួយអ្វី?"),
  tryAgain: p("try-again", "សាកម្តងទៀត"),
  levelDone: p("level-done", "បញ្ចប់វគ្គ! ពូកែណាស់!"),
  newSticker: p("new-sticker", "អ្នកទទួលបានស្ទីគ័រថ្មី!"),
} as const satisfies Record<string, Speech>;

export const PRAISE: readonly Speech[] = [
  p("praise-1", "ពូកែណាស់!"),
  p("praise-2", "ល្អណាស់!"),
  p("praise-3", "ត្រឹមត្រូវ!"),
  p("praise-4", "អស្ចារ្យ!"),
];
